import cron from "node-cron";
import pool from "../db/connection";
import { refreshProduct } from "./refresh";

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

let running = false;

export const checkPrices = async (): Promise<void> => {
  if (running) {
    console.log("Controllo già in corso, salto");
    return;
  }
  running = true;
  console.log("Controllo prezzi...");

  try {
    const [products] = await pool.query("SELECT id, url, name FROM products");

    for (const product of products as any[]) {
      try {
        await refreshProduct(product);
      } catch (err) {
        console.error(`Errore su "${product.name}":`, (err as Error).message);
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
