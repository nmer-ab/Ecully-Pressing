"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarPlus, House, MapPin, Phone, Tag, type LucideIcon } from "lucide-react";
import { contact } from "@/data/site";

type Onglet = { href: string; label: string; Icone: LucideIcon; page?: string; centre?: boolean };

const onglets: Onglet[] = [
  { href: "/", label: "Accueil", Icone: House, page: "/" },
  { href: "/tarifs", label: "Tarifs", Icone: Tag, page: "/tarifs" },
  { href: "/reserver", label: "Réserver", Icone: CalendarPlus, centre: true },
  { href: "/#infos", label: "Infos", Icone: MapPin },
  { href: contact.telHref, label: "Appeler", Icone: Phone },
];

const onglet =
  "flex h-full flex-col items-center justify-center gap-[3px] text-[11px] leading-[13px] transition-transform duration-[120ms] active:scale-[0.94]";

// Barre d'onglets façon app, sous 768px seulement ; masquée sur /reserver (qui a sa propre barre).
export default function MobileTabBar() {
  const pathname = usePathname();
  if (pathname === "/reserver") return null;

  return (
    <nav
      aria-label="Navigation principale"
      className="barre-onglets fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white/94 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden"
    >
      <ul className="grid h-16 grid-cols-5">
        {onglets.map(({ href, label, Icone, page, centre }) => {
          const actif = page === pathname;
          const contenu = centre ? (
            <>
              <span className="-mt-[22px] flex size-[52px] items-center justify-center rounded-full border-4 border-white bg-black text-white">
                <Icone size={22} aria-hidden />
              </span>
              <span className="font-semibold text-black">{label}</span>
            </>
          ) : (
            <>
              <Icone size={22} aria-hidden />
              <span className={actif ? "font-semibold" : "font-medium"}>{label}</span>
            </>
          );
          const classes = `${onglet} ${actif || centre ? "text-black" : "text-gray"}`;
          return (
            <li key={label}>
              {href.startsWith("tel:") ? (
                <a href={href} className={classes}>
                  {contenu}
                </a>
              ) : (
                <Link href={href} aria-current={actif ? "page" : undefined} className={classes}>
                  {contenu}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
