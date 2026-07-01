import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = 'app_theme_preference';

interface ThemeState {
  isDark: boolean;
  isLoading: boolean;
}

const initialState: ThemeState = {
  isDark: false,
  isLoading: true,
};

// Load persisted theme preference from AsyncStorage
export const loadTheme = createAsyncThunk(
  'theme/loadTheme',
  async (_, { rejectWithValue }) => {
    try {
      const storedTheme = await AsyncStorage.getItem(THEME_KEY);
      if (storedTheme !== null) {
        return storedTheme === 'dark';
      }
      return false; // Default is light mode
    } catch (error) {
      return rejectWithValue('Failed to load theme preference');
    }
  }
);

// Toggle the theme and persist the change in AsyncStorage
export const toggleTheme = createAsyncThunk(
  'theme/toggleTheme',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { theme: ThemeState };
      const newIsDark = !state.theme.isDark;
      await AsyncStorage.setItem(THEME_KEY, newIsDark ? 'dark' : 'light');
      return newIsDark;
    } catch (error) {
      return rejectWithValue('Failed to save theme preference');
    }
  }
);

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadTheme.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadTheme.fulfilled, (state, action) => {
        state.isDark = action.payload;
        state.isLoading = false;
      })
      .addCase(loadTheme.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(toggleTheme.fulfilled, (state, action) => {
        state.isDark = action.payload;
      });
  },
});

export default themeSlice.reducer;
