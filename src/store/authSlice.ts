import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'user_auth_token';
const USER_KEY = 'user_profile_data';

// SecureStore fallback wrapper helper functions
const saveSecureItem = async (key: string, value: string) => {
  let secureErr: any = null;
  try {
    await SecureStore.setItemAsync(key, value);
    return;
  } catch (error: any) {
    secureErr = error;
    console.warn(`SecureStore write failed, falling back to AsyncStorage for ${key}:`, error);
  }

  try {
    await AsyncStorage.setItem(key, value);
  } catch (asyncErr: any) {
    console.error(`AsyncStorage write failed for ${key}:`, asyncErr);
    throw new Error(`Storage Failed: SecureStore: ${secureErr?.message || secureErr}, AsyncStorage: ${asyncErr?.message || asyncErr}`);
  }
};

const getSecureItem = async (key: string): Promise<string | null> => {
  let secureErr: any = null;
  try {
    const val = await SecureStore.getItemAsync(key);
    if (val) return val;
  } catch (error: any) {
    secureErr = error;
    console.warn(`SecureStore read failed, falling back to AsyncStorage for ${key}:`, error);
  }

  try {
    return await AsyncStorage.getItem(key);
  } catch (asyncErr: any) {
    console.error(`AsyncStorage read failed for ${key}:`, asyncErr);
    throw new Error(`Storage Read Failed: SecureStore: ${secureErr?.message || secureErr}, AsyncStorage: ${asyncErr?.message || asyncErr}`);
  }
};

const deleteSecureItem = async (key: string) => {
  let secureErr: any = null;
  try {
    await SecureStore.deleteItemAsync(key);
  } catch (error: any) {
    secureErr = error;
    console.warn(`SecureStore delete failed, falling back to AsyncStorage for ${key}:`, error);
  }

  try {
    await AsyncStorage.removeItem(key);
  } catch (asyncErr: any) {
    console.error(`AsyncStorage delete failed for ${key}:`, asyncErr);
    throw new Error(`Storage Delete Failed: SecureStore: ${secureErr?.message || secureErr}, AsyncStorage: ${asyncErr?.message || asyncErr}`);
  }
};

export interface User {
  id: string;
  name: string;
  email: string;
  bio?: string;
  avatarUrl?: string;
}

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  token: null,
  user: null,
  isLoading: true,
  error: null,
};

// Async thunk to load persisted auth data on app start
export const loadPersistedAuth = createAsyncThunk(
  'auth/loadPersistedAuth',
  async (_, { rejectWithValue }) => {
    try {
      const token = await getSecureItem(TOKEN_KEY);
      const userJson = await getSecureItem(USER_KEY);
      
      if (token && userJson) {
        const user = JSON.parse(userJson) as User;
        return { token, user };
      }
      return { token: null, user: null };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to load auth state');
    }
  }
);

// Async thunk for login action
export const loginUser = createAsyncThunk(
  'auth/login',
  async (payload: { token: string; user: User }, { rejectWithValue }) => {
    try {
      await saveSecureItem(TOKEN_KEY, payload.token);
      await saveSecureItem(USER_KEY, JSON.stringify(payload.user));
      return payload;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to persist auth data during login');
    }
  }
);

// Async thunk for logout action
export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await deleteSecureItem(TOKEN_KEY);
      await deleteSecureItem(USER_KEY);
      return null;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to clear persisted auth data during logout');
    }
  }
);

// Async thunk to update user profile details
export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (updatedUser: Partial<User>, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      if (!state.auth.user) throw new Error('No user is currently logged in');
      
      const newUser = { ...state.auth.user, ...updatedUser };
      await saveSecureItem(USER_KEY, JSON.stringify(newUser));
      return newUser;
    } catch (error) {
      return rejectWithValue('Failed to update user profile data');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Load persisted auth state
      .addCase(loadPersistedAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadPersistedAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.token && action.payload.user) {
          state.token = action.payload.token;
          state.user = action.payload.user;
          state.isAuthenticated = true;
        } else {
          state.token = null;
          state.user = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(loadPersistedAuth.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Login flow
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Logout flow
      .addCase(logoutUser.fulfilled, (state) => {
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
        state.isLoading = false;
      })
      // Update profile flow
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      });
  },
});

export default authSlice.reducer;
