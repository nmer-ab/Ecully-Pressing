import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

// Client Supabase avec la clé service_role : à n'utiliser que dans les routes serveur.
// Créé à la première requête, pour que la build passe sans variables d'environnement.
export function supabaseServeur() {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const cle = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !cle) {
    throw new Error("SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquant dans l'environnement");
  }
  client = createClient(url, cle, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
