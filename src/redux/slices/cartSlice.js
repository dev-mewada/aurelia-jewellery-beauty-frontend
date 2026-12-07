import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { shoppingApi } from '../../services/shoppingApi';

const emptySummary = { itemCount: 0, subtotal: 0, shippingAmount: 0, taxAmount: 0, estimatedTotal: 0 };

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    return await shoppingApi.getCart();
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const addCartItem = createAsyncThunk('cart/add', async (payload, { rejectWithValue }) => {
  try {
    return await shoppingApi.addToCart(payload);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateCartItemQty = createAsyncThunk(
  'cart/updateQty',
  async ({ itemId, quantity }, { rejectWithValue }) => {
    try {
      return await shoppingApi.updateCartItem(itemId, quantity);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const removeCartItem = createAsyncThunk('cart/remove', async (itemId, { rejectWithValue }) => {
  try {
    return await shoppingApi.removeCartItem(itemId);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    summary: emptySummary,
    loading: false,
  },
  reducers: {
    resetCart(state) {
      state.items = [];
      state.summary = emptySummary;
    },
    syncCartSnapshot(state, action) {
      state.items = action.payload?.items || [];
      state.summary = action.payload?.summary || emptySummary;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    const applyCart = (state, action) => {
      state.items = action.payload?.items || [];
      state.summary = action.payload?.summary || emptySummary;
      state.loading = false;
    };
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, applyCart)
      .addCase(fetchCart.rejected, (state) => {
        state.loading = false;
      })
      .addCase(addCartItem.fulfilled, applyCart)
      .addCase(updateCartItemQty.fulfilled, applyCart)
      .addCase(removeCartItem.fulfilled, applyCart);
  },
});

export const { resetCart, syncCartSnapshot } = cartSlice.actions;
export default cartSlice.reducer;
