import { Inngest } from "inngest";
import  prisma  from "../configs/prisma.js";
import sendEmail from "../configs/nodemailer.js";


// Create a client to send and receive events
export const inngest = new Inngest({ id: "Project-Management" });

// Clerk sends first/last name separately and either can be null.
const userFields = (data) => ({
  email: data?.email_addresses?.[0]?.email_address,
  name: [data?.first_name, data?.last_name].filter(Boolean).join(" ")
    || data?.email_addresses?.[0]?.email_address?.split("@")[0]
    || "Pengguna",
  image: data?.image_url || "",
});

//inngest function to save user data to database (upsert: Clerk can resend events)
const syncUserCreation = inngest.createFunction(
  { id: "sync-user-from-clerk" },
  { event: 'clerk/user.created' },
  async ({ event }) => {
    const { data } = event
    await prisma.user.upsert({
      where: { id: data.id },
      create: { id: data.id, ...userFields(data) },
      update: userFields(data),
    })
  }
);

//inngest function to delete user data from database
const syncUserDeletion = inngest.createFunction(
  { id: "delete-user-with-clerk" },
  { event: 'clerk/user.deleted' },
  async ({ event }) => {
    await prisma.user.deleteMany({ where: { id: event.data.id } })
  }
);

//inngest function to update user data from database
const syncUserUpdation = inngest.createFunction(
  { id: "update-user-from-clerk" },
  { event: 'clerk/user.updated' },
  async ({ event }) => {
    const { data } = event
    await prisma.user.upsert({
      where: { id: data.id },
      create: { id: data.id, ...userFields(data) },
      update: userFields(data),
    })
  }
);


//inngest function to save workspace from database

const syncWorkspaceCreation = inngest.createFunction(
  { id: "sync-workspace-from-clerk" },
  { event: 'clerk/organization.created' },
  async ({ event }) => {
    const { data } = event;
    await prisma.workspace.upsert({
      where: { id: data.id },
      create: {
        id: data.id,
        name: data.name,
        slug: data.slug,
        ownerId: data.created_by,
        image_url: data.image_url || "",
      },
      update: { name: data.name, slug: data.slug, image_url: data.image_url || "" },
    })
    //Add creator as Admin Member
    await prisma.workspaceMember.upsert({
      where: { userId_workspaceId: { userId: data.created_by, workspaceId: data.id } },
      create: { userId: data.created_by, workspaceId: data.id, role: "ADMIN" },
      update: { role: "ADMIN" },
    })
  }

);

//inngest function to update workspace from database

const syncWorkspaceUpdation = inngest.createFunction(
  { id: "update-workspace-from-clerk" },
  { event: 'clerk/organization.updated' },
  async ({ event, step }) => {
    const { data } = event
    await prisma.workspace.update({
      where: { id: data.id },
      data: {
        name: data.name,
        slug: data.slug,
        image_url: data.image_url,
      }
    })
  }
);

//inngest function to delete workspace from database

const syncWorkspaceDeletion = inngest.createFunction(
  { id: "delete-workspace-with-clerk" },
  { event: 'clerk/organization.deleted' },
  async ({ event, step }) => {
    const { data } = event
    await prisma.workspace.deleteMany({
      where: { id: data.id },
    })
  }
);


// Membership sync. Invitation-accepted and membership-created both fire for the same
// person, and membership-created also fires for the org creator, so always upsert.
const memberFromEvent = (data) => ({
  userId: data.public_user_data?.user_id || data.public_user_data?.id || data.user_id,
  workspaceId: data.organization?.id || data.organization_id,
  role: data.role === "org:admin" ? "ADMIN" : "MEMBER",
});

export const syncWorkspaceMemberCreation = inngest.createFunction(
  { id: "sync-workspace-member-from-clerk" },
  [
    { event: "clerk/organizationInvitation.accepted" },
    { event: "clerk/organizationMembership.created" },
    { event: "clerk/organizationMembership.updated" },
  ],
  async ({ event, step }) => {
    await step.run("upsert-db-member", async () => {
      const { userId, workspaceId, role } = memberFromEvent(event.data);
      if (!userId || !workspaceId) throw new Error("Missing userId or workspaceId from Clerk event");

      await prisma.workspaceMember.upsert({
        where: { userId_workspaceId: { userId, workspaceId } },
        create: { userId, workspaceId, role },
        update: { role },
      });
    });
  }
);

// Someone left or was removed from the organization: drop workspace + project memberships.
const syncWorkspaceMemberDeletion = inngest.createFunction(
  { id: "delete-workspace-member-with-clerk" },
  { event: "clerk/organizationMembership.deleted" },
  async ({ event, step }) => {
    await step.run("delete-db-member", async () => {
      const { userId, workspaceId } = memberFromEvent(event.data);
      if (!userId || !workspaceId) return;
      await prisma.projectMember.deleteMany({ where: { userId, project: { workspaceId } } });
      await prisma.workspaceMember.deleteMany({ where: { userId, workspaceId } });
    });
  }
);

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "tanpa tenggat";

const taskEmail = ({ task, origin, intro }) => {
  const link = origin
    ? `${origin}/dashboard/tasks/taskDetails?projectId=${task.projectId}&taskId=${task.id}`
    : null;
  return `<div style="font-family:system-ui,sans-serif;color:#1E1D1A;max-width:520px">
    <p>Hai ${task.assignee.name},</p>
    <p>${intro}</p>
    <p style="font-size:18px;font-weight:600;margin:16px 0 4px">${task.title}</p>
    <p style="color:#7D786D;margin:0">${task.project.name} &middot; tenggat ${formatDate(task.due_date)}</p>
    ${link ? `<p style="margin-top:24px"><a href="${link}" style="background:#E4572E;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">Buka tugas</a></p>` : ""}
  </div>`;
};

// Email on assignment, then one reminder on the due date if it's still open.
const sendTaskAssignmentEmail = inngest.createFunction(
  { id: "send-task-assignment-email" },
  { event: 'app/task.assigned' },
  async ({ event, step }) => {
    const { taskId, origin } = event.data;

    const task = await step.run("load-task", () =>
      prisma.task.findUnique({ where: { id: taskId }, include: { assignee: true, project: true } })
    );
    if (!task) return;

    await step.run("send-assignment-mail", () =>
      sendEmail({
        to: task.assignee.email,
        subject: `Tugas baru: ${task.title}`,
        body: taskEmail({ task, origin, intro: "Kamu mendapat tugas baru di OnTask:" }),
      })
    );

    if (!task.due_date || new Date(task.due_date) <= new Date()) return;

    await step.sleepUntil("wait-for-the-due-date", new Date(task.due_date));

    const latest = await step.run("check-if-task-is-completed", () =>
      prisma.task.findUnique({ where: { id: taskId }, include: { assignee: true, project: true } })
    );
    if (!latest || latest.status === "DONE") return;

    await step.run("send-task-reminder-mail", () =>
      sendEmail({
        to: latest.assignee.email,
        subject: `Hari ini tenggat: ${latest.title}`,
        body: taskEmail({ task: latest, origin, intro: "Tugas ini jatuh tempo hari ini dan belum selesai:" }),
      })
    );
  }
);

// Create an empty array where we'll export future Inngest functions



export const functions = [
    syncUserCreation,
    syncUserDeletion,
    syncUserUpdation,
    syncWorkspaceCreation,
    syncWorkspaceDeletion,
    syncWorkspaceUpdation,
    syncWorkspaceMemberCreation,
    syncWorkspaceMemberDeletion,
    sendTaskAssignmentEmail
];
