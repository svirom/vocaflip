"use client";

import { Home, Layers, Search, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: Home,   label: "Деки",    href: "/decks"   },
  { icon: Layers, label: "Вивчення", href: "/study"  },
  { icon: Search, label: "Пошук",   href: "/public"  },
  { icon: User,   label: "Профіль", href: "/profile" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="flex md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-black/8 z-50"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {navItems.map(({ icon: Icon, label, href }) => {
        const active = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={label}
            href={href}
            className="flex-1 flex flex-col items-center gap-1 pt-2 pb-2.5"
          >
            {active && <span className="w-3.5 h-0.5 rounded-full bg-vf-green" />}
            <Icon
              size={18}
              strokeWidth={active ? 2.2 : 1.8}
              className={active ? "text-vf-green" : "text-vf-text3"}
            />
            <span className={cn(
              "text-[0.625rem] leading-none",
              active ? "text-vf-green font-semibold" : "text-vf-text3",
            )}>
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}