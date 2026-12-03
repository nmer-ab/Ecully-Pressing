// Stockage de démonstration en mémoire (développement sans Supabase) : même règle de capacité
// que creer_reservation, numéros DEMO-0001, DEMO-0002…

export type ResultatDemo = { numero: string } | { complet: true };

export function creerStockageDemo(capacite: number) {
  const parCreneau = new Map<string, number>(); // "AAAA-MM-JJ HH:MM" → nombre de dépôts
  let compteur = 0;
  return {
    complets(date: string) {
      return [...parCreneau]
        .filter(([cle, n]) => cle.startsWith(`${date} `) && n >= capacite)
        .map(([cle]) => cle.slice(date.length + 1))
        .sort();
    },
    creer(date: string, heure: string): ResultatDemo {
      const cle = `${date} ${heure}`;
      const n = parCreneau.get(cle) ?? 0;
      if (n >= capacite) return { complet: true };
      parCreneau.set(cle, n + 1);
      compteur += 1;
      return { numero: `DEMO-${String(compteur).padStart(4, "0")}` };
    },
  };
}
