# Elai

A demo food delivery app for a South Indian kitchen that does not exist. *Elai* is Tamil for leaf: every dish you add is served on a banana leaf, with sweets and drinks above the midrib and the main dishes below.

**Live demo:** https://vbjawahar-mit.github.io/elai-food-delivery/

## What it does

- Menu with search, a veg-only switch and sections
- An order that fills the leaf, with delivery free from ₹300
- Checkout with a checked address form
- Order tracking from the kitchen to the door
- A kitchen screen to move orders along and mark dishes as sold out
- Past orders, with one click to order again

The customer and kitchen screens stay in step across browser tabs.

## Good to know

There is no server. Orders are kept in the visitor's own browser, no payment is taken and nothing is delivered. The menu and prices are samples. All 16 dishes are drawn in code as SVG.

## Built with

React, TypeScript, Vite and React Router, with plain CSS and Vitest for the ordering rules.

```sh
npm install
npm run dev
npm test
npm run build
```

| File | What is in it |
| --- | --- |
| `src/menu.ts` | Dishes, prices and sections |
| `src/orders.ts` | Ordering rules, free of any browser code |
| `src/store.ts` | Saves to the browser and syncs tabs |
| `src/DishArt.tsx` | The dish drawings |
| `src/Leaf.tsx` | The leaf and how dishes are placed on it |

© 2026 Jawahar VB. All rights reserved.
