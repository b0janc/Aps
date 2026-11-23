import prisma from "../configs/prisma.js";

// Shared permission helpers so every controller answers "who may do this?" the same way.

export const getWorkspaceRole = async (userId, workspaceId) => {
    if (!workspaceId) return null;
    const member = await prisma.workspaceMember.findUnique({
        where: { userId_workspaceId: { userId, workspaceId } },
        select: { role: true },
    });
    return member?.role || null;
};

// Returns { project, role, isLead, isMember, isAdmin } or null when the project doesn't exist.
export const getProjectAccess = async (userId, projectId) => {
    if (!projectId) return null;
    const project = await prisma.project.findUnique({
        where: { id: projectId },
        include: { members: { select: { userId: true } } },
    });
    if (!project) return null;

    const role = await getWorkspaceRole(userId, project.workspaceId);
    const isAdmin = role === "ADMIN";
    const isLead = project.team_lead === userId;
    const isMember = isLead || project.members.some((m) => m.userId === userId);

    return { project, role, isAdmin, isLead, isMember, inWorkspace: Boolean(role) };
};

// Progress = share of DONE tasks. Kept on the project row so lists don't need every task.
export const recomputeProjectProgress = async (projectId) => {
    const [total, done] = await Promise.all([
        prisma.task.count({ where: { projectId } }),
        prisma.task.count({ where: { projectId, status: "DONE" } }),
    ]);
    const progress = total === 0 ? 0 : Math.round((done / total) * 100);
    await prisma.project.update({ where: { id: projectId }, data: { progress } });
    return progress;
};

export const ENUMS = {
    taskStatus: ["TODO", "IN_PROGRESS", "DONE"],
    taskType: ["TASK", "BUG", "FEATURE", "IMPROVEMENT", "OTHER"],
    priority: ["LOW", "MEDIUM", "HIGH"],
    projectStatus: ["ACTIVE", "PLANNING", "COMPLETED", "ON_HOLD", "CANCELLED"],
};

export const pickEnum = (value, allowed, fallback) =>
    allowed.includes(value) ? value : fallback;

// Accepts "", null, undefined (→ null) or anything Date can parse.
export const toDateOrNull = (value) => {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
};
