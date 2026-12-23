import type { LignePanier, Produit, Tri } from "./types";

const formateur = new Intl.NumberFormat("fr-SN", {
  style: "currency",
  currency: "XOF",
});

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

export function estTri(valeur: string): valeur is Tri {
  return (
    valeur === "aucun" ||
    valeur === "prix-croissant" ||
    valeur === "prix-decroissant" ||
    valeur === "nom"
  );
}

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "aucun":
      return produits;
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);
    case "nom":
      return produits.toSorted((a, b) => a.nom.localeCompare(b.nom, "fr"));
  }
}

export function panierVersTexte(panier: LignePanier[]): string {
  const donnees = panier.map((ligne) => ({
    id: ligne.produit.id,
    quantite: ligne.quantite,
  }));
  return JSON.stringify(donnees);
}

export function texteVersPanier(
  texte: string | null,
  catalogue: Produit[]
): LignePanier[] {
  if (!texte) {
    return [];
  }

  let brut: unknown;
  try {
    brut = JSON.parse(texte);
  } catch {
    return [];
  }

  if (!Array.isArray(brut)) {
    return [];
  }

  const resultat: LignePanier[] = [];

  for (const element of brut) {
    if (typeof element !== "object" || element === null) {
      continue;
    }

    const enregistrement = element as Record<string, unknown>;
    const id = enregistrement.id;
    const quantite = enregistrement.quantite;

    if (
      typeof id !== "number" ||
      !Number.isInteger(id) ||
      typeof quantite !== "number" ||
      !Number.isInteger(quantite) ||
      quantite <= 0
    ) {
      continue;
    }

    const produit = catalogue.find((p) => p.id === id);
    if (!produit || produit.stock <= 0) {
      continue;
    }

    const quantiteValide = Math.min(quantite, produit.stock);
    resultat.push({ produit, quantite: quantiteValide });
  }

  return resultat;
}