import prisma from "../configs/prisma.js";
import {
  ENUMS,
  getProjectAccess,
  getWorkspaceRole,
  pickEnum,
  toDateOrNull,
} from "../utils/access.js";

const projectInclude = {
  members: { include: { user: true } },
  tasks: { include: { assignee: true, comments: { include: { user: true } } } },
  owner: true,
};

// Create Project (workspace admins only)
export const createProject = async (req, res) => {
  try {
    const { userId } = await req.auth();
    const {
      workspaceId,
      name,
      description,
      status,
      start_date,
      end_date,
      team_members = [],
      team_lead,
      priority,
    } = req.body;

    if (!workspaceId || !name?.trim()) {
      return res.status(400).json({ message: "Nama project wajib diisi" });
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { members: { include: { user: true } } },
    });
    if (!workspace) return res.status(404).json({ message: "Workspace tidak ditemukan" });

    const me = workspace.members.find((m) => m.userId === userId);
    if (me?.role !== "ADMIN") {
      return res.status(403).json({ message: "Hanya admin workspace yang bisa membuat project" });
    }

    // Team lead must be in this workspace; default to the creator.
    const leadMember = team_lead
      ? workspace.members.find((m) => m.user.email === team_lead)
      : me;
    if (!leadMember) {
      return res.status(400).json({ message: "Team lead harus anggota workspace ini" });
    }

    const start = toDateOrNull(start_date);
    const end = toDateOrNull(end_date);
    if (start && end && end < start) {
      return res.status(400).json({ message: "Tanggal selesai tidak boleh sebelum tanggal mulai" });
    }

    const memberIds = new Set([leadMember.userId]);
    workspace.members.forEach((m) => {
      if (team_members.includes(m.user.email)) memberIds.add(m.userId);
    });

    const project = await prisma.project.create({
      data: {
        workspaceId,
        name: name.trim(),
        description: description?.trim() || null,
        status: pickEnum(status, ENUMS.projectStatus, "PLANNING"),
        priority: pickEnum(priority, ENUMS.priority, "MEDIUM"),
        progress: 0,
        team_lead: leadMember.userId,
        start_date: start,
        end_date: end,
        members: { create: [...memberIds].map((id) => ({ userId: id })) },
      },
      include: projectInclude,
    });

    res.status(201).json({ project, message: "Project dibuat" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.code || error.message });
  }
};

// Update Project (workspace admin or team lead)
export const updateProject = async (req, res) => {
  try {
    const { userId } = await req.auth();
    const { id, name, description, status, start_date, end_date, priority } = req.body;

    const access = await getProjectAccess(userId, id);
    if (!access) return res.status(404).json({ message: "Project tidak ditemukan" });
    if (!access.isAdmin && !access.isLead) {
      return res.status(403).json({ message: "Hanya admin atau team lead yang bisa mengubah project" });
    }

    const data = {};
    if (name !== undefined) {
      if (!String(name).trim()) return res.status(400).json({ message: "Nama project tidak boleh kosong" });
      data.name = String(name).trim();
    }
    if (description !== undefined) data.description = String(description || "").trim() || null;
    if (status !== undefined) data.status = pickEnum(status, ENUMS.projectStatus, access.project.status);
    if (priority !== undefined) data.priority = pickEnum(priority, ENUMS.priority, access.project.priority);
    if (start_date !== undefined) data.start_date = toDateOrNull(start_date);
    if (end_date !== undefined) data.end_date = toDateOrNull(end_date);

    const start = data.start_date !== undefined ? data.start_date : access.project.start_date;
    const end = data.end_date !== undefined ? data.end_date : access.project.end_date;
    if (start && end && end < start) {
      return res.status(400).json({ message: "Tanggal selesai tidak boleh sebelum tanggal mulai" });
    }

    const project = await prisma.project.update({ where: { id }, data, include: projectInclude });
    res.json({ project, message: "Project disimpan" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.code || error.message });
  }
};

// Delete Project (workspace admin or team lead). Tasks/comments cascade.
export const deleteProject = async (req, res) => {
  try {
    const { userId } = await req.auth();
    const { projectId } = req.params;

    const access = await getProjectAccess(userId, projectId);
    if (!access) return res.status(404).json({ message: "Project tidak ditemukan" });
    if (!access.isAdmin && !access.isLead) {
      return res.status(403).json({ message: "Hanya admin atau team lead yang bisa menghapus project" });
    }

    await prisma.project.delete({ where: { id: projectId } });
    res.json({ projectId, message: "Project dihapus" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.code || error.message });
  }
};

// Add member to Project (workspace admin or team lead; user must be in the workspace)
export const addMember = async (req, res) => {
  try {
    const { userId } = await req.auth();
    const { projectId } = req.params;
    const { email } = req.body;

    const access = await getProjectAccess(userId, projectId);
    if (!access) return res.status(404).json({ message: "Project tidak ditemukan" });
    if (!access.isAdmin && !access.isLead) {
      return res.status(403).json({ message: "Hanya admin atau team lead yang bisa menambah anggota" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ message: "Pengguna tidak ditemukan" });

    if (!(await getWorkspaceRole(user.id, access.project.workspaceId))) {
      return res.status(400).json({ message: "Pengguna belum bergabung ke workspace ini" });
    }

    if (access.project.members.some((m) => m.userId === user.id)) {
      return res.status(400).json({ message: "Pengguna sudah menjadi anggota project" });
    }

    const member = await prisma.projectMember.create({
      data: { userId: user.id, projectId },
      include: { user: true },
    });

    res.json({ member, message: "Anggota ditambahkan" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.code || error.message });
  }
};

// Remove member from Project (workspace admin or team lead; the lead can't be removed)
export const removeMember = async (req, res) => {
  try {
    const { userId } = await req.auth();
    const { projectId, memberUserId } = req.params;

    const access = await getProjectAccess(userId, projectId);
    if (!access) return res.status(404).json({ message: "Project tidak ditemukan" });
    if (!access.isAdmin && !access.isLead) {
      return res.status(403).json({ message: "Hanya admin atau team lead yang bisa mengeluarkan anggota" });
    }
    if (access.project.team_lead === memberUserId) {
      return res.status(400).json({ message: "Team lead tidak bisa dikeluarkan dari project" });
    }

    const openTasks = await prisma.task.count({
      where: { projectId, assigneeId: memberUserId, status: { not: "DONE" } },
    });
    if (openTasks > 0) {
      return res.status(400).json({
        message: `Masih ada ${openTasks} tugas terbuka atas nama anggota ini. Pindahkan dulu penugasannya.`,
      });
    }

    await prisma.projectMember.deleteMany({ where: { projectId, userId: memberUserId } });
    res.json({ projectId, userId: memberUserId, message: "Anggota dikeluarkan" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.code || error.message });
  }
};
