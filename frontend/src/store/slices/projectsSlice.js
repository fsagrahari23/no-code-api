import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { apiRoutes } from "@/lib/config";

const API_URL = apiRoutes.projects;

export const fetchProjects = createAsyncThunk(
  "projects/fetchProjects",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch projects",
      );
    }
  },
);

export const fetchProjectApiKeys = createAsyncThunk(
  "projects/fetchProjectApiKeys",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await axios.get(`${API_URL}/api-keys`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch API keys",
      );
    }
  },
);

export const fetchProjectStats = createAsyncThunk(
  "projects/fetchProjectStats",
  async (projectId, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await axios.get(`${API_URL}/${projectId}/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch project stats",
      );
    }
  },
);

export const createProject = createAsyncThunk(
  "projects/createProject",
  async (projectData, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await axios.post(API_URL, projectData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to create project",
      );
    }
  },
);

export const updateProject = createAsyncThunk(
  "projects/updateProject",
  async ({ projectId, data }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await axios.patch(`${API_URL}/${projectId}`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to update project",
      );
    }
  },
);

export const deleteProject = createAsyncThunk(
  "projects/deleteProject",
  async (projectId, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      await axios.delete(`${API_URL}/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return projectId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to delete project",
      );
    }
  },
);

const initialState = {
  projects: [],
  projectApiKeys: [],
  currentProjectStats: null,
  loading: false,
  statsLoading: false,
  apiKeysLoading: false,
  error: null,
};

const projectsSlice = createSlice({
  name: "projects",
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.projects = action.payload;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchProjectApiKeys.pending, (state) => {
        state.apiKeysLoading = true;
      })
      .addCase(fetchProjectApiKeys.fulfilled, (state, action) => {
        state.apiKeysLoading = false;
        state.projectApiKeys = action.payload;
      })
      .addCase(fetchProjectApiKeys.rejected, (state, action) => {
        state.apiKeysLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchProjectStats.pending, (state) => {
        state.statsLoading = true;
      })
      .addCase(fetchProjectStats.fulfilled, (state, action) => {
        state.statsLoading = false;
        state.currentProjectStats = action.payload;
      })
      .addCase(fetchProjectStats.rejected, (state, action) => {
        state.statsLoading = false;
        state.error = action.payload;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.projects.push(action.payload);
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        const index = state.projects.findIndex(
          (p) => p.id === action.payload.id,
        );
        if (index !== -1) {
          state.projects[index] = action.payload;
        }
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.projects = state.projects.filter((p) => p.id !== action.payload);
      });
  },
});

export default projectsSlice.reducer;
