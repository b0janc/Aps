import { addMember, createProject, deleteProject, removeMember, updateProject } from "../controllers/projectController.js";
import express from 'express';

const projectRouter = express.Router();

projectRouter.post('/', createProject);
projectRouter.put('/', updateProject);
projectRouter.delete('/:projectId', deleteProject);
projectRouter.post('/:projectId/addMember', addMember);
projectRouter.delete('/:projectId/members/:memberUserId', removeMember);

export default projectRouter;
