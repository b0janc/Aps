import { useSelector } from "react-redux";
import { useUser } from "@clerk/clerk-react";

// Mirrors server/utils/access.js so the UI only offers actions the API will accept.
export default function useProjectRole(project) {
    const { user } = useUser();
    const members = useSelector((state) => state.workspace?.currentWorkspace?.members || []);

    const userId = user?.id;
    const isAdmin = members.some((m) => m.userId === userId && m.role === "ADMIN");
    const isLead = Boolean(project) && project.team_lead === userId;
    const isMember = isLead || Boolean(project?.members?.some((m) => m.userId === userId));

    return { userId, isAdmin, isLead, isMember, canManage: isAdmin || isLead };
}
