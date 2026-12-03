import "server-only";
import { CAPACITE_CRENEAU } from "@/data/site";
import { creerStockageDemo } from "@/lib/demo";
import type { ReservationValide } from "@/lib/reservation";
import { supabaseServeur } from "@/lib/supabase-server";

export const MESSAGE_INDISPONIBLE =
  "La réservation en ligne est momentanément indisponible. Appelez-nous au 04 78 33 14 53.";

type Stockage = {
  demo: boolean;
  complets(date: string): Promise<string[]>;
  creer(r: ReservationValide): Promise<{ numero: string } | "COMPLET">;
};

const supabase: Stockage = {
  demo: false,
  async complets(date) {
    const { data, error } = await supabaseServeur()
      .from("reservations")
      .select("heure")
      .eq("date_depot", date)
      .eq("statut", "confirmee");
    if (error) throw error;
    const parHeure = new Map<string, number>();
    for (const { heure } of data) parHeure.set(heure, (parHeure.get(heure) ?? 0) + 1);
    return [...parHeure]
      .filter(([, nombre]) => nombre >= CAPACITE_CRENEAU)
      .map(([heure]) => heure)
      .sort();
  },
  async creer(r) {
    const { data: numero, error } = await supabaseServeur().rpc("creer_reservation", {
      p_date_depot: r.date,
      p_heure: r.heure,
      p_articles: r.articles,
      p_total: r.total,
      p_nom: r.nom,
      p_telephone: r.telephone,
      p_email: r.email,
      p_notif_sms: r.notifSms,
      p_notif_email: r.notifEmail,
      p_capacite: CAPACITE_CRENEAU,
    });
    if (error?.message?.includes("CRENEAU_COMPLET")) return "COMPLET";
    if (error) throw error;
    if (typeof numero !== "string") throw new Error("creer_reservation n'a pas renvoyé de numéro");
    return { numero };
  },
};

// État de démo conservé entre les rechargements à chaud du serveur de développement.
const g = globalThis as typeof globalThis & {
  __reservationsDemo?: ReturnType<typeof creerStockageDemo>;
  __demoAnnonce?: boolean;
};

// Supabase si configuré ; sinon mode démo en mémoire en développement ; null en production (→ 503).
export function stockage(): Stockage | null {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) return supabase;
  if (process.env.NODE_ENV === "production") return null;
  if (!g.__demoAnnonce) {
    console.warn("Supabase non configuré : mode démo en mémoire");
    g.__demoAnnonce = true;
  }
  const demo = (g.__reservationsDemo ??= creerStockageDemo(CAPACITE_CRENEAU));
  return {
    demo: true,
    complets: async (date) => demo.complets(date),
    creer: async (r) => {
      const resultat = demo.creer(r.date, r.heure);
      return "complet" in resultat ? "COMPLET" : resultat;
    },
  };
}
