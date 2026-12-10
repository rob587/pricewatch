import puppeteer from "puppeteer";

(globalThis as any).__name = (fn: any) => fn;

export interface ScrapedProduct {
  name: string;
  price: number;
  image_url: string | null;
}

// Converte "1.299,99 €" / "€1,299.99" / "89,90" in numero
const parsePrice = (raw: string): number | null => {
  const cleaned = raw.replace(/[^\d.,]/g, "");
  if (!cleaned) return null;

  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");

  let normalized: string;
  if (lastComma > lastDot) {
    // formato europeo: 1.299,99
    normalized = cleaned.replace(/\./g, "").replace(",", ".");
  } else {
    // formato US: 1,299.99
    normalized = cleaned.replace(/,/g, "");
  }

  const value = parseFloat(normalized);
  return isNaN(value) ? null : value;
};

export const scrapeProduct = async (url: string): Promise<ScrapedProduct> => {
  const browser = await puppeteer.launch({ headless: true });

  try {
    const page = await browser.newPage();

    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    );
    await page.setExtraHTTPHeaders({
      "Accept-Language": "it-IT,it;q=0.9,en;q=0.8",
    });

    await page.evaluateOnNewDocument(() => {
      (window as any).__name = (fn: any) => fn;
    });

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });

    const data = await page.evaluate(() => {
      // 1) JSON-LD (schema.org Product): il metodo più affidabile
      const scripts = Array.from(
        document.querySelectorAll('script[type="application/ld+json"]'),
      );
      for (const s of scripts) {
        try {
          const json = JSON.parse(s.textContent || "");
          const items = Array.isArray(json) ? json : (json["@graph"] ?? [json]);
          for (const item of items) {
            if (item["@type"] === "Product") {
              const offer = Array.isArray(item.offers)
                ? item.offers[0]
                : item.offers;
              const price = offer?.price ?? offer?.lowPrice;
              if (price) {
                const img = Array.isArray(item.image)
                  ? item.image[0]
                  : item.image;
                return {
                  name: item.name,
                  priceRaw: String(price),
                  image: img ?? null,
                };
              }
            }
          }
        } catch {
          /* JSON non valido, passa al prossimo */
        }
      }

      // 2) Meta tag Open Graph / product
      const meta = (sel: string) =>
        document.querySelector<HTMLMetaElement>(sel)?.content ?? null;

      const priceMeta =
        meta('meta[property="product:price:amount"]') ??
        meta('meta[property="og:price:amount"]') ??
        meta('meta[itemprop="price"]');

      if (priceMeta) {
        return {
          name: meta('meta[property="og:title"]') ?? document.title,
          priceRaw: priceMeta,
          image: meta('meta[property="og:image"]'),
        };
      }

      return null;
    });

    if (!data) {
      throw new Error("Impossibile trovare il prezzo nella pagina");
    }

    const price = parsePrice(data.priceRaw);
    if (price === null) {
      throw new Error(`Prezzo non valido: ${data.priceRaw}`);
    }

    return {
      name: (data.name ?? "Prodotto senza nome").trim().slice(0, 255),
      price,
      image_url: data.image,
    };
  } finally {
    await browser.close();
  }
};
