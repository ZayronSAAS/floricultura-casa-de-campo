"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, ShoppingBag, Package, Flower2 } from "lucide-react";

const nome = process.env.NEXT_PUBLIC_NOME_FLORICULTURA ?? "Floricultura";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/pedidos", label: "Pedidos", icon: ShoppingBag },
  { href: "/produtos", label: "Produtos", icon: Package },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex w-64 min-h-screen bg-[#2D6A4F] flex-col shadow-xl no-print flex-shrink-0">
      <div className="px-6 py-8 border-b border-[#245a42]">
        <div className="flex items-center gap-2 mb-1">
          <Flower2 className="text-[#F4A1B8]" size={22} />
          <span className="text-[#F4A1B8] text-xs font-semibold uppercase tracking-widest">
            Sistema de Pedidos
          </span>
        </div>
        <h1 className="text-white font-[family-name:var(--font-playfair)] text-lg leading-tight font-semibold">
          {nome}
        </h1>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150",
                active
                  ? "bg-white text-[#2D6A4F] shadow-sm"
                  : "text-green-100 hover:bg-[#245a42] hover:text-white"
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 py-4 border-t border-[#245a42]">
        <p className="text-green-200 text-xs">v1.0.0 — Floricultura PDV</p>
      </div>
    </aside>
  );
}
