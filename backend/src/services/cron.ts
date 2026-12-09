import cron from "node-cron";
import pool from "../db/connection";
import { scrapeProduct } from "./scraper";
import { sendPriceAlert } from "./mailer";

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

let running = false;

export const checkPrices = async (): Promise<void> => {
  if (running) {
    console.log("Controllo in corso, salto");
    return;
  }
  running = true;
  console.log("Controllo prezzi...");

  try {
    const [products] = await pool.query("SELECT id, url, name FROM products");

    for (const product of products as any[]) {
      try {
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
          `SELECT a.id, a.target_price, u.email
           FROM alerts a
           JOIN users u ON a.user_id = u.id
           WHERE a.product_id = ? AND a.triggered = FALSE AND a.target_price >= ?`,
          [product.id, scraped.price],
        );

        for (const alert of alerts as any[]) {
          try {
            await sendPriceAlert(
              alert.email,
              product.name,
              scraped.price,
              Number(alert.target_price),
              product.url,
            );

            await pool.query(
              "UPDATE alerts SET triggered = TRUE, triggered_at = NOW() WHERE id = ?",
              [alert.id],
            );
            console.log(`Alert inviato a ${alert.email} per "${product.name}"`);
          } catch (mailErr) {
            console.error("Errore invio mail:", (mailErr as Error).message);
          }
        }
      } catch (err) {
        console.error(` Errore su "${product.name}":`, (err as Error).message);
      }

      await sleep(3000);
    }
  } finally {
    running = false;
    console.log("Controllo completato");
  }
};

export const startCron = (): void => {
  cron.schedule("0 */6 * * *", checkPrices);
  console.log("Cron attivo: controllo prezzi ogni 6 ore");
};
