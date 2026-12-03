"use client";

import Link from "next/link";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { ArrowLeft, Check, Minus, Plus } from "lucide-react";
import BtnArrow from "@/components/BtnArrow";
import CategoryPills from "@/components/CategoryPills";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { contact, tarifs } from "@/data/site";
import {
  aplatir,
  countOf,
  dayKey,
  heureParis,
  isClosed,
  isEmail,
  isMobileFr,
  nextDays,
  parseDayKey,
  slotsFor,
  totalOf,
} from "@/lib/reservation";

type Etape = 1 | 2 | 3 | 4 | "confirme";
type Reservation = {
  articles: Record<string, number>;
  date: string | null;
  heure: string | null;
  nom: string;
  telephone: string;
  email: string;
  notifSms: boolean;
  notifEmail: boolean;
  etape: Etape;
};
type Champ = "nom" | "telephone" | "email";
// Réponse du serveur après enregistrement (non sauvegardée dans sessionStorage).
type Confirmation = { numero: string; total: number };
type EtatCreneaux = {
  date: string;
  statut: "chargement" | "ok" | "erreur" | "indisponible";
  complets: string[];
  message?: string;
};
type Erreurs = Partial<Record<Champ, string>>;

const STORAGE_KEY = "reservation";
const VIDE: Reservation = {
  articles: {},
  date: null,
  heure: null,
  nom: "",
  telephone: "",
  email: "",
  notifSms: true,
  notifEmail: true,
  etape: 1,
};
const ETAPES: Etape[] = [1, 2, 3, 4, "confirme"];
const TITRES = {
  1: "Vos articles",
  2: "Votre créneau de dépôt",
  3: "Vos coordonnées",
  4: "Récapitulatif",
};

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const jourCourt = new Intl.DateTimeFormat("fr-FR", { weekday: "short" });
const jourLong = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const h1Etape =
  "font-display text-[28px] leading-[32px] font-bold tracking-[-1px] text-black outline-none lg:text-[40px] lg:leading-[44px]";
const lienModifier =
  "-my-3 inline-flex min-h-11 items-center text-[15px] font-semibold underline underline-offset-4";

// Une ligne par article de la grille, clé `${categorie.id}:${article.nom}`.
const LIGNES = aplatir(tarifs);
const CLES = new Set(LIGNES.map((l) => l.cle));

function lire(): Reservation {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
    // Réservation enregistrée avec d'anciennes clés d'articles : on repart de zéro.
    if (saved && Object.keys(saved.articles ?? {}).some((cle) => !CLES.has(cle))) {
      sessionStorage.removeItem(STORAGE_KEY);
      return VIDE;
    }
    // L'écran de confirmation n'est jamais restauré : la réservation est déjà enregistrée.
    if (saved && ETAPES.includes(saved.etape) && saved.etape !== "confirme") {
      return { ...VIDE, ...saved };
    }
  } catch {
    // contenu illisible : on repart d'une réservation vide
  }
  return VIDE;
}

const quand = (r: Reservation) =>
  r.date && r.heure
    ? `${jourLong.format(parseDayKey(r.date))} à ${r.heure.replace(":", "h")}`
    : "";

export default function ReserverPage() {
  // Étape 1 au panier vide dès le rendu serveur : jamais d'écran blanc.
  const [r, setR] = useState<Reservation>(VIDE);
  // sessionStorage lu ? (avant, on n'écrit rien et on ne fait pas défiler)
  const [restauree, setRestauree] = useState(false);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const titre = useRef<HTMLHeadingElement>(null);
  const etapeAffichee = useRef<Etape | null>(null);

  // Avant le premier affichage côté client : pas de flash de l'étape 1 si une réservation est en cours.
  useLayoutEffect(() => {
    setR(lire());
    setRestauree(true);
  }, []);

  useEffect(() => {
    if (!restauree) return;
    // Une fois confirmée, la réservation quitte sessionStorage (le numéro reste affiché).
    if (r.etape === "confirme") sessionStorage.removeItem(STORAGE_KEY);
    else sessionStorage.setItem(STORAGE_KEY, JSON.stringify(r));
  }, [r, restauree]);

  // Changement d'étape par l'utilisateur : haut de page et focus sur le titre (pas à la restauration).
  useEffect(() => {
    if (!restauree) return;
    if (etapeAffichee.current !== null && etapeAffichee.current !== r.etape) {
      window.scrollTo(0, 0);
      titre.current?.focus({ preventScroll: true });
    }
    etapeAffichee.current = r.etape;
  }, [r.etape, restauree]);

  const maj = (patch: Partial<Reservation>) => setR((prev) => ({ ...prev, ...patch }));

  return (
    <>
      <Header />
      <main id="contenu" className="flex min-h-[calc(100svh-72px)] flex-col">
        <Parcours
            r={r}
            maj={maj}
            erreurs={erreurs}
            setErreurs={setErreurs}
            titre={titre}
            confirmation={confirmation}
            onConfirme={setConfirmation}
            nouvelle={() => {
              sessionStorage.removeItem(STORAGE_KEY);
              setErreurs({});
              setConfirmation(null);
              setR(VIDE);
            }}
          />
      </main>
      <Footer />
    </>
  );
}

