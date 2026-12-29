import { Request, Response } from "express";
import pool from "../db/connection";
import { scrapeProduct } from "../services/scraper";
import { refreshProduct } from "../services/refresh";
import { getVerdict } from "../services/advisor";

export const addProduct = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { url } = req.body;

  if (!url) {
    res.status(400).json({ message: "URL obbligatorio" });
    return;
  }

  try {
    const scraped = await scrapeProduct(url);

    const [result] = await pool.query(
      `INSERT INTO products (url, name, image_url, current_price, last_checked_at)
       VALUES (?, ?, ?, ?, NOW())`,
      [url, scraped.name, scraped.image_url, scraped.price],
    );

    const productId = (result as any).insertId;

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
    console.error(err);
    res
      .status(500)
      .json({ message: "Errore durante lo scraping del prodotto" });
  }
};

export const getProducts = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM products ORDER BY created_at DESC",
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Errore del server" });
  }
};

export const getProductHistory = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const [rows] = await pool.query(
      "SELECT price, checked_at FROM price_history WHERE product_id = ? ORDER BY checked_at ASC",
      [req.params.id],
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Errore del server" });
  }
};

export const refreshOne = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const [rows] = await pool.query(
      "SELECT id, url, name FROM products WHERE id = ?",
      [req.params.id],
    );
    const product = (rows as any[])[0];

    if (!product) {
      res.status(404).json({ message: "Prodotto non trovato" });
      return;
    }

    const result = await refreshProduct(product);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Impossibile aggiornare il prezzo" });
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const [result] = await pool.query("DELETE FROM products WHERE id = ?", [
      req.params.id,
    ]);

    if ((result as any).affectedRows === 0) {
      res.status(404).json({ message: "Prodotto non trovato" });
      return;
    }

    res.json({ message: "Prodotto eliminato" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Errore del server" });
  }
};

export const getProductStats = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const [rows] = await pool.query(
      `SELECT
         MIN(price) AS min_price,
         MAX(price) AS max_price,
         AVG(price) AS avg_price,
         COUNT(*)   AS samples
       FROM price_history
       WHERE product_id = ?`,
      [req.params.id],
    );

    const [firstRows] = await pool.query(
      `SELECT price FROM price_history
       WHERE product_id = ? ORDER BY checked_at ASC LIMIT 1`,
      [req.params.id],
    );

    const stats = (rows as any[])[0];
    const first = (firstRows as any[])[0];

    res.json({
      min_price: stats.min_price,
      max_price: stats.max_price,
      avg_price: stats.avg_price,
      samples: stats.samples,
      first_price: first ? first.price : null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Errore del server" });
  }
};

export const getProductVerdict = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const verdict = await getVerdict(Number(req.params.id));
    res.json(verdict);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Impossibile generare il verdetto" });
  }
};
