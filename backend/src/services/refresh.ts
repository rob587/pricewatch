import pool from "../db/connection";
import { scrapeProduct } from "./scraper";
import { sendPriceAlert } from "./mailer";

export interface RefreshResult {
  price: number;
  triggeredAlerts: number;
}

export const refreshProduct = async (product: {
  id: number;
  url: string;
  name: string;
}): Promise<RefreshResult> => {
  const scraped = await scrapeProduct(product.url);

  await pool.query(
    "UPDATE products SET current_price = ?, last_checked_at = NOW() WHERE id = ?",
    [scraped.price, product.id],
  );
  await pool.query(
    "INSERT INTO price_history (product_id, price) VALUES (?, ?)",
    [product.id, scraped.price],
  );

  const [alerts] = await pool.query(
    `SELECT id, target_price FROM alerts
     WHERE product_id = ? AND triggered = FALSE AND target_price >= ?`,
    [product.id, scraped.price],
  );

  let triggeredAlerts = 0;

  for (const alert of alerts as any[]) {
    try {
      await sendPriceAlert(
        process.env.NOTIFY_EMAIL ?? process.env.MAIL_USER!,
        product.name,
        scraped.price,
        Number(alert.target_price),
        product.url,
      );
      await pool.query(
        "UPDATE alerts SET triggered = TRUE, triggered_at = NOW() WHERE id = ?",
        [alert.id],
      );
      triggeredAlerts++;
    } catch (mailErr) {
      console.error("Errore invio mail:", (mailErr as Error).message);
    }
  }

  return { price: scraped.price, triggeredAlerts };
};