function Parcours({
  r,
  maj,
  erreurs,
  setErreurs,
  titre,
  confirmation,
  onConfirme,
  nouvelle,
}: {
  r: Reservation;
  maj: (patch: Partial<Reservation>) => void;
  erreurs: Erreurs;
  setErreurs: (e: Erreurs) => void;
  titre: React.RefObject<HTMLHeadingElement | null>;
  confirmation: Confirmation | null;
  onConfirme: (c: Confirmation) => void;
  nouvelle: () => void;
}) {
  const nb = countOf(r.articles, LIGNES);
  const total = totalOf(r.articles, LIGNES);

  // Étape 2 : jour affiché = jour choisi s'il est encore dans les 14 jours, sinon le premier jour ouvert.
  // Heure de Paris, comme le serveur, quel que soit le fuseau du navigateur.
  const maintenant = heureParis();
  const jours = nextDays(maintenant);
  const jourChoisi =
    r.date && jours.some((d) => dayKey(d) === r.date)
      ? r.date
      : dayKey(jours.find((d) => !isClosed(d))!);
  const creneaux = slotsFor(parseDayKey(jourChoisi), maintenant);

  // Disponibilité réelle du jour affiché (rechargée à chaque jour choisi et à chaque retour à l'étape 2).
  const [etatCreneaux, setEtatCreneaux] = useState<EtatCreneaux | null>(null);
  const [essai, setEssai] = useState(0);
  const [alerteCreneau, setAlerteCreneau] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  // Verrou immédiat : l'état `envoi` n'est à jour qu'au rendu suivant, trop tard pour un double clic.
  const envoiEnCours = useRef(false);
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  const [appelSuggere, setAppelSuggere] = useState(false);
  // Mode démo local (développement sans Supabase), signalé par l'API.
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    if (r.etape !== 2) return;
    const controle = new AbortController();
    setEtatCreneaux({ date: jourChoisi, statut: "chargement", complets: [] });
    fetch(`/api/creneaux?date=${jourChoisi}`, { signal: controle.signal, cache: "no-store" })
      .then(async (res) => {
        const d = await res.json().catch(() => ({}));
        // 503 : réservation en ligne indisponible (production sans base) → message + « Appeler »
        if (res.status === 503) {
          setEtatCreneaux({ date: jourChoisi, statut: "indisponible", complets: [], message: d.erreur });
          return;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setDemo(Boolean(d.demo));
        setEtatCreneaux({ date: jourChoisi, statut: "ok", complets: d.complets });
      })
      .catch(() => {
        if (!controle.signal.aborted) {
          setEtatCreneaux({ date: jourChoisi, statut: "erreur", complets: [] });
        }
      });
    return () => controle.abort();
  }, [r.etape, jourChoisi, essai]);

  const dispo = etatCreneaux?.date === jourChoisi ? etatCreneaux : null;
  const complets = dispo?.statut === "ok" ? dispo.complets : [];
  const heureValide =
    r.heure !== null &&
    r.date === jourChoisi &&
    creneaux.includes(r.heure) &&
    dispo?.statut === "ok" &&
    !complets.includes(r.heure);

  async function confirmer() {
    if (envoiEnCours.current) return;
    envoiEnCours.current = true;
    setEnvoi(true);
    setErreurEnvoi(null);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articles: r.articles,
          date: r.date,
          heure: r.heure,
          nom: r.nom,
          telephone: r.telephone,
          email: r.email,
          notifSms: r.notifSms,
          notifEmail: r.notifEmail,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 201 && typeof data.numero === "string") {
        onConfirme({ numero: data.numero, total: Number(data.total) });
        maj({ etape: "confirme" });
      } else if (res.status === 409) {
        setAlerteCreneau(data.erreur ?? "Ce créneau vient d'être réservé. Choisissez-en un autre.");
        maj({ heure: null, etape: 2 });
      } else {
        setErreurEnvoi(data.erreur ?? "La réservation n'a pas pu être enregistrée. Réessayez.");
        setAppelSuggere(res.status === 503);
      }
    } catch {
      setErreurEnvoi("Connexion impossible. Vérifiez votre réseau et réessayez.");
    } finally {
      envoiEnCours.current = false;
      setEnvoi(false);
    }
  }

  function changer(champ: Champ, valeur: string) {
    maj({ [champ]: valeur });
    if (erreurs[champ]) setErreurs({ ...erreurs, [champ]: undefined });
  }

  function valider(e: FormEvent) {
    e.preventDefault();
    const err: Erreurs = {};
    if (!r.nom.trim()) err.nom = "Indiquez votre nom complet.";
    if (!r.telephone.trim()) err.telephone = "Indiquez votre numéro de mobile.";
    else if (!isMobileFr(r.telephone))
      err.telephone = "Numéro de mobile invalide (ex. 06 12 34 56 78).";
    if (!r.email.trim()) err.email = "Indiquez votre adresse e-mail.";
    else if (!isEmail(r.email))
      err.email = "Adresse e-mail invalide (ex. nom@exemple.fr).";
    setErreurs(err);
    const premier = (["nom", "telephone", "email"] as const).find((c) => err[c]);
    if (premier) document.getElementById(premier)?.focus();
    else maj({ etape: 4 });
  }

  if (r.etape === "confirme" && confirmation) {
    return (
      <div className="mx-auto w-full max-w-[640px] px-5 pt-10 pb-16 lg:pt-16">
        <div className="flex flex-col items-center text-center">
          <span className="flex size-[72px] items-center justify-center rounded-full bg-[#E7F6EC]">
            <Check size={32} className="text-[#12805C]" aria-hidden />
          </span>
          <h1 ref={titre} tabIndex={-1} className={`mt-6 ${h1Etape}`}>
            Réservation confirmée
          </h1>
          <p className="mt-4 inline-flex rounded-full border border-line px-3 py-1 font-mono text-[13px] leading-5 font-medium text-black">
            N° {confirmation.numero}
          </p>
          <p className="body-text mt-3">
            Présentez-vous au pressing le {quand(r)}.
          </p>
        </div>
        <Recap r={r} totalServeur={confirmation.total} />
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className="btn sm:flex-1">
            Retour à l&apos;accueil
            <BtnArrow />
          </Link>
          <button
            type="button"
            onClick={nouvelle}
            className="btn-secondary sm:flex-1"
          >
            Nouvelle réservation
          </button>
        </div>
      </div>
    );
  }

  // "confirme" sans réponse du serveur ne peut pas arriver (non restauré) : retour au récapitulatif.
  const n = r.etape === "confirme" ? 4 : r.etape;
  const principal = {
    1: { label: "Choisir un créneau", inactif: nb === 0, action: () => maj({ etape: 2 }) },
    2: {
      label: "Continuer",
      inactif: !heureValide,
      action: () => maj({ date: jourChoisi, etape: 3 }),
    },
    3: { label: "Voir le récapitulatif", inactif: false, action: undefined },
    4: {
      label: envoi ? "Envoi…" : "Confirmer la réservation",
      inactif: envoi,
      action: confirmer,
    },
  }[n];

  return (
    <>
      <div className="mx-auto w-full max-w-[640px] px-5 pt-8 pb-10 lg:pt-12">
        <div className="flex gap-1.5" aria-hidden>
          {[1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={`h-1 flex-1 rounded ${i <= n ? "bg-black" : "bg-line"}`}
            />
          ))}
        </div>
        <p className="mt-5 text-[13px] leading-5 text-muted">Étape {n} sur 4</p>
        <h1 ref={titre} tabIndex={-1} className={`mt-1 ${h1Etape}`}>
          {TITRES[n]}
        </h1>

        <div className="mt-8">
          {n === 1 && (
            <Articles
              articles={r.articles}
              onChange={(cle, quantite) => {
                const articles = { ...r.articles, [cle]: quantite };
                if (quantite === 0) delete articles[cle];
                maj({ articles });
              }}
            />
          )}

          {n === 2 && (
            <>
              {demo && (
                <p className="mb-6 rounded-xl bg-[#FFF7E6] px-3.5 py-2.5 text-[13px] leading-5 text-[#7A4B00]">
                  Mode démo local : les réservations ne sont pas enregistrées.
                </p>
              )}
              <h2 id="jour-label" className="text-[15px] leading-6 font-semibold">
                Jour
              </h2>
              <div
                role="group"
                aria-labelledby="jour-label"
                className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1"
              >
                {jours.map((d) => {
                  const cle = dayKey(d);
                  const ferme = isClosed(d);
                  const actif = cle === jourChoisi;
                  return (
                    <button
                      key={cle}
                      type="button"
                      disabled={ferme}
                      aria-pressed={actif}
                      aria-label={`${jourLong.format(d)}${ferme ? " (fermé)" : ""}`}
                      onClick={() => maj({ date: cle, heure: null })}
                      className={`flex h-[72px] w-14 shrink-0 flex-col items-center justify-center rounded-2xl ${
                        actif
                          ? "bg-black text-white"
                          : ferme
                            ? "bg-soft text-lavande line-through"
                            : "bg-soft"
                      }`}
                    >
                      <span className="text-[12px] leading-4">{jourCourt.format(d)}</span>
                      <span className="mt-1 text-[18px] leading-6 font-bold">
                        {d.getDate()}
                      </span>
                    </button>
                  );
                })}
              </div>

              <h2 id="heure-label" className="mt-8 text-[15px] leading-6 font-semibold">
                Heure
              </h2>
              {alerteCreneau && (
                <p role="alert" className="mt-3 text-[14px] leading-5 font-medium text-[#D92D20]">
                  {alerteCreneau}
                </p>
              )}
              {creneaux.length === 0 ? (
                <p className="body-text mt-3">Plus de créneau aujourd&apos;hui</p>
              ) : dispo?.statut === "indisponible" ? (
                <div className="mt-3 flex flex-col items-start gap-3">
                  <p className="body-text">{dispo.message}</p>
                  <a href={contact.telHref} className="btn-secondary h-11">
                    Appeler
                  </a>
                </div>
              ) : dispo?.statut === "erreur" ? (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <p className="body-text">Impossible de charger les créneaux. Réessayez.</p>
                  <button
                    type="button"
                    onClick={() => setEssai((e) => e + 1)}
                    className="btn-secondary h-11"
                  >
                    Réessayer
                  </button>
                </div>
              ) : dispo?.statut !== "ok" ? (
                <div className="mt-3">
                  <p role="status" className="sr-only">
                    Chargement des créneaux…
                  </p>
                  <div aria-hidden className="grid grid-cols-4 gap-2">
                    {creneaux.map((h) => (
                      <span
                        key={h}
                        className="h-11 animate-pulse rounded-full bg-soft motion-reduce:animate-none"
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <div
                    role="group"
                    aria-labelledby="heure-label"
                    className="mt-3 grid grid-cols-4 gap-2"
                  >
                    {creneaux.map((h) => {
                      const complet = complets.includes(h);
                      const actif = heureValide && h === r.heure;
                      return (
                        <button
                          key={h}
                          type="button"
                          disabled={complet}
                          aria-pressed={actif}
                          aria-label={complet ? `${h} (complet)` : undefined}
                          onClick={() => {
                            setAlerteCreneau(null);
                            maj({ date: jourChoisi, heure: h });
                          }}
                          className={`h-11 rounded-full text-[14px] font-semibold ${
                            complet
                              ? "bg-soft text-[#9C97A6] line-through"
                              : actif
                                ? "bg-lavande text-black"
                                : "border border-line"
                          }`}
                        >
                          {h}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-[12px] leading-4 text-muted">Barré = complet</p>
                </>
              )}
            </>
          )}

          {n === 3 && (
            <form id="coordonnees" noValidate onSubmit={valider} className="flex flex-col gap-5">
              <Field
                id="nom"
                label="Nom complet"
                autoComplete="name"
                value={r.nom}
                erreur={erreurs.nom}
                onChange={(v) => changer("nom", v)}
              />
              <Field
                id="telephone"
                label="Téléphone mobile"
                type="tel"
                autoComplete="tel"
                value={r.telephone}
                erreur={erreurs.telephone}
                onChange={(v) => changer("telephone", v)}
              />
              <Field
                id="email"
                label="E-mail"
                type="email"
                autoComplete="email"
                value={r.email}
                erreur={erreurs.email}
                onChange={(v) => changer("email", v)}
              />
              <div className="mt-3 rounded-3xl bg-soft p-5">
                <h2 className="text-[15px] leading-6 font-semibold">Notifications</h2>
                <div className="mt-2 flex flex-col gap-1">
                  <Interrupteur
                    titre="Par SMS"
                    detail="Rappel la veille et articles prêts"
                    actif={r.notifSms}
                    onChange={(v) => maj({ notifSms: v })}
                  />
                  <Interrupteur
                    titre="Par e-mail"
                    detail="Confirmation et récapitulatif"
                    actif={r.notifEmail}
                    onChange={(v) => maj({ notifEmail: v })}
                  />
                </div>
              </div>
            </form>
          )}

          {n === 4 && <Recap r={r} onModifier={(e) => maj({ etape: e })} />}
        </div>
      </div>

      <div className="sticky bottom-0 z-40 mt-auto border-t border-line bg-white px-5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-[640px] items-center gap-3">
          {n >= 2 && (
            <button
              type="button"
              aria-label="Étape précédente"
              onClick={() => maj({ etape: (n - 1) as Etape })}
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-soft"
            >
              <ArrowLeft size={20} aria-hidden />
            </button>
          )}
          {(n === 1 || n === 4) && (
            <div className="shrink-0" aria-live="polite">
              <p className="text-[12px] leading-4 text-muted">
                {nb} article{nb > 1 ? "s" : ""}
              </p>
              <p className="text-[18px] leading-6 font-bold">{euro.format(total)}</p>
            </div>
          )}
          <button
            type={n === 3 ? "submit" : "button"}
            form={n === 3 ? "coordonnees" : undefined}
            disabled={principal.inactif}
            onClick={principal.action}
            className="btn btn-sm h-[52px] min-w-0 flex-1 text-left leading-[18px] whitespace-normal disabled:cursor-not-allowed disabled:bg-line disabled:text-gray"
          >
            <span className="min-w-0">{principal.label}</span>
            <BtnArrow />
          </button>
        </div>
        {n === 4 && erreurEnvoi && (
          <p
            role="alert"
            className="mx-auto mt-2 max-w-[640px] text-right text-[13px] leading-5 text-[#D92D20]"
          >
            {erreurEnvoi}
            {appelSuggere && (
              <a
                href={contact.telHref}
                className="ml-2 inline-flex min-h-11 items-center font-semibold text-black underline underline-offset-4"
              >
                Appeler
              </a>
            )}
          </p>
        )}
      </div>
    </>
  );
}

function Articles({
  articles,
  onChange,
}: {
  articles: Record<string, number>;
  onChange: (cle: string, quantite: number) => void;
}) {
  const [categorie, setCategorie] = useState("tout");
  const visibles = categorie === "tout" ? tarifs : tarifs.filter((c) => c.id === categorie);

  return (
    <>
      <CategoryPills value={categorie} onChange={setCategorie} />
      {visibles.map((c) => (
        <section key={c.id} aria-labelledby={`articles-${c.id}`} className="mt-6">
          <h2 id={`articles-${c.id}`} className="text-[13px] leading-5 font-medium text-muted">
            {c.titre}
          </h2>
          <ul className="mt-1 divide-y divide-line">
            {LIGNES.filter((l) => l.categorie === c.id).map((l) => {
              const q = articles[l.cle] ?? 0;
              return (
                <li key={l.cle} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="text-[15px] leading-6 font-medium">{l.nom}</p>
                    <p className="text-[13px] leading-5 text-muted">{euro.format(l.prix)}</p>
                  </div>
                  <div className="flex shrink-0 items-center">
                    <button
                      type="button"
                      aria-label={`Retirer : ${l.nom}`}
                      disabled={q === 0}
                      onClick={() => onChange(l.cle, q - 1)}
                      className="flex size-11 items-center justify-center disabled:opacity-40"
                    >
                      <span className="flex size-10 items-center justify-center rounded-full bg-soft">
                        <Minus size={18} aria-hidden />
                      </span>
                    </button>
                    <span className="w-6 text-center text-[16px] font-bold">
                      <span className="sr-only">Quantité : </span>
                      {q}
                    </span>
                    <button
                      type="button"
                      aria-label={`Ajouter : ${l.nom}`}
                      onClick={() => onChange(l.cle, q + 1)}
                      className="flex size-11 items-center justify-center"
                    >
                      <span className="flex size-10 items-center justify-center rounded-full bg-black text-white">
                        <Plus size={18} aria-hidden />
                      </span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}

function Field({
  id,
  label,
  type = "text",
  autoComplete,
  value,
  erreur,
  onChange,
}: {
  id: Champ;
  label: string;
  type?: string;
  autoComplete: string;
  value: string;
  erreur?: string;
  onChange: (valeur: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-[15px] leading-6 font-semibold">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        required
        aria-invalid={erreur ? true : undefined}
        aria-describedby={erreur ? `${id}-erreur` : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 h-[52px] w-full rounded-[14px] border border-line px-4 text-[16px] focus:border-black focus-visible:outline-none"
      />
      {erreur && (
        <p id={`${id}-erreur`} className="mt-1.5 text-[13px] leading-5 text-[#D92D20]">
          {erreur}
        </p>
      )}
    </div>
  );
}

function Interrupteur({
  titre,
  detail,
  actif,
  onChange,
}: {
  titre: string;
  detail: string;
  actif: boolean;
  onChange: (actif: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={actif}
      onClick={() => onChange(!actif)}
      className="flex min-h-11 w-full items-center justify-between gap-4 py-2 text-left"
    >
      <span>
        <span className="block text-[15px] leading-6 font-semibold">{titre}</span>
        <span className="block text-[13px] leading-5 text-muted">{detail}</span>
      </span>
      <span
        aria-hidden
        className={`relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors ${
          actif ? "bg-black" : "bg-line"
        }`}
      >
        <span
          className={`absolute top-[2px] left-[2px] size-[27px] rounded-full bg-white shadow transition-transform ${
            actif ? "translate-x-5" : ""
          }`}
        />
      </span>
    </button>
  );
}

function Recap({
  r,
  onModifier,
  totalServeur,
}: {
  r: Reservation;
  onModifier?: (etape: 1 | 2 | 3) => void;
  totalServeur?: number;
}) {
  const lignes = LIGNES.filter((l) => (r.articles[l.cle] ?? 0) > 0);
  const notifs =
    [r.notifSms && "SMS", r.notifEmail && "e-mail"].filter(Boolean).join(" et ") ||
    "aucune";

  return (
    <div className="card mt-8 divide-y divide-line p-6 first:mt-0">
      <Bloc titre="Articles" onModifier={onModifier && (() => onModifier(1))}>
        <ul className="flex flex-col gap-1">
          {lignes.map((l) => {
            const q = r.articles[l.cle];
            return (
              <li key={l.cle} className="flex justify-between gap-4">
                <span>
                  {q} × {l.nom}
                </span>
                <span className="shrink-0 font-semibold">{euro.format(q * l.prix)}</span>
              </li>
            );
          })}
        </ul>
      </Bloc>
      <Bloc titre="Dépôt" onModifier={onModifier && (() => onModifier(2))}>
        <p className="font-semibold">{quand(r)}</p>
        <p className="text-muted">
          {contact.adresse}, {contact.codePostal} {contact.ville}
        </p>
      </Bloc>
      <Bloc titre="Coordonnées" onModifier={onModifier && (() => onModifier(3))}>
        <p className="font-semibold">{r.nom}</p>
        <p>{r.telephone}</p>
        <p className="break-all">{r.email}</p>
        <p className="mt-1 text-muted">Notifications : {notifs}</p>
      </Bloc>
      <div className="flex items-center justify-between pt-5 text-[20px] leading-7 font-bold">
        <span>Total</span>
        <span>{euro.format(totalServeur ?? totalOf(r.articles, LIGNES))}</span>
      </div>
    </div>
  );
}

function Bloc({
  titre,
  onModifier,
  children,
}: {
  titre: string;
  onModifier?: () => void;
  children: ReactNode;
}) {
  return (
    <section className="py-5 first:pt-0">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-[13px] leading-5 font-medium text-muted">{titre}</h2>
        {onModifier && (
          <button type="button" onClick={onModifier} className={lienModifier}>
            Modifier<span className="sr-only"> : {titre.toLowerCase()}</span>
          </button>
        )}
      </div>
      <div className="mt-2 text-[15px] leading-6">{children}</div>
    </section>
  );
}
