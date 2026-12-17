# My_Anaerobic_Digestion_tool

Outil de bilan matière de la filière boues / digestion anaérobie (React + Vite, 100 % client).
Les nodes sont posés sur un canvas `@xyflow/react` et chaînés ; chaque node lit le résultat du node amont.

Nodes : **Boue** → **Épaississement** → **Biothelys** / **Exelys** (hydrolyse thermique) → **Digestion mésophile** / **thermophile** → **Déshydratation**.

Le modèle est un port JavaScript du classeur Excel/VBA `131002_My_DigBil.xlsm` (`src/A_Transverse_fonction/digbil/`).

```bash
npm install
npm run dev
npm run build
```
