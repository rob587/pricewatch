import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import type { PricePoint } from "../types";
import { formatPrice, formatShortDate, formatDate } from "../utils/format";

export default function PriceChart({ data }: { data: PricePoint[] }) {
  const chartData = data.map((p) => ({
    date: p.checked_at,
    price: Number(p.price),
  }));

  if (chartData.length === 0) {
    return <p className="text-slate-400">Nessun dato storico.</p>;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <LineChart
          data={chartData}
          margin={{ top: 10, right: 16, bottom: 0, left: 0 }}
        >
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tickFormatter={formatShortDate}
            stroke="#64748b"
            fontSize={12}
          />
          <YAxis
            domain={["auto", "auto"]}
            tickFormatter={(v) => `${v}€`}
            stroke="#64748b"
            fontSize={12}
            width={55}
          />
          <Tooltip
            contentStyle={{
              background: "#0f172a",
              border: "1px solid #1e293b",
              borderRadius: 8,
            }}
            labelFormatter={(label) => formatDate(String(label))}
            formatter={(value) => [formatPrice(Number(value)), "Prezzo"]}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#34d399"
            strokeWidth={2}
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
