import { scrapeProduct } from "./services/scraper";

scrapeProduct(process.argv[2])
  .then((r) => console.log(r))
  .catch((e) => console.error(e.message));
