"use client";

import { Home, Layers, Search, BarChart2, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: Home,      label: "Мої деки",      href: "/decks"    },
  { icon: Layers,    label: "Вивчення",       href: "/study"    },
  { icon: Search,    label: "Публічні деки",  href: "/public"   },
  { icon: BarChart2, label: "Статистика",     href: "/stats"    },
  { icon: Settings,  label: "Налаштування",   href: "/settings" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-black/8 bg-white h-screen sticky top-0">
      <div className="flex items-center gap-2 px-3.5 py-3.5 border-b border-black/8">
        <div className="w-2 h-2 rounded-full bg-vf-green" />
        <span className="text-lg font-bold tracking-tight">Vocaflip</span>
      </div>

      <nav className="flex flex-col mt-2 flex-1">
        {navItems.map(({ icon: Icon, label, href }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={label}
              href={href}
              className={cn(
                "flex items-center gap-2.5 px-3.5 py-2 text-base font-medium transition-colors",
                active
                  ? "bg-vf-green-light text-vf-green-dark font-semibold border-r-2 border-vf-green"
                  : "text-vf-text2 hover:bg-vf-bg"
              )}
            >
              <Icon
                size={14}
                strokeWidth={active ? 2.2 : 1.8}
                className={active ? "text-vf-green" : "text-vf-text3"}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-3.5 py-3 border-t border-black/8">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-vf-green-light flex items-center justify-center text-[9px] font-bold text-vf-green-dark shrink-0">
            FZ
          </div>
          <div>
            <p className="text-base font-semibold leading-none mb-0.5">Fritz</p>
            <p className="text-xs text-vf-text3 leading-none">Free plan</p>
          </div>
        </div>
      </div>
    </aside>
  );
}