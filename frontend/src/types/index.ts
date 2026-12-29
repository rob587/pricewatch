export interface Product {
  id: number;
  url: string;
  name: string;
  image_url: string | null;
  current_price: string | null;
  currency: string;
  last_checked_at: string | null;
  created_at: string;
}

export interface PricePoint {
  price: string;
  checked_at: string;
}

export interface Alert {
  id: number;
  product_id: number;
  target_price: string;
  triggered: boolean | number;
  triggered_at: string | null;
  created_at: string;
  product_name?: string;
  current_price?: string | null;
}

export interface ProductStats {
  min_price: string | null;
  max_price: string | null;
  avg_price: string | null;
  samples: number;
  first_price: string | null;
}

export interface Verdict {
  verdict: "buy" | "wait" | "neutral";
  summary: string;
}
