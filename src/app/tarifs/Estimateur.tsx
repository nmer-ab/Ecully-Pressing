"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Minus, Plus, Search, X } from "lucide-react";
import BtnArrow from "@/components/BtnArrow";
import { conditions, contact, tarifs } from "@/data/site";
import { filtrerTarifs } from "@/lib/recherche";
import { aplatir, countOf, totalOf } from "@/lib/reservation";

// Même clé et mêmes clés d'articles (`${categorie.id}:${article.nom}`) que /reserver.
const STORAGE_KEY = "reservation";
const LIGNES = aplatir(tarifs);
const PAR_CLE = new Map(LIGNES.map((l) => [l.cle, l]));
const MAX = 50;

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const pluriel = (n: number) => `${n} article${n > 1 ? "s" : ""}`;

function lirePanier(): Record<string, number> {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
    const articles: Record<string, unknown> = saved?.articles ?? {};
    return Object.fromEntries(
      Object.entries(articles).filter(
        (e): e is [string, number] =>
          PAR_CLE.has(e[0]) && Number.isInteger(e[1]) && (e[1] as number) >= 1 && (e[1] as number) <= MAX,
      ),
    );
  } catch {
    return {};
  }
}

// Écrit le panier dans la réservation partagée ; /reserver la complète et reprend à l'étape 1.
function ecrirePanier(articles: Record<string, number>) {
  let saved: Record<string, unknown> = {};
  try {
    const lu = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
    if (lu && typeof lu === "object" && !Array.isArray(lu)) saved = lu;
  } catch {
    // réservation illisible : on repart du seul panier
  }
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...saved, articles, etape: 1 }));
}

