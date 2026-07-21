import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { apiRoutes } from "@/lib/config";

const API_URL = apiRoutes.logs;

export const fetchLogs = createAsyncThunk(
  "logs/fetchLogs",
  async (projectId, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await axios.get(`${API_URL}/project/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch logs",
      );
    }
  },
);

export const fetchWorkflowTabs = createAsyncThunk(
  "logs/fetchWorkflowTabs",
  async (projectId, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await axios.get(
        `${API_URL}/project/${projectId}/workflows`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch workflow tabs",
      );
    }
  },
);

export const fetchWorkflowLogs = createAsyncThunk(
  "logs/fetchWorkflowLogs",
  async (
    { projectId, flowId, deploymentId },
    { getState, rejectWithValue },
  ) => {
    try {
      const token = getState().auth.token;
      const params = new URLSearchParams();
      if (deploymentId) params.set("deploymentId", deploymentId);
      const response = await axios.get(
        `${API_URL}/project/${projectId}/workflow/${flowId}${params.toString() ? `?${params.toString()}` : ""}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch workflow logs",
      );
    }
  },
);

export const fetchDeploymentLogs = createAsyncThunk(
  "logs/fetchDeploymentLogs",
  async (deploymentId, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await axios.get(
        `${API_URL}/deployment/${deploymentId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch deployment logs",
      );
    }
  },
);

const initialState = {
  logs: [],
  workflowTabs: [],
  workflowStats: null,
  selectedDeploymentLogs: [],
  loading: false,
  error: null,
};

const logsSlice = createSlice({
  name: "logs",
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(fetchLogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLogs.fulfilled, (state, action) => {
        state.loading = false;
        state.logs = action.payload.logs || action.payload;
      })
      .addCase(fetchLogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchWorkflowTabs.fulfilled, (state, action) => {
        state.workflowTabs = action.payload;
      })
      .addCase(fetchWorkflowLogs.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchWorkflowLogs.fulfilled, (state, action) => {
        state.loading = false;
        state.logs = action.payload.logs || [];
        state.workflowStats = action.payload.stats || null;
      })
      .addCase(fetchWorkflowLogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchDeploymentLogs.fulfilled, (state, action) => {
        state.selectedDeploymentLogs = action.payload.logs || [];
      });
  },
});

export default logsSlice.reducer;
