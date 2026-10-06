"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Compose" },
  { href: "/analytics", label: "Analytics" },
  { href: "/contacts", label: "Contacts" },
  { href: "/leads", label: "Leads" },
];

export function AppNav() {
  const path = usePathname();
  return (
    <nav className="nav">
      <span className="brand">CryptoByt Mailer</span>
      {LINKS.map((l) => {
        const active =
          l.href === "/"
            ? path === "/"
            : path === l.href || path.startsWith(l.href + "/");
        return (
          <Link
            key={l.href}
            href={l.href}
            className={active ? "active" : undefined}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
