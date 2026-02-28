import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  id: string // Changed to string to incorporate options in the unique ID
  baseId: number // Original item ID for reference
  name: string
  price: number
  quantity: number
  note?: string
  cooking?: string
}

interface ClientSessionState {
  restaurantId: string | null
  tableId: string | null
  guestCount: number
  language: 'FR' | 'EN'
  cart: CartItem[]
  setSession: (restaurantId: string, tableId: string) => void
  setGuestCount: (count: number) => void
  setLanguage: (lang: 'FR' | 'EN') => void
  addToCart: (item: Omit<CartItem, 'quantity' | 'id'> & { note?: string, cooking?: string }) => void
  removeFromCart: (itemId: string) => void
  updateQuantity: (itemId: string, delta: number) => void
  clearCart: () => void
}

export const useClientSession = create<ClientSessionState>()(
  persist(
    (set) => ({
      restaurantId: null,
      tableId: null,
      guestCount: 1,
      language: 'FR',
      cart: [],
  setSession: (restaurantId, tableId) => set({ restaurantId, tableId }),
  setGuestCount: (count) => set({ guestCount: count }),
  setLanguage: (lang) => set({ language: lang }),
  addToCart: (item) =>
    set((state) => {
      // Create a unique cart index based on base ID and options
      const cartItemId = `${item.baseId}-${item.cooking || 'none'}-${item.note ? item.note.toLowerCase().trim() : 'none'}`
      
      const existingItem = state.cart.find((i) => i.id === cartItemId)
      if (existingItem) {
        return {
          cart: state.cart.map((i) =>
            i.id === cartItemId ? { ...i, quantity: i.quantity + 1 } : i
          ),
        }
      }
      return { cart: [...state.cart, { ...item, id: cartItemId, quantity: 1 }] }
    }),
  removeFromCart: (itemId) =>
    set((state) => ({
      cart: state.cart.filter((i) => i.id !== itemId),
    })),
  updateQuantity: (itemId, delta) =>
    set((state) => ({
      cart: state.cart
        .map((i) => {
          if (i.id === itemId) {
            const newQuantity = i.quantity + delta
            return { ...i, quantity: Math.max(0, newQuantity) }
          }
          return i
        })
        .filter((i) => i.quantity > 0),
    })),
  clearCart: () => set({ cart: [] }),
}),
{
  name: 'restaurant-cart-storage',
  version: 1,
}
)
)

export const getTotalItems = (cart: CartItem[]) => {
  return cart.reduce((total, item) => total + item.quantity, 0)
}
