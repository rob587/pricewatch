import Groq from "groq-sdk";
import pool from "../db/connection";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export interface Verdict {
  verdict: "buy" | "wait" | "neutral";
  summary: string;
}

export const getVerdict = async (productId: number): Promise<Verdict> => {
  const [prodRows] = await pool.query(
    "SELECT name, current_price FROM products WHERE id = ?",
    [productId],
  );
  const product = (prodRows as any[])[0];
  if (!product) throw new Error("Prodotto non trovato");

  const [hist] = await pool.query(
    `SELECT price, checked_at FROM price_history
     WHERE product_id = ? ORDER BY checked_at DESC LIMIT 60`,
    [productId],
  );
  const rows = (hist as any[]).reverse();

  if (rows.length < 2) {
    return {
      verdict: "neutral",
      summary: "Servono almeno due controlli per dare un parere sensato.",
    };
  }

  const prices = rows.map((r) => Number(r.price));
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
  const current = Number(product.current_price);

  const data = {
    prodotto: product.name,
    prezzo_attuale: current,
    minimo: min,
    massimo: max,
    media: Number(avg.toFixed(2)),
    controlli: prices.length,
    storico: rows.map((r) => ({
      data: new Date(r.checked_at).toISOString().slice(0, 10),
      prezzo: Number(r.price),
    })),
  };

  const completion = await groq.chat.completions.create({
    model: "openai/gpt-oss-20b",
    temperature: 0.3,
    max_tokens: 200,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "Sei un consulente d'acquisto. Ricevi lo storico prezzi di un prodotto. " +
          'Rispondi SOLO con JSON: {"verdict":"buy"|"wait"|"neutral","summary":"..."}. ' +
          "summary: massimo 2 frasi in italiano, cita numeri concreti (es. percentuale sotto la media). " +
          'Usa "buy" se il prezzo è vicino al minimo, "wait" se è sopra la media, altrimenti "neutral". ' +
          "Non inventare dati che non sono nello storico.",
      },
      { role: "user", content: JSON.stringify(data) },
    ],
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(raw);

  const verdict = ["buy", "wait", "neutral"].includes(parsed.verdict)
    ? parsed.verdict
    : "neutral";

  return { verdict, summary: String(parsed.summary ?? "").slice(0, 400) };
};
