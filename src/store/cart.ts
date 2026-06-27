import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem } from '@/lib/database.types';

interface CartState {
  items: CartItem[];
  wishlist: string[]; // product IDs
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      wishlist: [],
      isOpen: false,
      setOpen: (open) => set({ isOpen: open }),
      addItem: (item) => {
        const existing = get().items.find(
          (i) => i.productId === item.productId && i.variantId === item.variantId && i.size === item.size && i.colorName === item.colorName
        );
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.id === existing.id ? { ...i, quantity: Math.min(i.quantity + item.quantity, i.maxStock || 99) } : i
            ),
            isOpen: true,
          });
        } else {
          set({ items: [...get().items, item], isOpen: true });
        }
      },
      removeItem: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          set({ items: get().items.filter((i) => i.id !== id) });
        } else {
          set({ items: get().items.map((i) => (i.id === id ? { ...i, quantity: Math.min(quantity, i.maxStock || 99) } : i)) });
        }
      },
      clearCart: () => set({ items: [] }),
      toggleWishlist: (productId) => {
        const exists = get().wishlist.includes(productId);
        set({ wishlist: exists ? get().wishlist.filter((id) => id !== productId) : [...get().wishlist, productId] });
      },
      isInWishlist: (productId) => get().wishlist.includes(productId),
    }),
    { name: 'truizo-cart' }
  )
);