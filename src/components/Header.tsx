"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, Phone } from "lucide-react";
import BtnArrow from "@/components/BtnArrow";
import { contact } from "@/data/site";

const links = [
  { href: "/#services", label: "Services" },
  { href: "/tarifs", label: "Tarifs" },
  { href: "/#faq", label: "FAQ" },
  { href: "/#infos", label: "Infos" },
];

const logo =
  "inline-flex min-h-11 items-center font-display text-[20px] font-bold text-black";
// Rond de 40px dans une zone cliquable de 44px.
const rondMobile = "flex size-10 items-center justify-center rounded-full bg-soft text-black";

export default function Header() {
  const pathname = usePathname();
  const reservation = pathname === "/reserver";

  return (
    <>
      <a
        href="#contenu"
        // focus-visible : Next.js donne le focus à ce lien après chaque navigation, il ne doit apparaître qu'au clavier
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:left-3 focus-visible:z-[60] focus-visible:rounded-full focus-visible:bg-black focus-visible:px-5 focus-visible:py-3 focus-visible:text-white"
      >
        Aller au contenu
      </a>

      {/* En-tête mobile (< 768px) : la navigation passe par la barre d'onglets. */}
      <header className="sticky top-0 z-50 border-b border-line bg-white/90 pt-[env(safe-area-inset-top)] backdrop-blur-lg md:hidden">
        {reservation ? (
          <div className="grid h-14 grid-cols-[44px_1fr_44px] items-center px-3">
            <Link
              href="/"
              aria-label="Retour à l'accueil"
              className="flex size-11 items-center justify-center"
            >
              <span className={rondMobile}>
                <ChevronLeft size={22} aria-hidden />
              </span>
            </Link>
            <p className="text-center font-display text-[16px] leading-6 font-bold text-black">
              Réservation
            </p>
          </div>
        ) : (
          <div className="flex h-14 items-center justify-between pr-3 pl-5">
            <Link href="/" className="flex min-h-11 items-center gap-2.5">
              <Image
                src="/icons/icon-192.png"
                alt=""
                width={28}
                height={28}
                priority
                className="size-7 rounded-lg"
              />
              <span className="font-display text-[16px] leading-6 font-bold text-black">
                Écully Pressing
              </span>
            </Link>
            <a
              href={contact.telHref}
              aria-label="Appeler le pressing"
              className="flex size-11 items-center justify-center"
            >
              <span className={rondMobile}>
                <Phone size={18} aria-hidden />
              </span>
            </a>
          </div>
        )}
      </header>

      {/* Header desktop (≥ 768px), inchangé. */}
      <header className="sticky top-0 z-50 hidden h-20 border-b border-line bg-white/85 backdrop-blur-md md:block">
        <div className="container-site grid h-full grid-cols-[1fr_auto_1fr] items-center">
          <Link href="/" className={`${logo} justify-self-start`}>
            Écully Pressing
          </Link>

          <nav aria-label="Navigation principale" className="flex">
            {links.map((link) => {
              const actif = link.href === pathname;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={actif ? "page" : undefined}
                  className={`inline-flex h-11 items-center px-4 text-[15px] font-medium ${
                    actif
                      ? "text-black underline decoration-1 underline-offset-[6px]"
                      : "text-muted hover:text-black"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 justify-self-end">
            <Link href="/reserver" className="btn btn-sm">
              Réserver
              <BtnArrow />
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
