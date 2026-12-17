// Fichier projet My_Anaerobic_Digestion_tool (JSON).
// Contenu : schéma (nodes + liens), saisies et résultats de chaque node (data.inputData / data.result),
// noms de ligne et prix OPEX. Fonctions pures, sauf lireGlobaux / appliquerGlobaux (localStorage).
export const FORMAT = 'MADT-project';
export const VERSION = 2;
const KEY_PRIX = 'dig_opex_prices';
const KEY_LIGNES = 'dig_line_names';

const lireJson = (k) => {
  try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; }
};

export const lireGlobaux = () => ({ prix: lireJson(KEY_PRIX) || {}, nomsLignes: lireJson(KEY_LIGNES) || {} });

export const appliquerGlobaux = ({ prix, nomsLignes }) => {
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage plein */ } };
  if (prix && typeof prix === 'object') ecrire(KEY_PRIX, prix);
  if (nomsLignes && typeof nomsLignes === 'object') ecrire(KEY_LIGNES, nomsLignes);
};

// Les résultats mémorisés peuvent contenir des fonctions ou des références circulaires : JSON.stringify les écarte.
export const construireProjet = ({ nodes, edges, currentLanguage }) => ({
  format: FORMAT,
  version: VERSION,
  enregistre: new Date().toISOString(),
  currentLanguage,
  nodes: (nodes || []).map((n) => { const c = { ...n }; delete c.selected; delete c.dragging; delete c.measured; return c; }),
  edges: edges || [],
  ...lireGlobaux(),
});

// Valide et normalise un fichier lu. Renvoie { ok, projet, avertissements, erreur }.
// Accepte les fichiers d'avant la version 2 (nodes + edges seuls).
export const lireProjet = (texte) => {
  let brut;
  try { brut = JSON.parse(texte); } catch { return { ok: false, erreur: "Fichier illisible (JSON invalide)." }; }
  if (!brut || typeof brut !== 'object' || !Array.isArray(brut.nodes)) {
    return { ok: false, erreur: "Ce fichier n'est pas un projet (liste de nodes absente)." };
  }
  if (brut.format && brut.format !== FORMAT) return { ok: false, erreur: `Format inconnu : ${brut.format}.` };
  if (brut.version > VERSION) return { ok: false, erreur: `Projet enregistré avec une version plus récente (${brut.version}).` };
  const avertissements = [];
  const ids = new Set();
  const nodes = [];
  for (const n of brut.nodes) {
    if (!n || n.id === undefined || !n.data?.label) { avertissements.push('un node sans identifiant ou sans type ignoré'); continue; }
    const id = String(n.id);
    if (ids.has(id)) { avertissements.push(`node ${id} en double ignoré`); continue; }
    ids.add(id);
    nodes.push({ ...n, id });
  }
  const edges = [];
  for (const e of Array.isArray(brut.edges) ? brut.edges : []) {
    const s = String(e?.source), t = String(e?.target);
    if (!ids.has(s) || !ids.has(t) || s === t) { avertissements.push(`lien ${s}→${t} ignoré (node absent)`); continue; }
    edges.push({ ...e, source: s, target: t });
  }
  return {
    ok: true,
    avertissements,
    projet: { nodes, edges, currentLanguage: brut.currentLanguage, prix: brut.prix, nomsLignes: brut.nomsLignes, version: brut.version || 1 },
  };
};
