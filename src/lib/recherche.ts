// Recherche d'articles de la grille, sans tenir compte des majuscules ni des accents.

export function normaliser(texte: string) {
  return texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

// Garde, catégorie par catégorie, les articles dont le nom contient la requête ;
// les catégories sans résultat disparaissent. Requête vide : grille complète.
export function filtrerTarifs<C extends { articles: { nom: string }[] }>(
  categories: C[],
  requete: string,
): C[] {
  const q = normaliser(requete);
  if (!q) return categories;
  return categories
    .map((c) => ({ ...c, articles: c.articles.filter((a) => normaliser(a.nom).includes(q)) }))
    .filter((c) => c.articles.length > 0);
}
