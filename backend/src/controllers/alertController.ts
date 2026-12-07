import { Response } from "express";
import pool from "../db/connection";
import { AuthRequest } from "../middleware/auth";

export const createAlert = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  const { product_id, target_price } = req.body;
  const userId = req.userId;

  if (!product_id || !target_price) {
    res.status(400).json({ message: "product_id e target_price obbligatori" });
    return;
  }

  try {
    // verifica che il prodotto appartenga all'utente
    const [ownerCheck] = await pool.query(
      "SELECT id FROM products WHERE id = ? AND user_id = ?",
      [product_id, userId],
    );

    if ((ownerCheck as any[]).length === 0) {
      res.status(404).json({ message: "Prodotto non trovato" });
      return;
    }

    const [result] = await pool.query(
      "INSERT INTO alerts (product_id, user_id, target_price) VALUES (?, ?, ?)",
      [product_id, userId, target_price],
    );

    res.status(201).json({
      id: (result as any).insertId,
      product_id,
      target_price,
      triggered: false,
    });
  } catch (err) {
    res.status(500).json({ message: "Errore del server" });
  }
};

export const getAlerts = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, p.name as product_name, p.current_price
       FROM alerts a
       JOIN products p ON a.product_id = p.id
       WHERE a.user_id = ?
       ORDER BY a.created_at DESC`,
      [req.userId],
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Errore del server" });
  }
};

export const deleteAlert = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  const { id } = req.params;

  try {
    const [result] = await pool.query(
      "DELETE FROM alerts WHERE id = ? AND user_id = ?",
      [id, req.userId],
    );

    if ((result as any).affectedRows === 0) {
      res.status(404).json({ message: "Alert non trovato" });
      return;
    }

    res.json({ message: "Alert eliminato" });
  } catch (err) {
    res.status(500).json({ message: "Errore del server" });
  }
};
