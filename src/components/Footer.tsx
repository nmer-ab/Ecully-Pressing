import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { contact } from "@/data/site";

const services = ["Chemise", "Costume", "Robe", "Manteau", "Couette"];
const liens = [
  { href: "/tarifs", label: "Tarifs" },
  { href: "/reserver", label: "Réserver" },
  { href: "/#faq", label: "FAQ" },
  { href: "/#infos", label: "Infos pratiques" },
];
const legal = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/cgv", label: "CGV" },
  { href: "/confidentialite", label: "Confidentialité" },
];

const titre = "text-[12px] leading-4 font-semibold tracking-[2px] text-black uppercase";
// 44px de haut pour rester confortable au doigt
const lien = "inline-flex min-h-11 min-w-11 items-center text-[14px] text-muted hover:text-black";
const rond =
  "flex size-10 items-center justify-center rounded-full border border-line bg-white text-black";

// `appel` : affiche le bouton flottant « Appeler » et laisse la place pour qu'il ne masque pas le bas du footer.
export default function Footer({ appel = false }: { appel?: boolean }) {
  return (
    <>
      <footer
        // Mobile : place pour la barre d'onglets ; desktop : place pour le bouton flottant.
        className={`border-t border-line bg-soft pt-16 ${
          appel ? "pb-[calc(80px+env(safe-area-inset-bottom))] md:pb-[100px]" : "pb-8"
        }`}
      >
        <div className="container-site">
          <div className="grid gap-10 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:gap-8">
            <div>
              <p className="font-display text-[20px] leading-7 font-bold text-black">
                Écully Pressing
              </p>
              <p className="mt-3 max-w-[340px] text-[14px] leading-[22px] text-muted">
                Écully Pressing · votre pressing à Écully. Aqua lavage, blanchisserie,
                couettes, daim et tapis.
              </p>
              <div className="mt-4 -ml-0.5 flex gap-1">
                <a
                  href={contact.telHref}
                  aria-label={`Appeler le ${contact.telephone}`}
                  className="flex size-11 items-center justify-center"
                >
                  <span className={rond}>
                    <Phone size={18} aria-hidden />
                  </span>
                </a>
                <a
                  href={contact.mapsHref}
                  target="_blank"
                  rel="noopener"
                  aria-label="Itinéraire (nouvel onglet)"
                  className="flex size-11 items-center justify-center"
                >
                  <span className={rond}>
                    <MapPin size={18} aria-hidden />
                  </span>
                </a>
              </div>
            </div>

            <nav aria-labelledby="footer-services">
              <h2 id="footer-services" className={titre}>
                Services
              </h2>
              <ul className="mt-2">
                {services.map((s) => (
                  <li key={s}>
                    <Link href="/tarifs" className={lien}>
                      {s}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-labelledby="footer-liens">
              <h2 id="footer-liens" className={titre}>
                Liens
              </h2>
              <ul className="mt-2">
                {liens.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={lien}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className={titre}>Atelier</h2>
              <address className="mt-3 text-[14px] leading-[22px] text-muted not-italic">
                {contact.adresse}
                <br />
                {contact.codePostal} {contact.ville}
              </address>
              <a
                href={contact.telHref}
                className="inline-flex min-h-11 items-center text-[14px] font-semibold text-black"
              >
                {contact.telephone}
              </a>
              <p className="text-[12px] leading-[18px] text-muted">
                {contact.horaires.map((ligne) => (
                  <span key={ligne} className="block">
                    {ligne}
                  </span>
                ))}
                <span className="block">{contact.ferme}</span>
              </p>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-1 border-t border-line pt-6 text-[13px] leading-5 text-muted md:flex-row md:items-center md:justify-between">
            <p>© 2026 Écully Pressing</p>
            <nav aria-label="Liens légaux" className="flex flex-wrap items-center">
              {legal.map((l, i) => (
                <span key={l.href} className="inline-flex items-center">
                  {i > 0 && (
                    <span aria-hidden className="px-1.5">
                      ·
                    </span>
                  )}
                  <Link href={l.href} className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-black">
                    {l.label}
                  </Link>
                </span>
              ))}
            </nav>
          </div>
        </div>
      </footer>

      {appel && (
        <a
          href={contact.telHref}
          className="bouton-appel fixed right-5 bottom-[calc(20px+env(safe-area-inset-bottom))] z-40 hidden h-12 md:inline-flex items-center gap-2 rounded-full bg-black px-5 text-[14px] font-semibold text-white"
        >
          <Phone size={16} aria-hidden />
          Appeler
          <span className="sr-only"> le {contact.telephone}</span>
        </a>
      )}
    </>
  );
}
