// Lignes de process = composantes connexes du schéma, et ordre de calcul topologique.

/** Ordre topologique (sources → puits). Les nœuds d'une boucle sont renvoyés dans `cyclic`. */
export function topoOrder(nodes, edges) {
  const ids = new Set(nodes.map((n) => n.id));
  const valid = edges.filter((e) => ids.has(e.source) && ids.has(e.target) && e.source !== e.target);
  const indeg = Object.fromEntries(nodes.map((n) => [n.id, 0]));
  valid.forEach((e) => { indeg[e.target] += 1; });
  const queue = nodes.filter((n) => indeg[n.id] === 0).map((n) => n.id);
  const order = [];
  while (queue.length) {
    const id = queue.shift();
    order.push(id);
    valid.filter((e) => e.source === id).forEach((e) => {
      indeg[e.target] -= 1;
      if (indeg[e.target] === 0) queue.push(e.target);
    });
  }
  const done = new Set(order);
  return { order, cyclic: nodes.map((n) => n.id).filter((id) => !done.has(id)) };
}

/** Regroupe les nœuds en lignes : [{ key, index, nodes (ordre topologique), sources }]. */
export function buildLines(nodes, edges) {
  const parent = {};
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  nodes.forEach((n) => { parent[n.id] = n.id; });
  edges.forEach((e) => { if (parent[e.source] !== undefined && parent[e.target] !== undefined) parent[find(e.source)] = find(e.target); });
  const groups = {};
  nodes.forEach((n) => { (groups[find(n.id)] ||= []).push(n); });
  const { order } = topoOrder(nodes, edges);
  const rank = Object.fromEntries(order.map((id, i) => [id, i]));
  const lines = Object.values(groups).map((list) => {
    const sorted = [...list].sort((a, b) => (rank[a.id] ?? 1e9) - (rank[b.id] ?? 1e9));
    const ids = new Set(sorted.map((n) => n.id));
    const sources = sorted.filter((n) => !edges.some((e) => e.target === n.id && ids.has(e.source)));
    const key = String(Math.min(...sorted.map((n) => Number(n.id) || 0)));
    // nom de la ligne : data.lineName du premier node (source) qui en porte un ; `nameNode` = node qui le reçoit
    const named = sources.find((n) => n.data?.lineName) || sorted.find((n) => n.data?.lineName);
    return { key, nodes: sorted, sources, name: named?.data?.lineName || '', nameNode: sources[0] || sorted[0] };
  });
  lines.sort((a, b) => Number(a.key) - Number(b.key));
  return lines.map((l, i) => ({ ...l, index: i + 1 }));
}

/** Libellé d'une ligne : son nom, sinon « Ligne n ». */
export const lineLabel = (line) => line.name || `Ligne ${line.index}`;
