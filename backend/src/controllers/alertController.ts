import { Request, Response } from "express";
import pool from "../db/connection";

export const createAlert = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { product_id, target_price } = req.body;

  if (!product_id || !target_price) {
    res.status(400).json({ message: "product_id e target_price obbligatori" });
    return;
  }

  try {
    const [check] = await pool.query("SELECT id FROM products WHERE id = ?", [
      product_id,
    ]);

    if ((check as any[]).length === 0) {
      res.status(404).json({ message: "Prodotto non trovato" });
      return;
    }

    const [result] = await pool.query(
      "INSERT INTO alerts (product_id, target_price) VALUES (?, ?)",
      [product_id, target_price],
    );

    res.status(201).json({
      id: (result as any).insertId,
      product_id,
      target_price,
      triggered: false,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Errore del server" });
  }
};

export const getAlerts = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, p.name AS product_name, p.current_price
       FROM alerts a
       JOIN products p ON a.product_id = p.id
       ORDER BY a.created_at DESC`,
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Errore del server" });
  }
};

export const deleteAlert = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const [result] = await pool.query("DELETE FROM alerts WHERE id = ?", [
      req.params.id,
    ]);

    if ((result as any).affectedRows === 0) {
      res.status(404).json({ message: "Alert non trovato" });
      return;
    }

    res.json({ message: "Alert eliminato" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Errore del server" });
  }
};
