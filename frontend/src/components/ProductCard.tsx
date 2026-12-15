import { Link } from "react-router-dom";
import type { Product } from "../types";
import { formatPrice, formatDate } from "../utils/format";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to={`/products/${product.id}`}
      className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900 transition hover:-translate-y-1 hover:border-emerald-400"
    >
      <div className="flex h-44 items-center justify-center bg-white">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <span className="text-slate-400">Nessuna immagine</span>
        )}
      </div>
      <div className="p-3.5">
        <h3
          className="mb-1.5 truncate text-sm font-medium"
          title={product.name}
        >
          {product.name}
        </h3>
        <p className="text-xl font-bold text-emerald-400">
          {formatPrice(product.current_price)}
        </p>
        <p className="text-xs text-slate-400">
          Controllato: {formatDate(product.last_checked_at)}
        </p>
      </div>
    </Link>
  );
}
