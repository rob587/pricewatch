import { NavLink } from "react-router-dom";
import { TrendingDown } from "lucide-react";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? "text-white" : "text-slate-400 hover:text-white";

export default function Navbar() {
  return (
    <header className="border-b border-slate-800 bg-slate-900">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
        <NavLink
          to="/"
          className="flex items-center gap-2 font-bold text-emerald-400"
        >
          <TrendingDown size={22} />
          PriceWatch
        </NavLink>
        <nav className="flex gap-5">
          <NavLink to="/" end className={linkClass}>
            Prodotti
          </NavLink>
          <NavLink to="/alerts" className={linkClass}>
            Alert
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
