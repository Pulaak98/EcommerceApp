import { Generated } from 'kysely';

export interface UserTable {
  id: Generated<number>;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'customer';
  created_at: Generated<Date>;
}

export interface CategoryTable {
  id: Generated<number>;
  name: string;
  created_at: Generated<Date>;
}

export interface ProductTable {
  id: Generated<number>;
  category_id: number;
  name: string;
  description: string | null;
  price: string;
  stock: number;
  created_at: Generated<Date>;
}

export interface CartItemTable {
  id: Generated<number>;
  user_id: number;
  product_id: number;
  quantity: number;
}

export interface OrderTable {
  id: Generated<number>;
  user_id: number;
  total: string;
  status: 'pending' | 'completed' | 'cancelled';
  created_at: Generated<Date>;
}

export interface OrderItemTable {
  id: Generated<number>;
  order_id: number;
  product_id: number;
  quantity: number;
  price: string;
}

export interface Database {
  users: UserTable;
  categories: CategoryTable;
  products: ProductTable;
  cart_items: CartItemTable;
  orders: OrderTable;
  order_items: OrderItemTable;
}