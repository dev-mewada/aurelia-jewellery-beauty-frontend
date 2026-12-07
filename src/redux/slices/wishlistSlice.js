import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { shoppingApi } from '../../services/shoppingApi';

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async (_, { rejectWithValue }) => {
  try {
    return await shoppingApi.getWishlist();
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const toggleWishlistItem = createAsyncThunk(
  'wishlist/toggle',
  async ({ productId, isWishlisted }, { rejectWithValue }) => {
    try {
      return isWishlisted
        ? await shoppingApi.removeWishlist(productId)
        : await shoppingApi.addWishlist(productId);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: [],
    count: 0,
    loading: false,
  },
  reducers: {
    resetWishlist(state) {
      state.items = [];
      state.count = 0;
    },
  },
  extraReducers: (builder) => {
    const apply = (state, action) => {
      state.items = action.payload?.items || [];
      state.count = action.payload?.count ?? state.items.length;
      state.loading = false;
    };
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchWishlist.fulfilled, apply)
      .addCase(fetchWishlist.rejected, (state) => {
        state.loading = false;
      })
      .addCase(toggleWishlistItem.fulfilled, apply);
  },
});

export const { resetWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
