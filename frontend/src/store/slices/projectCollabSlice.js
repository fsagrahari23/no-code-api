import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { apiRoutes } from "@/lib/config";

const API_URL = apiRoutes.projects;

export const getAuthHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const searchUsers = createAsyncThunk(
  "projects/searchUsers",
  async ({ query, projectId }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/users/search`, {
        headers: getAuthHeader(),
        params: {
          q: query,
          projectId,
        },
      });

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to search users",
      );
    }
  },
);

export const inviteUser = createAsyncThunk(
  "projects/inviteUser",
  async ({ projectId, email }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${API_URL}/${projectId}/invite`,
        { email },
        {
          headers: getAuthHeader(),
        },
      );

      return { email, data: response.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to send invite",
      );
    }
  },
);

export const fetchProjectMembers = createAsyncThunk(
  "projects/fetchMembers",
  async (projectId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/${projectId}/members`, {
        headers: getAuthHeader(),
      });

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch members",
      );
    }
  },
);

export const removeProjectMember = createAsyncThunk(
  "projects/removeMember",
  async ({ projectId, userId }, { rejectWithValue }) => {
    try {
      await axios.delete(`${API_URL}/${projectId}/members/${userId}`, {
        headers: getAuthHeader(),
      });

      return userId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to remove member",
      );
    }
  },
);

export const acceptInvite = createAsyncThunk(
  "projects/acceptInvite",
  async (token, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/invites/accept/${token}`, {
        headers: getAuthHeader(),
      });

      return response.data; // { projectId }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Failed to accept invite",
      );
    }
  },
);

const initialState = {
  users: [],
  members: [],
  invited: {},
  loading: false,
  error: null,
  inviteStatus: "idle",
  inviteError: null,
  acceptedProjectId: null,
};

const projectCollabSlice = createSlice({
  name: "projectCollab",
  initialState,
  reducers: {
    clearUsers: (state) => {
      state.users = [];
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // 🔍 Search Users
      .addCase(searchUsers.pending, (state) => {
        state.loading = true;
      })
      .addCase(searchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(searchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 📩 Invite
      .addCase(inviteUser.fulfilled, (state, action) => {
        state.invited[action.payload.email] = true;
      })

      // 👥 Members
      .addCase(fetchProjectMembers.fulfilled, (state, action) => {
        state.members = action.payload;
      })

      // ❌ Remove
      .addCase(removeProjectMember.fulfilled, (state, action) => {
        state.members = state.members.filter((m) => m.id !== action.payload);
      })
      .addCase(acceptInvite.pending, (state) => {
        state.inviteStatus = "loading";
        state.inviteError = null;
      })
      .addCase(acceptInvite.fulfilled, (state, action) => {
        state.inviteStatus = "success";
        state.acceptedProjectId = action.payload.projectId;
      })
      .addCase(acceptInvite.rejected, (state, action) => {
        state.inviteStatus = "error";
        state.inviteError = action.payload;
      });
  },
});

export const { clearUsers, clearError } = projectCollabSlice.actions;
export default projectCollabSlice.reducer;
