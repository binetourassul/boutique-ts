# Mini-boutique TypeScript

Application web d'une mini-boutique permettant de parcourir un catalogue de produits, de filtrer par recherche ou catégorie et de gérer un panier d'achat.

## Installation et lancement

```bash
npm install
npm run dev
```

## Partie 2

Fonctionnalités enrichies de la boutique :
- Affichage d'un message lorsque le panier est vide et bouton **Vider le panier** (avec confirmation).
- Gestion stricte du stock disponible (blocage des ajouts au-delà du stock et affichage des quantités restantes).
- Modification des quantités directement dans le panier via les boutons **`+`** et **`-`**.
- Tri dynamique du catalogue (ordre d'origine, prix croissant, prix décroissant, nom de A à Z).
- Calcul complet du résumé de commande (sous-total, remise, frais de livraison offerts dès 30 000 F CFA après remise) et sauvegarde automatique dans `localStorage`.

### Code promo pour tester
- **`TERANGA10`** : applique une remise de **10 %** sur le sous-total (insensible à la casse et aux espaces autour).