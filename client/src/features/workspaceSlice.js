import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../configs/api";

// ------------------------------------------------------------------
// 1. DEFINISIKAN ASYNC THUNK DI SINI (PALING ATAS - SANGAT PENTING)
// ------------------------------------------------------------------

export const fetchWorkspaces = createAsyncThunk(
  'workspace/fetchWorkspaces',
  async ({ getToken }, { rejectWithValue }) => {
    try {
      // Mengambil token untuk autentikasi
      const token = await getToken();
      // Request ke Backend
      const { data } = await api.get('/api/workspaces', {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Kembalikan data (Array)
      return data.workspaces || data || [];
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || error.message);
    }
  }
);

export const fetchWorkspaceMembers = createAsyncThunk(
  'workspace/fetchWorkspaceMembers',
  async ({ workspaceId, getToken }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      const { data } = await api.get(`/api/workspaces/${workspaceId}/members`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return { workspaceId, members: data.members || [] };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ------------------------------------------------------------------
// HELPERS — keep `workspaces[i]` and `currentWorkspace` pointing at the same data.
// ------------------------------------------------------------------

const withCurrent = (state, fn) => {
  const ws = state.workspaces.find((w) => w.id === state.currentWorkspace?.id);
  if (!ws) return;
  fn(ws);
  state.currentWorkspace = ws;
};

const withProject = (state, projectId, fn) => {
  withCurrent(state, (ws) => {
    const project = ws.projects?.find((p) => p.id === projectId);
    if (project) fn(project, ws);
  });
};

const computeProgress = (tasks = []) =>
  tasks.length === 0 ? 0 : Math.round((tasks.filter((t) => t.status === "DONE").length / tasks.length) * 100);

// Reducers accept either a bare task or { task, progress } straight from the API.
const normalizeTaskPayload = (payload) =>
  payload?.task ? { task: payload.task, progress: payload.progress } : { task: payload, progress: undefined };

// ------------------------------------------------------------------
// 2. INITIAL STATE
// ------------------------------------------------------------------

const initialState = {
  workspaces: [],
  currentWorkspace: null,
  status: 'idle',
  loading: false,
  error: null,
};

// ------------------------------------------------------------------
// 3. CREATE SLICE (BARU DIBUAT SETELAH THUNK DIATAS ADA)
// ------------------------------------------------------------------

const workspaceSlice = createSlice({
  name: "workspace",
  initialState,
  reducers: {
    setWorkspaces: (state, action) => {
      state.workspaces = Array.isArray(action.payload) ? action.payload : [];
    },
    // Accepts an id or an object with an id (WorkspaceDropdown passes the Clerk org shape).
    setCurrentWorkspace: (state, action) => {
      const workspaceId = typeof action.payload === "string" ? action.payload : action.payload?.id;
      if (!workspaceId) return;
      const found = state.workspaces.find((w) => w.id === workspaceId);
      if (found) {
        state.currentWorkspace = found;
        localStorage.setItem("currentWorkspaceId", workspaceId);
      }
    },
    addWorkspace: (state, action) => {
      state.workspaces.push(action.payload);
      if (!state.currentWorkspace) {
        state.currentWorkspace = action.payload;
        localStorage.setItem("currentWorkspaceId", action.payload.id);
      }
    },
    addProject: (state, action) => {
      withCurrent(state, (ws) => {
        if (!Array.isArray(ws.projects)) ws.projects = [];
        ws.projects.unshift({ tasks: [], members: [], ...action.payload });
      });
    },
    updateProject: (state, action) => {
      const updated = action.payload;
      withProject(state, updated.id, (project, ws) => {
        const idx = ws.projects.indexOf(project);
        ws.projects[idx] = { ...project, ...updated };
      });
    },
    removeProject: (state, action) => {
      const projectId = action.payload;
      withCurrent(state, (ws) => {
        ws.projects = ws.projects.filter((p) => p.id !== projectId);
      });
    },
    addProjectMember: (state, action) => {
      const { projectId, member } = action.payload;
      withProject(state, projectId, (project) => {
        if (!project.members.some((m) => m.userId === member.userId)) project.members.push(member);
      });
    },
    removeProjectMember: (state, action) => {
      const { projectId, userId } = action.payload;
      withProject(state, projectId, (project) => {
        project.members = project.members.filter((m) => m.userId !== userId);
      });
    },
    addTask: (state, action) => {
      const { task, progress } = normalizeTaskPayload(action.payload);
      withProject(state, task.projectId, (project) => {
        if (!Array.isArray(project.tasks)) project.tasks = [];
        project.tasks.unshift(task);
        project.progress = progress ?? computeProgress(project.tasks);
      });
    },
    updateTask: (state, action) => {
      const { task, progress } = normalizeTaskPayload(action.payload);
      withProject(state, task.projectId, (project) => {
        const index = project.tasks.findIndex((t) => t.id === task.id);
        if (index !== -1) project.tasks[index] = { ...project.tasks[index], ...task };
        project.progress = progress ?? computeProgress(project.tasks);
      });
    },
    deleteTask: (state, action) => {
      const { projectId, taskIds, progress } = action.payload;
      withProject(state, projectId, (project) => {
        project.tasks = project.tasks.filter((t) => !taskIds.includes(t.id));
        project.progress = progress ?? computeProgress(project.tasks);
      });
    },
    resetWorkspace: (state) => {
        state.workspaces = [];
        state.currentWorkspace = null;
        state.status = 'idle';
        localStorage.removeItem("currentWorkspaceId");
    }
  },

  // EXTRA REDUCERS (Tempat Thunk digunakan)
  extraReducers: (builder) => {
    // Di sini 'fetchWorkspaces' dipanggil. Jika fetchWorkspaces didefinisikan di bawah, ini akan ERROR.
    builder.addCase(fetchWorkspaces.pending, (state) => {
      // Only the very first load shows the full-screen loader; refetches stay silent.
      if (state.workspaces.length === 0) {
        state.loading = true;
        state.status = 'loading';
      }
    });

    builder.addCase(fetchWorkspaces.fulfilled, (state, action) => {
      let data = action.payload;
      if (!Array.isArray(data)) data = data.workspaces || data.data || [];

      state.workspaces = data;
      state.loading = false;
      state.error = null;
      state.status = 'succeeded';

      // Auto-Select Workspace Logic
      if (data.length > 0) {
        const savedId = localStorage.getItem('currentWorkspaceId');
        const savedWorkspace = data.find((w) => w.id === savedId);
        if (savedWorkspace) {
          state.currentWorkspace = savedWorkspace;
        } else {
          state.currentWorkspace = data[0];
          localStorage.setItem('currentWorkspaceId', data[0].id);
        }
      } else {
        state.currentWorkspace = null;
      }
    });

    builder.addCase(fetchWorkspaces.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Gagal memuat workspace';
      // Keep whatever we already had if a background refetch fails.
      if (state.workspaces.length === 0) state.status = 'failed';
    });

    builder.addCase(fetchWorkspaceMembers.fulfilled, (state, action) => {
        const { workspaceId, members } = action.payload;
        const ws = state.workspaces.find(w => w.id === workspaceId);
        if (ws) {
            ws.members = members;
            if (state.currentWorkspace?.id === workspaceId) state.currentWorkspace.members = members;
        }
    });
  }
});

export const {
  setWorkspaces, setCurrentWorkspace, addWorkspace,
  addProject, updateProject, removeProject, addProjectMember, removeProjectMember,
  addTask, updateTask, deleteTask, resetWorkspace
} = workspaceSlice.actions;

export default workspaceSlice.reducer;