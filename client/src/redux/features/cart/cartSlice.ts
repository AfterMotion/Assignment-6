import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem, Gadget } from '../../../types';

interface CartState {
  items: CartItem[];
}

const CART_STORAGE_KEY = 'voltgrid_cart';

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(items: CartItem[]): void {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

const initialState: CartState = {
  items: loadCart(),
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<Gadget>) => {
      const gadget = action.payload;
      if (gadget.quantity <= 0) return;

      const exists = state.items.some((item) => item.gadgetId === gadget._id);
      if (exists) return;

      state.items.push({
        gadgetId: gadget._id,
        name: gadget.name,
        brand: gadget.brand,
        modelNumber: gadget.modelNumber,
        category: gadget.category,
        image: gadget.image,
        price: gadget.price,
        availableStock: gadget.quantity,
        quantity: 1,
      });
      saveCart(state.items);
    },

    incrementQuantity: (state, action: PayloadAction<string>) => {
      const item = state.items.find((i) => i.gadgetId === action.payload);
      if (item && item.quantity < item.availableStock) {
        item.quantity += 1;
        saveCart(state.items);
      }
    },

    decrementQuantity: (state, action: PayloadAction<string>) => {
      const item = state.items.find((i) => i.gadgetId === action.payload);
      if (item && item.quantity > 1) {
        item.quantity -= 1;
        saveCart(state.items);
      }
    },

    setItemQuantity: (
      state,
      action: PayloadAction<{ gadgetId: string; quantity: number }>
    ) => {
      const item = state.items.find((i) => i.gadgetId === action.payload.gadgetId);
      if (!item) return;
      const clamped = Math.max(
        1,
        Math.min(item.availableStock, Math.floor(action.payload.quantity || 1))
      );
      item.quantity = clamped;
      saveCart(state.items);
    },

    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.gadgetId !== action.payload);
      saveCart(state.items);
    },

    syncCartWithInventory: (state, action: PayloadAction<Gadget[]>) => {
      const gadgetMap = new Map(action.payload.map((g) => [g._id, g]));
      state.items = state.items
        .filter((item) => {
          const latest = gadgetMap.get(item.gadgetId);
          return latest && latest.quantity > 0;
        })
        .map((item) => {
          const latest = gadgetMap.get(item.gadgetId)!;
          return {
            ...item,
            name: latest.name,
            brand: latest.brand,
            modelNumber: latest.modelNumber,
            category: latest.category,
            image: latest.image,
            price: latest.price,
            availableStock: latest.quantity,
            quantity: Math.min(item.quantity, latest.quantity),
          };
        });
      saveCart(state.items);
    },

    clearCart: (state) => {
      state.items = [];
      saveCart(state.items);
    },
  },
});

export const {
  addToCart,
  incrementQuantity,
  decrementQuantity,
  setItemQuantity,
  removeFromCart,
  syncCartWithInventory,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
