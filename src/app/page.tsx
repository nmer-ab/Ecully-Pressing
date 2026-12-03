import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, Phone, Plus } from "lucide-react";
import BtnArrow from "@/components/BtnArrow";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import HeroVideo from "@/components/HeroVideo";
import StoreMap from "@/components/StoreMap";
import { contact, faq, services, tarifs } from "@/data/site";

const euro = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

// Article de la grille `tarifs` dont le prix s'affiche en « Dès X € » sur chaque carte.
const articleDeLaCarte: Record<string, string> = {
  Chemise: "Chemise",
  Pantalon: "Pantalon",
  Costume: "Costume",
  Robe: "Robe simple",
  Manteau: "Manteau simple",
  Couette: "Couette synthétique 1 place",
};

function prixDe(carte: string) {
  const nom = articleDeLaCarte[carte];
  const article = tarifs.flatMap((c) => c.articles).find((a) => a.nom === nom);
  // Échoue à la build plutôt que d'afficher un prix faux si un libellé change dans site.ts.
  if (!article) throw new Error(`Article « ${nom} » introuvable dans tarifs (carte ${carte})`);
  return article.prix;
}

// Photo de chaque carte de service, par nom de carte.
const photos: Record<string, { src: string; alt: string }> = {
  Chemise: {
    src: "/photos/atelier.jpg",
    alt: "Vêtements nettoyés sous housse sur le convoyeur de l'atelier",
  },
  Pantalon: {
    src: "/photos/detachage.jpg",
    alt: "Poste de détachage et ses produits dans l'atelier",
  },
  Costume: { src: "/photos/costume.jpg", alt: "Veste de costume nettoyée sous housse" },
  Robe: {
    src: "/photos/aqua.jpg",
    alt: "Machine de lavage professionnelle pour l'aqua lavage",
  },
  Manteau: {
    src: "/photos/vetements-prets.jpg",
    alt: "Vêtements sous housse et couettes prêts à être retirés",
  },
  Couette: {
    src: "/photos/couettes.jpg",
    alt: "Couettes nettoyées et emballées sur les étagères",
  },
};

// Section « L'atelier en images » : la 1re photo est mise en avant.
const galerie = [
  { src: "/photos/entree.jpg", legende: "L'accueil", alt: "Entrée et comptoir du pressing" },
  { src: "/photos/comptoir.jpg", legende: "Le comptoir", alt: "Comptoir d'accueil en bois clair" },
  { src: "/photos/lavage.jpg", legende: "Le lavage", alt: "Machine à laver en cours de lavage" },
  {
    src: "/photos/etageres.jpg",
    legende: "Le linge plié",
    alt: "Linge plié sous plastique sur les étagères",
  },
  { src: "/photos/produits.jpg", legende: "Nos produits", alt: "Produits de lavage professionnels" },
];

const gestes = [
  { titre: "Réservez", texte: "Vos articles et un créneau, 24h/24." },
  { titre: "Déposez", texte: "Passez au pressing à l'heure choisie, sans attente." },
  { titre: "Récupérez", texte: "Prévenu par SMS ou e-mail dès que c'est prêt." },
];

// Section « Nous trouver » : icône dans un rond de 40px.
const iconeInfo = "flex size-10 shrink-0 items-center justify-center rounded-full bg-soft text-gray";

