// Logique pure du parcours /reserver (testée par reservation.test.mjs).

const pad = (n: number) => String(n).padStart(2, "0");

export function dayKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDayKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function nextDays(from: Date, count = 14) {
  return Array.from(
    { length: count },
    (_, i) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + i),
  );
}

// Fermé dimanche (0) et lundi (1).
export function isClosed(d: Date) {
  return d.getDay() === 0 || d.getDay() === 1;
}

// Créneaux de 30 min : mardi–vendredi 08:00 → 18:00, samedi 08:00 → 12:30.
// Pour aujourd'hui, les créneaux déjà commencés sont retirés.
export function slotsFor(day: Date, now: Date) {
  if (isClosed(day)) return [];
  const last = day.getDay() === 6 ? 12 * 60 + 30 : 18 * 60;
  const after = dayKey(day) === dayKey(now) ? now.getHours() * 60 + now.getMinutes() : -1;
  const slots: string[] = [];
  for (let m = 8 * 60; m <= last; m += 30) {
    if (m > after) slots.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  }
  return slots;
}

// Mobile français : 06/07… ou +33 6/7…, espaces, points et tirets tolérés.
export function isMobileFr(value: string) {
  return /^(?:0|\+33)[67]\d{8}$/.test(value.replace(/[\s.-]/g, ""));
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

// Une ligne par article de la grille ; `cle` identifie l'article dans l'état de la réservation.
export type Ligne = { cle: string; nom: string; prix: number; categorie: string };

export function aplatir(
  categories: { id: string; articles: { nom: string; prix: number }[] }[],
): Ligne[] {
  return categories.flatMap((c) =>
    c.articles.map((a) => ({ cle: `${c.id}:${a.nom}`, nom: a.nom, prix: a.prix, categorie: c.id })),
  );
}

type Item = { cle: string; prix: number };

export function countOf(articles: Record<string, number>, items: Item[]) {
  return items.reduce((n, t) => n + (articles[t.cle] ?? 0), 0);
}

// Calcul en centimes pour éviter les erreurs d'arrondi (2 × 5,30 + 18,80).
export function totalOf(articles: Record<string, number>, items: Item[]) {
  return (
    items.reduce(
      (sum, t) => sum + Math.round(t.prix * 100) * (articles[t.cle] ?? 0),
      0,
    ) / 100
  );
}

// Heure actuelle à Paris, sous forme de Date dont les champs locaux (getHours…) sont ceux de Paris,
// quel que soit le fuseau du serveur ou du navigateur.
export function heureParis(instant = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Paris",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(instant)
      .map((x) => [x.type, x.value]),
  );
  return new Date(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
}

// Jour "AAAA-MM-JJ" ouvert et dans les 14 prochains jours.
export function jourValide(date: unknown, maintenant: Date): date is string {
  return (
    typeof date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    nextDays(maintenant).some((d) => dayKey(d) === date && !isClosed(d))
  );
}

export type LigneCommande = { cle: string; nom: string; prix: number; quantite: number };
export type ReservationValide = {
  date: string;
  heure: string;
  nom: string;
  telephone: string;
  email: string;
  notifSms: boolean;
  notifEmail: boolean;
  articles: LigneCommande[];
  total: number;
};

// Validation serveur d'une demande de réservation. Les prix et le total sont recalculés
// depuis la grille : tout prix ou total envoyé par le client est ignoré.
export function validerReservation(
  body: unknown,
  categories: { id: string; articles: { nom: string; prix: number }[] }[],
  maintenant: Date,
): { ok: true; reservation: ReservationValide } | { ok: false; erreur: string } {
  const refus = (erreur: string) => ({ ok: false as const, erreur });
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return refus("Requête invalide.");
  }
  const b = body as Record<string, unknown>;

  const a = b.articles;
  if (typeof a !== "object" || a === null || Array.isArray(a)) {
    return refus("Articles invalides.");
  }
  const grille = new Map(aplatir(categories).map((l) => [l.cle, l]));
  const articles: LigneCommande[] = [];
  for (const [cle, quantite] of Object.entries(a)) {
    const ligne = grille.get(cle);
    if (!ligne) return refus("Article inconnu.");
    if (typeof quantite !== "number" || !Number.isInteger(quantite) || quantite < 1 || quantite > 50) {
      return refus(`Quantité invalide pour « ${ligne.nom} » (de 1 à 50).`);
    }
    articles.push({ cle, nom: ligne.nom, prix: ligne.prix, quantite });
  }
  if (articles.length === 0) return refus("Ajoutez au moins un article.");

  const date = b.date;
  if (!jourValide(date, maintenant)) return refus("Date de dépôt invalide.");
  const heure = b.heure;
  if (typeof heure !== "string" || !slotsFor(parseDayKey(date), maintenant).includes(heure)) {
    return refus("Créneau invalide ou déjà passé.");
  }

  const nom = typeof b.nom === "string" ? b.nom.trim() : "";
  if (!nom || nom.length > 100) return refus("Indiquez votre nom complet.");
  const telephone = typeof b.telephone === "string" ? b.telephone.trim() : "";
  if (telephone.length > 30 || !isMobileFr(telephone)) return refus("Numéro de mobile invalide.");
  const email = typeof b.email === "string" ? b.email.trim() : "";
  if (email.length > 254 || !isEmail(email)) return refus("Adresse e-mail invalide.");
  if (typeof b.notifSms !== "boolean" || typeof b.notifEmail !== "boolean") {
    return refus("Préférences de notification invalides.");
  }

  const quantites = Object.fromEntries(articles.map((l) => [l.cle, l.quantite]));
  return {
    ok: true,
    reservation: {
      date,
      heure,
      nom,
      telephone,
      email,
      notifSms: b.notifSms,
      notifEmail: b.notifEmail,
      articles,
      total: totalOf(quantites, articles),
    },
  };
}
