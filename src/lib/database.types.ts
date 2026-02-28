export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      restaurants: {
        Row: {
          id: string
          name: string
          settings: Json | null
          created_at: string | null
        }
        Insert: {
          id?: string
          name: string
          settings?: Json | null
          created_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          settings?: Json | null
          created_at?: string | null
        }
      }
      users: {
        Row: {
          id: string
          restaurant_id: string | null
          role: 'manager' | 'waiter' | 'kitchen'
          name: string | null
          created_at: string | null
        }
        Insert: {
          id: string
          restaurant_id?: string | null
          role?: 'manager' | 'waiter' | 'kitchen'
          name?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          restaurant_id?: string | null
          role?: 'manager' | 'waiter' | 'kitchen'
          name?: string | null
          created_at?: string | null
        }
      }
      tables: {
        Row: {
          id: string
          restaurant_id: string | null
          numero: string
          pos_x: number | null
          pos_y: number | null
          status: 'free' | 'occupied' | 'ordering' | 'waiting' | 'payment' | null
          needs_assistance: boolean | null
          current_session_id: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          restaurant_id?: string | null
          numero: string
          pos_x?: number | null
          pos_y?: number | null
          status?: 'free' | 'occupied' | 'ordering' | 'waiting' | 'payment' | null
          needs_assistance?: boolean | null
          current_session_id?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          restaurant_id?: string | null
          numero?: string
          pos_x?: number | null
          pos_y?: number | null
          status?: 'free' | 'occupied' | 'ordering' | 'waiting' | 'payment' | null
          needs_assistance?: boolean | null
          current_session_id?: string | null
          created_at?: string | null
        }
      }
      menu_items: {
        Row: {
          id: string
          restaurant_id: string | null
          name: string
          description: string | null
          price: number
          allergens: string[] | null
          in_stock: boolean | null
          image_url: string | null
          category: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          restaurant_id?: string | null
          name: string
          description?: string | null
          price: number
          allergens?: string[] | null
          in_stock?: boolean | null
          image_url?: string | null
          category?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          restaurant_id?: string | null
          name?: string
          description?: string | null
          price?: number
          allergens?: string[] | null
          in_stock?: boolean | null
          image_url?: string | null
          category?: string | null
          created_at?: string | null
        }
      }
      orders: {
        Row: {
          id: string
          table_id: string | null
          restaurant_id: string | null
          status: 'received' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled' | null
          guests_count: number | null
          total: number | null
          payment_status: 'pending' | 'partial' | 'paid' | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          table_id?: string | null
          restaurant_id?: string | null
          status?: 'received' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled' | null
          guests_count?: number | null
          total?: number | null
          payment_status?: 'pending' | 'partial' | 'paid' | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          table_id?: string | null
          restaurant_id?: string | null
          status?: 'received' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled' | null
          guests_count?: number | null
          total?: number | null
          payment_status?: 'pending' | 'partial' | 'paid' | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string | null
          menu_item_id: string | null
          quantity: number | null
          notes: string | null
          split_paid_amount: number | null
          created_at: string | null
        }
        Insert: {
          id?: string
          order_id?: string | null
          menu_item_id?: string | null
          quantity?: number | null
          notes?: string | null
          split_paid_amount?: number | null
          created_at?: string | null
        }
        Update: {
          id?: string
          order_id?: string | null
          menu_item_id?: string | null
          quantity?: number | null
          notes?: string | null
          split_paid_amount?: number | null
          created_at?: string | null
        }
      }
    }
  }
}
