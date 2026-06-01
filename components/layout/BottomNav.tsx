"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, ShoppingBag, Package } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/pedidos", label: "Pedidos", icon: ShoppingBag },
  { href: "/produtos", label: "Produtos", icon: Package },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#2D6A4F] border-t border-[#245a42] no-print">
      <div className="flex items-stretch h-16">
        {links.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex-1 flex flex-col items-center justify-center gap-0.5 transition-all",
                active ? "text-white" : "text-green-300"
              )}
            >
              <div
                className={cn(
                  "flex items-center justify-center w-10 h-7 rounded-xl transition-all",
                  active ? "bg-white/20" : ""
                )}
              >
                <Icon size={20} />
              </div>
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
      {/* safe area padding for devices with home indicator */}
      <div className="h-safe-bottom bg-[#2D6A4F]" />
    </nav>
  );
}
