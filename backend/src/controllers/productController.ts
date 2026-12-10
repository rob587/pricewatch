import { Response } from "express";
import pool from "../db/connection";
import { scrapeProduct } from "../services/scraper";
import { AuthRequest } from "../middleware/auth";

export const addProduct = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  const { url } = req.body;
  const userId = req.userId;

  if (!url) {
    res.status(400).json({ message: "URL obbligatorio" });
    return;
  }

  try {
    const scraped = await scrapeProduct(url);

    const [result] = await pool.query(
      `INSERT INTO products (user_id, url, name, image_url, current_price, last_checked_at)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [userId, url, scraped.name, scraped.image_url, scraped.price],
    );

    const productId = (result as any).insertId;

    // salva il primo prezzo nello storico
    await pool.query(
      "INSERT INTO price_history (product_id, price) VALUES (?, ?)",
      [productId, scraped.price],
    );

    res.status(201).json({
      id: productId,
      name: scraped.name,
      image_url: scraped.image_url,
      current_price: scraped.price,
      url,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Errore durante lo scraping del prodotto" });
  }
};

export const getProducts = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM products WHERE user_id = ? ORDER BY created_at DESC",
      [req.userId],
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Errore del server" });
  }
};

export const getProductHistory = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  const { id } = req.params;

  try {
    // verifica che il prodotto appartenga all'utente
    const [ownerCheck] = await pool.query(
      "SELECT id FROM products WHERE id = ? AND user_id = ?",
      [id, req.userId],
    );

    if ((ownerCheck as any[]).length === 0) {
      res.status(404).json({ message: "Prodotto non trovato" });
      return;
    }

    const [rows] = await pool.query(
      "SELECT price, checked_at FROM price_history WHERE product_id = ? ORDER BY checked_at ASC",
      [id],
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Errore del server" });
  }
};

export const deleteProduct = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  const { id } = req.params;

  try {
    const [result] = await pool.query(
      "DELETE FROM products WHERE id = ? AND user_id = ?",
      [id, req.userId],
    );

    if ((result as any).affectedRows === 0) {
      res.status(404).json({ message: "Prodotto non trovato" });
      return;
    }

    res.json({ message: "Prodotto eliminato" });
  } catch (err) {
    res.status(500).json({ message: "Errore del server" });
  }
};
