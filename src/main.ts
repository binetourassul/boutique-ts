import "./style.css";
import type { LignePanier, Produit, Tri } from "./types";
import { catalogue } from "./catalogue";
import {
  formatPrix,
  estTri,
  trierProduits,
  panierVersTexte,
  texteVersPanier,
} from "./outils";
import {
  ajouterAuPanier,
  retirerDuPanier,
  nombreArticles,
  quantiteDans,
  changerQuantite,
  codeValide,
  resumeCommande,
} from "./panier";

const CLE_STOCKAGE = "boutique-panier";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneSousTotal = trouver<HTMLElement>("#sous-total");
const zoneRemise = trouver<HTMLElement>("#remise");
const zoneLivraison = trouver<HTMLElement>("#livraison");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const choixTri = trouver<HTMLSelectElement>("#tri");
const messagePanierVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonVider = trouver<HTMLButtonElement>("#vider-panier");
const formPromo = trouver<HTMLFormElement>("#form-promo");
const champCodePromo = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");

let panier: LignePanier[] = texteVersPanier(
  localStorage.getItem(CLE_STOCKAGE),
  catalogue
);
let triActuel: Tri = "aucun";
let codeApplique = "";

function sauvegarderPanier(): void {
  localStorage.setItem(CLE_STOCKAGE, panierVersTexte(panier));
}

function creerCarte(produit: Produit): HTMLElement {
  const article = document.createElement("article");
  article.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const reste = produit.stock - quantiteDans(panier, produit.id);
  const infoStock = document.createElement("p");
  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock === 0) {
    infoStock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    infoStock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else if (reste <= 3) {
    infoStock.textContent = `Plus que ${reste} disponible(s)`;
    bouton.textContent = "Ajouter au panier";
  } else {
    infoStock.textContent = `En stock : ${reste}`;
    bouton.textContent = "Ajouter au panier";
  }

  if (!bouton.disabled) {
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      sauvegarderPanier();
      afficherPanier();
      afficherCatalogue();
    });
  }

  article.append(titre, prix, infoStock, bouton);
  return article;
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");
  const sousTotal = formatPrix(ligne.produit.prix * ligne.quantite);

  const texte = document.createElement("span");
  texte.textContent = `${ligne.quantite} x ${ligne.produit.nom} : ${sousTotal} `;

  const boutonMoins = document.createElement("button");
  boutonMoins.type = "button";
  boutonMoins.textContent = "-";
  boutonMoins.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    sauvegarderPanier();
    afficherPanier();
    afficherCatalogue();
  });

  const boutonPlus = document.createElement("button");
  boutonPlus.type = "button";
  boutonPlus.textContent = "+";
  boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;
  boutonPlus.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, +1);
    sauvegarderPanier();
    afficherPanier();
    afficherCatalogue();
  });

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";
  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    sauvegarderPanier();
    afficherPanier();
    afficherCatalogue();
  });

  li.append(texte, boutonMoins, boutonPlus, boutonRetirer);
  return li;
}

function produitsAffiches(): Produit[] {
  const categorieChoisie = filtreCategorie.value;
  const recherche = champRecherche.value.trim().toLowerCase();

  const filtres = catalogue.filter((produit) => {
    const correspondCategorie =
      categorieChoisie === "toutes" || produit.categorie === categorieChoisie;
    const correspondRecherche = produit.nom.toLowerCase().includes(recherche);
    return correspondCategorie && correspondRecherche;
  });

  return trierProduits(filtres, triActuel);
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();

  if (produits.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Aucun produit ne correspond à votre recherche.";
    zoneCatalogue.replaceChildren(message);
    return;
  }

  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

function afficherPanier(): void {
  const estVide = panier.length === 0;
  messagePanierVide.hidden = !estVide;
  boutonVider.disabled = estVide;

  listePanier.replaceChildren(...panier.map(creerLignePanier));

  const resume = resumeCommande(panier, codeApplique);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent =
    resume.remise > 0 ? `-${formatPrix(resume.remise)}` : formatPrix(0);
  zoneLivraison.textContent =
    resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
  zoneTotal.textContent = formatPrix(resume.total);
  compteur.textContent = String(nombreArticles(panier));
}

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);
choixTri.addEventListener("change", () => {
  if (estTri(choixTri.value)) {
    triActuel = choixTri.value;
    afficherCatalogue();
  }
});

formPromo.addEventListener("submit", (event) => {
  event.preventDefault();
  const saisie = champCodePromo.value;

  if (codeValide(saisie)) {
    codeApplique = saisie;
    messagePromo.textContent = "Code TERANGA10 appliqué : 10 % de remise.";
  } else {
    codeApplique = "";
    messagePromo.textContent = "Code inconnu.";
  }

  afficherPanier();
});

boutonVider.addEventListener("click", () => {
  if (confirm("Voulez-vous vraiment vider le panier ?")) {
    panier = [];
    sauvegarderPanier();
    afficherPanier();
    afficherCatalogue();
  }
});

afficherCatalogue();
afficherPanier();