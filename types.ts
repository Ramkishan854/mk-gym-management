export type Member = {
  id: string; auth_user_id: string | null; full_name: string; phone: string; place: string | null;
  plan_name: string | null; plan_amount: number; paid_amount: number; due_amount: number;
  join_date: string; expiry_date: string | null; status: string;
};
export type InventoryItem = {
  id: string; item_name: string; category: string; quantity: number; unit: string;
  buy_price: number; sell_price: number; low_stock_at: number;
};