const mouvementReduit = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Estimateur() {
  const [articles, setArticles] = useState<Record<string, number>>({});
  const [requete, setRequete] = useState("");
  const [actif, setActif] = useState(tarifs[0].id);
  const barre = useRef<HTMLElement>(null);
  const pilules = useRef<HTMLDivElement>(null);
  const champ = useRef<HTMLInputElement>(null);

  useEffect(() => setArticles(lirePanier()), []);

  const resultats = useMemo(() => filtrerTarifs(tarifs, requete), [requete]);
  const recherche = requete.trim() !== "";
  const nb = countOf(articles, LIGNES);
  const total = totalOf(articles, LIGNES);

  function changer(cle: string, quantite: number) {
    const suivant = { ...articles };
    if (quantite <= 0) delete suivant[cle];
    else suivant[cle] = Math.min(MAX, quantite);
    setArticles(suivant);
    ecrirePanier(suivant);
  }

  function retirer(cle: string, quantite: number) {
    changer(cle, quantite - 1);
    // Le bouton − disparaît à 0 : le focus passe sur « Ajouter ».
    if (quantite === 1) {
      requestAnimationFrame(() =>
        document.querySelector<HTMLButtonElement>(`[data-ajouter="${CSS.escape(cle)}"]`)?.focus(),
      );
    }
  }

  function toutEffacer() {
    setArticles({});
    ecrirePanier({});
  }

  function allerA(id: string) {
    setActif(id);
    document.getElementById(id)?.scrollIntoView({
      behavior: mouvementReduit() ? "auto" : "smooth",
      block: "start",
    });
  }

  // Pilule active = première catégorie visible juste sous l'en-tête et la barre des catégories.
  useEffect(() => {
    const b = barre.current;
    if (recherche || !b) return;
    const haut = Math.round(parseFloat(getComputedStyle(b).top) + b.offsetHeight);
    const visibles = new Set<string>();
    const observateur = new IntersectionObserver(
      (entrees) => {
        for (const e of entrees) {
          if (e.isIntersecting) visibles.add(e.target.id);
          else visibles.delete(e.target.id);
        }
        const premiere = tarifs.find((c) => visibles.has(c.id));
        if (premiere) setActif(premiere.id);
      },
      { rootMargin: `-${haut}px 0px -55% 0px` },
    );
    for (const c of tarifs) {
      const section = document.getElementById(c.id);
      if (section) observateur.observe(section);
    }
    return () => observateur.disconnect();
  }, [recherche]);

  // La pilule active reste visible dans la barre qui défile horizontalement.
  useEffect(() => {
    const liste = pilules.current;
    const pilule = liste?.querySelector<HTMLElement>(`[data-id="${actif}"]`);
    if (!liste || !pilule) return;
    liste.scrollTo({
      left: pilule.offsetLeft - liste.offsetLeft - 20,
      behavior: mouvementReduit() ? "auto" : "smooth",
    });
  }, [actif]);

  const barreVisible = nb > 0;

  return (
    <>
      {/* Annonce du total au lecteur d'écran à chaque changement. */}
      <p aria-live="polite" className="sr-only">
        {nb > 0 ? `Estimation : ${pluriel(nb)}, total ${euro.format(total)}` : ""}
      </p>

      <section aria-labelledby="tarifs-titre" className="bg-white">
        <div className="container-site py-6 lg:py-14">
          <h1
            id="tarifs-titre"
            className="font-display text-[30px] leading-9 font-bold tracking-[-1px] text-black lg:text-[48px] lg:leading-[52px]"
          >
            Nos tarifs
          </h1>
          <p className="mt-1 text-[14px] leading-5 text-muted">
            {LIGNES.length} articles · prix TTC
          </p>
          <div className="relative mt-5 lg:max-w-[480px]">
            <label htmlFor="recherche" className="sr-only">
              Rechercher un article
            </label>
            <Search
              size={18}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-gray"
            />
            <input
              ref={champ}
              id="recherche"
              type="search"
              value={requete}
              onChange={(e) => setRequete(e.target.value)}
              placeholder="Rechercher un article"
              autoComplete="off"
              enterKeyHint="search"
              className="h-12 w-full rounded-full border border-line bg-soft pr-12 pl-11 text-[16px] text-ink placeholder:text-gray focus:border-black focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
            />
            {requete && (
              <button
                type="button"
                aria-label="Effacer la recherche"
                onClick={() => {
                  setRequete("");
                  champ.current?.focus();
                }}
                className="absolute top-1/2 right-0.5 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-gray hover:text-black"
              >
                <X size={18} aria-hidden />
              </button>
            )}
          </div>
        </div>
      </section>

      {!recherche && (
        <nav
          ref={barre}
          aria-label="Catégories de tarifs"
          className="sticky top-[calc(56px+env(safe-area-inset-top))] z-30 border-b border-line bg-white md:top-20"
        >
          <div
            ref={pilules}
            className="container-site flex gap-2 overflow-x-auto py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {tarifs.map((c) => {
              const estActif = c.id === actif;
              return (
                <a
                  key={c.id}
                  data-id={c.id}
                  href={`#${c.id}`}
                  aria-current={estActif ? "location" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    allerA(c.id);
                  }}
                  // zone tactile de 44px autour de la pilule de 40px
                  className={`relative inline-flex h-10 shrink-0 items-center rounded-full px-3.5 text-[14px] whitespace-nowrap after:absolute after:inset-x-0 after:-inset-y-0.5 ${
                    estActif ? "bg-black font-semibold text-white" : "border border-line bg-white text-black"
                  }`}
                >
                  {c.titre} · {c.articles.length}
                </a>
              );
            })}
          </div>
        </nav>
      )}

      <div className="container-site pt-6 pb-10 lg:grid lg:grid-cols-[1fr_360px] lg:gap-8 lg:pt-10 lg:pb-14">
        <div>
          {resultats.length === 0 ? (
            <div className="rounded-2xl border border-line bg-white p-6 text-center">
              <p className="text-[15px] leading-6 text-ink">
                Aucun article ne correspond à « {requete.trim()} ».
              </p>
              <a
                href={contact.telHref}
                className="mt-1 inline-flex min-h-11 items-center text-[15px] font-semibold text-black underline underline-offset-4"
              >
                Appeler le pressing
              </a>
            </div>
          ) : (
            resultats.map((c) => (
              <section
                key={c.id}
                id={recherche ? undefined : c.id}
                aria-labelledby={`categorie-${c.id}`}
                // l'ancre s'arrête sous l'en-tête et la barre des catégories
                className="mt-8 scroll-mt-[57px] first:mt-0 md:scroll-mt-[73px]"
              >
                <h2
                  id={`categorie-${c.id}`}
                  className="text-[12px] leading-4 font-semibold tracking-[1.5px] text-muted uppercase"
                >
                  {c.titre}
                </h2>
                <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white px-4">
                  {c.articles.map((a) => {
                    const cle = `${c.id}:${a.nom}`;
                    const q = articles[cle] ?? 0;
                    return (
                      <li key={cle} className="flex min-h-16 items-center justify-between gap-3 py-2">
                        <div className="min-w-0">
                          <p className="text-[15px] leading-5 font-medium text-ink">{a.nom}</p>
                          <p className="mt-0.5 text-[14px] leading-5 text-muted">
                            {euro.format(a.prix)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center">
                          {q > 0 && (
                            <>
                              <button
                                type="button"
                                aria-label={`Retirer ${a.nom}`}
                                onClick={() => retirer(cle, q)}
                                className="flex size-11 items-center justify-center"
                              >
                                <span className="flex size-10 items-center justify-center rounded-full bg-soft text-black">
                                  <Minus size={18} aria-hidden />
                                </span>
                              </button>
                              <span
                                aria-live="polite"
                                className="w-6 text-center text-[15px] leading-5 font-semibold text-black"
                              >
                                <span className="sr-only">Quantité : </span>
                                {q}
                              </span>
                            </>
                          )}
                          {/* Toujours le même bouton : le focus reste dessus quand la quantité passe de 0 à 1. */}
                          <button
                            type="button"
                            data-ajouter={cle}
                            aria-label={`Ajouter ${a.nom}`}
                            disabled={q >= MAX}
                            onClick={() => changer(cle, q + 1)}
                            className="flex size-11 items-center justify-center disabled:opacity-40"
                          >
                            <span
                              className={`flex size-10 items-center justify-center rounded-full ${
                                q > 0 ? "bg-black text-white" : "border border-line bg-white text-black"
                              }`}
                            >
                              <Plus size={18} aria-hidden />
                            </span>
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}

          <aside
            aria-labelledby="conditions-titre"
            className="mt-8 rounded-2xl border border-line p-5 text-[14px] leading-[22px] text-muted"
          >
            <h2 id="conditions-titre" className="text-[14px] leading-[22px] font-semibold text-black">
              Bon à savoir
            </h2>
            <ul className="mt-1 flex flex-col gap-2">
              {conditions.map((phrase) => (
                <li key={phrase}>{phrase}</li>
              ))}
            </ul>
          </aside>
        </div>

        {/* Desktop : estimation dans une carte collante. */}
        <aside
          aria-labelledby="estimation-titre"
          className="hidden self-start rounded-2xl border border-line bg-white p-6 lg:sticky lg:top-[160px] lg:block"
        >
          <h2 id="estimation-titre" className="font-display text-[20px] leading-7 font-bold text-black">
            Votre estimation
          </h2>
          {nb === 0 ? (
            <p className="mt-2 text-[14px] leading-[21px] text-muted">
              Ajoutez des articles pour estimer votre total.
            </p>
          ) : (
            <>
              <ul className="mt-4 flex flex-col">
                {LIGNES.filter((l) => articles[l.cle]).map((l) => (
                  <li key={l.cle} className="flex min-h-8 items-center gap-2 text-[14px] leading-5">
                    <span className="min-w-0 flex-1 text-ink">
                      {articles[l.cle]} × {l.nom}
                    </span>
                    <span className="shrink-0 font-semibold text-black">
                      {euro.format(articles[l.cle] * l.prix)}
                    </span>
                    <button
                      type="button"
                      aria-label={`Supprimer ${l.nom}`}
                      onClick={() => changer(l.cle, 0)}
                      className="flex size-8 shrink-0 items-center justify-center rounded-full text-gray hover:bg-soft hover:text-black"
                    >
                      <X size={16} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-4 font-display text-[22px] leading-7 font-bold text-black">
                <span>Total</span>
                <span>{euro.format(total)}</span>
              </div>
              <Link href="/reserver" className="btn mt-5 w-full">
                Réserver avec ces articles
                <BtnArrow />
              </Link>
              <button
                type="button"
                onClick={toutEffacer}
                className="mt-2 inline-flex min-h-11 w-full items-center justify-center text-[14px] text-gray underline underline-offset-4 hover:text-black"
              >
                Tout effacer
              </button>
            </>
          )}
        </aside>
      </div>

      {/* Mobile et tablette : barre flottante au-dessus de la barre d'onglets (< 768px) ou en bas (768–1023px). */}
      <div
        data-estimation={barreVisible ? "visible" : undefined}
        inert={!barreVisible}
        className={`fixed inset-x-3 bottom-[calc(72px+env(safe-area-inset-bottom))] z-40 transition-[opacity,translate] duration-200 motion-reduce:transition-none md:bottom-4 lg:hidden ${
          barreVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <div className="flex h-15 items-center justify-between gap-3 rounded-full bg-black pr-2 pl-5">
          <div className="min-w-0">
            <p className="text-[12px] leading-4 text-white/70">{pluriel(nb)}</p>
            <p className="text-[17px] leading-6 font-semibold text-white">{euro.format(total)}</p>
          </div>
          <Link
            href="/reserver"
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-lavande px-4 text-[15px] font-semibold text-black transition-transform duration-[120ms] active:scale-[0.97]"
          >
            Réserver
            <ArrowUpRight size={18} aria-hidden />
          </Link>
        </div>
      </div>
    </>
  );
}
