import { Link, useLocation } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Layout({ children }) {
  const { logout } = useContext(AuthContext);
  const location = useLocation();

  const menu = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Invoices", path: "/invoices" },
    { name: "Clients", path: "/clients" },
  ];

  return (
    <div className="flex h-screen">
      <aside className="w-64 bg-black text-white flex flex-col p-8">
        <h1 className="text-xl font-black tracking-tighter mb-12 uppercase italic">Invoice.UI</h1>
        <nav className="flex-1 space-y-4">
          {menu.map(item => (
            <Link key={item.path} to={item.path}
              className={`block text-xs uppercase tracking-[0.2em] transition-opacity ${
                location.pathname === item.path ? "opacity-100 font-bold" : "opacity-50 hover:opacity-100"
              }`}>
              {item.name}
            </Link>
          ))}
        </nav>
        <button onClick={logout} className="text-[10px] uppercase tracking-widest border border-white/30 py-2 hover:bg-white hover:text-black">
          Sign Out
        </button>
      </aside>
      <main className="flex-1 overflow-y-auto p-12">{children}</main>
    </div>
  );
}