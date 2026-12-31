"use client";
// Composant "client" : il a besoin de connaître l'URL actuelle pour surligner le lien actif.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { navItems } from "./nav-items";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SidebarLinks() {
  const pathname = usePathname();
  return (
    <nav className="nav-menu" aria-label="Navigation principale">
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="nav-item"
          aria-current={isActive(pathname, item.href) ? "page" : undefined}
        >
          <Icon name={item.icon} />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="mobile-nav" aria-label="Navigation mobile">
      {navItems.map((item) => (
        <Link key={item.href} href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined}>
          <Icon name={item.icon} />
          {item.short}
        </Link>
      ))}
    </nav>
  );
}
