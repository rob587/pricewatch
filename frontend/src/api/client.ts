import axios from "axios";
import type {
  Product,
  PricePoint,
  Alert,
  ProductStats,
  Verdict,
} from "../types";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Prodotti
export const getProducts = () =>
  api.get<Product[]>("/products").then((r) => r.data);

export const addProduct = (url: string) =>
  api.post<Product>("/products", { url }).then((r) => r.data);

export const getProductHistory = (id: number) =>
  api.get<PricePoint[]>(`/products/${id}/history`).then((r) => r.data);

export const deleteProduct = (id: number) =>
  api.delete(`/products/${id}`).then((r) => r.data);

// Alert
export const getAlerts = () => api.get<Alert[]>("/alerts").then((r) => r.data);

export const createAlert = (product_id: number, target_price: number) =>
  api.post<Alert>("/alerts", { product_id, target_price }).then((r) => r.data);

export const deleteAlert = (id: number) =>
  api.delete(`/alerts/${id}`).then((r) => r.data);

export const refreshProduct = (id: number) =>
  api
    .post<{ price: number; triggeredAlerts: number }>(`/products/${id}/refresh`)
    .then((r) => r.data);

export const getProductStats = (id: number) =>
  api.get<ProductStats>(`/products/${id}/stats`).then((r) => r.data);

export const getProductVerdict = (id: number) =>
  api.get<Verdict>(`/products/${id}/verdict`).then((r) => r.data);
