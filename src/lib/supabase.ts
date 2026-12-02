import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  discount_percent?: number;
  category: string;
  sport: string;
  brand: string;
  section: string;
  image_url: string;
  sizes: string[];
  stock?: number;
}

export interface CatalogTaxonomy {
  id: string;
  type: 'brand' | 'sport';
  name: string;
  tagline: string;
  image_url: string;
}

export interface OrderItemSummary {
  product_id: string;
  name: string;
  brand: string;
  size: string;
  quantity: number;
  unit_price: number;
}

export interface WhatsAppOrder {
  id: string;
  order_number: number;
  customer_note: string;
  items: OrderItemSummary[];
  total_amount: number;
  status: 'pendiente' | 'confirmado' | 'entregado' | 'cancelado';
  stock_deducted: boolean;
  created_at: string;
}

export function getFinalPrice(product: Product): number {
  const discount = product.discount_percent ?? 0;
  if (discount <= 0) return product.price;
  return Math.round(product.price * (1 - discount / 100));
}