export default function Home() {
  return (
    <>
      <Header />

      <main id="contenu" className="max-md:pb-[calc(80px+env(safe-area-inset-bottom))]">
        <section
          aria-labelledby="hero-titre"
          className="relative flex min-h-[min(calc(100svh-80px),760px)] items-center justify-center overflow-hidden bg-ink md:min-h-[620px] xl:min-h-[680px]"
        >
          <HeroVideo />
          <div className="relative z-10 mx-auto flex w-full max-w-[760px] flex-col items-center gap-5 px-5 py-14 text-center md:gap-6">
            <p className="inline-flex items-center gap-2 rounded-full bg-black/45 px-3.5 py-2 text-[13px] leading-4 font-medium text-white">
              <span aria-hidden className="size-2 rounded-full bg-[#22C55E]" />
              Ouvert du mardi au samedi
            </p>
            <h1
              id="hero-titre"
              className="font-display text-[34px] leading-[38px] font-bold tracking-[-1px] text-white md:text-[48px] md:leading-[52px] xl:text-[60px] xl:leading-[64px] xl:tracking-[-2px]"
            >
              Votre pressing à Écully, réservé en 2 minutes
            </h1>
            <p className="max-w-[560px] text-[16px] leading-6 text-white/88 md:text-[18px] md:leading-7">
              Nettoyage, aqua lavage, blanchisserie et couettes. Réservez votre créneau
              24h/24 et payez en ligne.
            </p>
            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:gap-3">
              <Link href="/reserver" className="btn w-full bg-white text-black sm:w-auto">
                Réserver un créneau
                <BtnArrow />
              </Link>
              <Link
                href="/tarifs"
                className="inline-flex h-14 w-full items-center justify-center rounded-full border border-white/50 px-6 text-[15px] font-medium text-white transition-[background-color,transform] duration-[120ms] hover:bg-white/10 max-md:active:scale-[0.97] sm:w-auto"
              >
                Voir les tarifs
              </Link>
            </div>
          </div>
        </section>

        <div className="border-b border-line bg-white">
          <div className="container-site flex flex-col gap-2.5 py-4 md:h-[72px] md:flex-row md:items-center md:justify-between md:py-0">
            <Link
              href="/#infos"
              className="inline-flex min-h-11 items-center self-start font-display text-[17px] font-semibold text-black md:self-auto md:text-[20px]"
            >
              Votre pressing à Écully&nbsp;<span aria-hidden>→</span>
            </Link>
            <div className="flex flex-col md:flex-row md:gap-6">
              <a
                href={contact.mapsHref}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center gap-2 self-start text-[15px] text-muted hover:text-black"
              >
                <MapPin size={16} aria-hidden />
                {contact.adresse}
                <span className="sr-only"> (itinéraire, nouvel onglet)</span>
              </a>
              <a
                href={contact.telHref}
                className="inline-flex min-h-11 items-center gap-2 self-start text-[15px] text-muted hover:text-black"
              >
                <Phone size={16} aria-hidden />
                {contact.telephone}
              </a>
            </div>
          </div>
        </div>

        <section id="services" aria-labelledby="services-titre" className="section bg-soft">
          <div className="container-site">
            <p className="badge">Nos savoir-faire</p>
            <h2 id="services-titre" className="h2 mt-5">
              Six savoir-faire, une même exigence.
            </h2>
            <ul
              id="tarifs"
              className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3"
            >
              {services.map((service) => (
                <li key={service.name} className="flex">
                  <Link href="/tarifs" className="card flex w-full flex-col">
                    <div className="relative aspect-[4/3] bg-line">
                      <Image
                        src={photos[service.name].src}
                        alt={photos[service.name].alt}
                        fill
                        sizes="(min-width: 1024px) 352px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col px-6 pt-5 pb-6">
                      <h3 className="h3">{service.name}</h3>
                      <p className="mt-2 mb-5 text-[14px] leading-[21px] text-muted">
                        {service.description}
                      </p>
                      <div className="mt-auto flex items-center justify-between gap-3">
                        <span className="text-[15px] leading-6 font-semibold text-black">
                          Dès {euro.format(prixDe(service.name))}
                        </span>
                        <span className="text-[14px] leading-5 text-gray">
                          En savoir plus <span aria-hidden>↗</span>
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex justify-center">
              <Link href="/tarifs" className="btn-secondary">
                Voir tous les tarifs
                <ArrowUpRight size={16} className="text-gray" aria-hidden />
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="gestes-titre" className="section bg-white">
          <div className="container-site">
            <p className="badge">Comment ça marche</p>
            <h2 id="gestes-titre" className="h2 mt-5">
              Trois gestes, zéro attente.
            </h2>
            <ol className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-3 lg:gap-8">
              {gestes.map((geste, i) => (
                <li key={geste.titre}>
                  <span
                    aria-hidden
                    className="block font-display text-[48px] leading-[48px] font-semibold text-lavande"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="h3 mt-4">{geste.titre}</h3>
                  <p className="body-text mt-2">{geste.texte}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="atelier-titre" className="section bg-soft">
          <div className="container-site">
            <p className="badge">L&apos;atelier</p>
            <h2 id="atelier-titre" className="h2 mt-5">
              L&apos;atelier en images.
            </h2>
            {/* Mobile : 2 colonnes, 1re photo pleine largeur. Desktop : 4 colonnes × 2 rangées,
                1re photo sur 2 × 2 cases, les 4 autres remplissent les 4 cases restantes. */}
            <ul className="mt-10 grid grid-cols-2 gap-2 lg:mt-14 lg:grid-cols-4 lg:grid-rows-[280px_280px] lg:gap-4">
              {galerie.map((photo, i) => (
                <li key={photo.src} className={i === 0 ? "col-span-2 lg:row-span-2" : ""}>
                  <figure className="flex h-full flex-col gap-2">
                    <div
                      className={`relative overflow-hidden rounded-2xl bg-line ${
                        i === 0 ? "aspect-[16/10]" : "aspect-square"
                      } lg:aspect-auto lg:min-h-0 lg:flex-1`}
                    >
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        loading="lazy"
                        sizes={
                          i === 0
                            ? "(min-width: 1024px) 520px, calc(100vw - 40px)"
                            : "(min-width: 1024px) 252px, calc(50vw - 24px)"
                        }
                        className="object-cover"
                      />
                    </div>
                    <figcaption className="text-[14px] leading-5 font-medium text-black">
                      {photo.legende}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* « Nous trouver » : panneau d'infos à gauche, carte à droite (la carte passe en premier sur mobile). */}
        <section id="infos" aria-labelledby="infos-titre" className="section bg-white">
          <div className="container-site">
            <div className="grid gap-2 rounded-[28px] bg-soft p-2 lg:grid-cols-[420px_1fr]">
              <div className="flex flex-col gap-5 rounded-[22px] bg-white p-6 lg:p-7">
                <p className="badge self-start">Nous trouver</p>
                <h2
                  id="infos-titre"
                  className="font-display text-[26px] leading-[30px] font-bold tracking-[-0.8px] text-black lg:text-[32px] lg:leading-9 lg:tracking-[-1px]"
                >
                  Votre pressing,
                  <span className="block text-gray">au cœur d&apos;Écully.</span>
                </h2>
                <ul className="flex flex-col gap-3.5 text-[15px] leading-[22px] text-ink">
                  <li className="flex gap-3">
                    <span aria-hidden className={iconeInfo}>
                      <MapPin size={18} />
                    </span>
                    <address className="self-center not-italic">
                      {contact.adresse}
                      <br />
                      {contact.codePostal} {contact.ville}
                    </address>
                  </li>
                  <li className="flex gap-3">
                    <span aria-hidden className={iconeInfo}>
                      <Clock size={18} />
                    </span>
                    <p className="self-center">
                      <span className="sr-only">Horaires : </span>
                      {contact.horaires.map((ligne) => (
                        <span key={ligne} className="block">
                          {ligne}
                        </span>
                      ))}
                      <span className="block text-[13px] leading-5 text-muted">{contact.ferme}</span>
                    </p>
                  </li>
                  <li className="flex items-center gap-3">
                    <span aria-hidden className={iconeInfo}>
                      <Phone size={18} />
                    </span>
                    <a href={contact.telHref} className="inline-flex min-h-11 items-center">
                      {contact.telephone}
                    </a>
                  </li>
                </ul>
                <div className="mt-auto flex gap-3 max-[359px]:flex-col">
                  <a
                    href={contact.mapsHref}
                    target="_blank"
                    rel="noopener"
                    className="btn h-[52px] flex-auto"
                  >
                    Itinéraire
                    <span className="sr-only"> (Google Maps, nouvel onglet)</span>
                    <BtnArrow />
                  </a>
                  <a href={contact.telHref} className="btn-secondary h-[52px] flex-auto">
                    Appeler
                  </a>
                </div>
              </div>
              <div className="-order-1 lg:order-none">
                <StoreMap />
              </div>
            </div>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-titre" className="section bg-soft">
          <div className="container-site grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <div>
              <p className="badge">Questions fréquentes</p>
              <h2 id="faq-titre" className="h2 mt-5">
                FAQ
              </h2>
            </div>
            <div className="divide-y divide-line border-y border-line">
              {faq.map((item) => (
                <details key={item.question} className="group">
                  <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-[18px] leading-[26px] font-semibold text-black [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <Plus
                      size={24}
                      aria-hidden
                      className="shrink-0 text-gray transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                    />
                  </summary>
                  <p className="body-text pr-10 pb-6">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="final-titre" className="section bg-white text-center">
          <div className="container-site flex flex-col items-center">
            <p className="badge">Réservation 24h/24</p>
            <h2 id="final-titre" className="h2 mt-5">
              Prêt à essayer
              <span className="block text-gray">Écully Pressing&nbsp;?</span>
            </h2>
            <Link href="/reserver" className="btn mt-10">
              Réserver maintenant
              <BtnArrow />
            </Link>
          </div>
        </section>
      </main>

      <Footer appel />
    </>
  );
}
