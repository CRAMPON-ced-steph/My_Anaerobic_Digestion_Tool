// Résultat transmis entre nodes de digestion : fonctions pures (sans React).
// `producer` = id du node qui a produit le résultat ; `upstream` = résultat amont conservé pour pouvoir recalculer.

/** Copie d'un résultat sans sa chaîne amont (évite les imbrications profondes). */
export const stripUp = (r) => (r ? { ...r, upstream: undefined, upstreams: undefined } : r);

/** Retourne le résultat amont (et non le résultat propre du node, qui écrase nodeData.result). */
export function getUpstream(nodeData, nodeId) {
  const ups = nodeData?.upResults;
  if (ups && ups.length) return ups[0];
  const r = nodeData?.result;
  if (!r) return null;
  if (r.producer && String(r.producer) === String(nodeId)) return r.upstream || null;
  return r;
}

/** Résultats amont de plusieurs liens (nœud de mélange). */
export function getUpstreams(nodeData, nodeId) {
  const ups = nodeData?.upResults;
  if (ups && ups.length) return ups;
  const r = nodeData?.result;
  if (r && r.producer && String(r.producer) === String(nodeId)) return r.upstreams || [];
  return [];
}

/** Construit le résultat transmis au node aval. */
export function buildResult({ nodeId, label, upstream, state, extra = {} }) {
  return {
    kind: 'sludge',
    producer: nodeId,
    stage: label,
    upstream: upstream ? stripUp(upstream) : null,
    state,
    Pfrac: upstream?.Pfrac,
    typeWeights: upstream?.typeWeights,
    hydrolysed: upstream?.hydrolysed || false,
    steam_m3_j: upstream?.steam_m3_j || 0,
    ...extra,
  };
}

/** Résultats propres (produits par le node source lui-même) des nodes reliés en amont de `nodeId`. */
export function upResultsOf(nodeId, nodes, edges) {
  return edges
    .filter((e) => e.target === nodeId)
    .map((e) => nodes.find((n) => n.id === e.source))
    .filter((n) => n && n.data?.result && String(n.data.result.producer) === String(n.id) && n.data.result.state)
    .map((n) => stripUp(n.data.result));
}
