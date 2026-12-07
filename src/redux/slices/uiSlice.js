import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    cartDrawerOpen: false,
    mobileMenuOpen: false,
    visualSearchOpen: false,
    beautyFinderOpen: false,
    assistantOpen: false,
    quickViewSlug: null,
    toasts: [],
  },
  reducers: {
    setCartDrawerOpen(state, action) {
      state.cartDrawerOpen = Boolean(action.payload);
    },
    setMobileMenuOpen(state, action) {
      state.mobileMenuOpen = Boolean(action.payload);
    },
    setVisualSearchOpen(state, action) {
      state.visualSearchOpen = Boolean(action.payload);
    },
    setBeautyFinderOpen(state, action) {
      state.beautyFinderOpen = Boolean(action.payload);
    },
    setAssistantOpen(state, action) {
      state.assistantOpen = Boolean(action.payload);
    },
    setQuickViewSlug(state, action) {
      state.quickViewSlug = action.payload || null;
    },
    pushToast(state, action) {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      state.toasts.push({
        id,
        severity: action.payload.severity || 'info',
        message: action.payload.message,
      });
    },
    dismissToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const {
  setCartDrawerOpen,
  setMobileMenuOpen,
  setVisualSearchOpen,
  setBeautyFinderOpen,
  setAssistantOpen,
  setQuickViewSlug,
  pushToast,
  dismissToast,
} = uiSlice.actions;
export default uiSlice.reducer;
