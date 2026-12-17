// OPEX des nodes de digestion anaérobie : modèle pur, en €/j (les flux du bilan sont en kg/j et m3/j).
import { stripUp } from './result.js';
import { tr } from './i18n.js';

export const PRICE_DEFAULTS = {
  elec: 0.12,        // €/kWh électrique
  chaleur: 0.04,     // €/kWh thermique (chauffage du digesteur)
  vapeur: 25,        // €/t de vapeur
  polymere: 3.0,     // €/kg de polymère
  fecl3: 0.35,       // €/kg de FeCl3
  eau: 1.5,          // €/m3 d'eau de dilution
  evacuation: 90,    // €/t de gâteau évacué (transport + traitement)
  methane: 0.4,      // €/Nm3 de CH4 valorisé (recette)
};

export const PRICE_LABELS = {
  elec: ['Électricité', '€/kWh'],
  chaleur: ['Chaleur (chauffage digesteur)', '€/kWh th'],
  vapeur: ['Vapeur d\'hydrolyse', '€/t'],
  polymere: ['Polymère', '€/kg'],
  fecl3: ['FeCl3', '€/kg'],
  eau: ['Eau de dilution', '€/m³'],
  evacuation: ['Évacuation du gâteau', '€/t'],
  methane: ['Recette biogaz (CH4)', '€/Nm³ CH4'],
};

const KEY = 'dig_opex_prices';
export function getPrices() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { ...PRICE_DEFAULTS, ...s };
  } catch { return { ...PRICE_DEFAULTS }; }
}
export function setPrices(p) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* stockage indisponible */ }
}

/** Groupes de pompes par node : débit pompé = volume entrant (in) ou sortant (out) du node, en m³/j. Défauts de wwtp. */
export const PUMPS = {
  MELANGE: [['sortie', 'Pompage de sortie du mélange', 'out', 1, 10, 5]],
  EPAISSISSEMENT: [['alim', 'Pompes d\'alimentation', 'in', 1, 10, 5], ['extr', 'Pompes d\'extraction', 'out', 1, 10, 5]],
  DESHYDRATATION: [['extr', 'Pompes d\'extraction', 'out', 1, 10, 5]],
  BIOTHELYS: [['lyse', 'Pompes lyse → digesteur', 'in', 2, 50, 24], ['dig', 'Pompes de boues digérées', 'out', 2, 50, 24]],
  EXELYS: [['dig1', 'Pompes digesteur 1 → centrifugeuse', 'in', 2, 50, 24], ['lyse', 'Pompes centrifugeuse → lyse', 'in', 1, 120, 24], ['dig', 'Pompes de sortie du digesteur 2', 'out', 2, 50, 24]],
  DIGESTION_MESO: [['extr', 'Pompes d\'extraction', 'out', 2, 50, 14]],
  DIGESTION_THERMO: [['extr', 'Pompes d\'extraction', 'out', 2, 50, 14]],
};

const DIGESTER_FIELDS = [
  ['nbDig', 'Nombre de digesteurs', 'u', 1],
  ['hauteur', 'Hauteur du digesteur', 'm', 10],
  ['isolation', 'Digesteur isolé', '', 'oui', [['oui', 'oui'], ['non', 'non']]],
  ['climat', 'Climat du site', '', 'tempere', [['froid', 'froid'], ['tempere', 'tempéré'], ['chaud', 'chaud']]],
  ['agitation', 'Agitation', '', 'biogaz', [['biogaz', 'recirculation de biogaz'], ['mecanique', 'mécanique'], ['recirculation', 'recirculation de boue']]],
  ['txRecirc', 'Taux de recirculation (agitation par boue)', 'vol/j', 5],
  ['rdtChauffage', 'Rendement de chauffage', '-', 0.85],
  ['Tentree', 'Température d\'entrée (vide = auto : 15 °C, 50 °C si hydrolysée)', '°C', ''],
  ['valorisation', 'Valorisation du biogaz', '', 'cogeneration', [['cogeneration', 'cogénération'], ['chaudiere', 'chaudière'], ['injection', 'injection / vente du CH4'], ['torchere', 'torchère (perdu)']]],
  ['partValorisee', 'Part du biogaz valorisée', '-', 1],
  ['rdtElecCogen', 'Rendement électrique de la cogénération', '-', 0.38],
  ['rdtThCogen', 'Rendement thermique de la cogénération', '-', 0.45],
  ['rdtChaudiere', 'Rendement de la chaudière biogaz', '-', 0.9],
];

/** Paramètres d'équipement propres à chaque node (onglet Équipements), modifiables. [clé, libellé, unité, défaut, options?] */
export const OPEX_PARAMS = {
  BOUE: [],
  MELANGE: [],
  EPAISSISSEMENT: [['kWh_tMS', 'Énergie du procédé (hors pompes)', 'kWh/t MS', 15]],
  DESHYDRATATION: [['kWh_tMS', 'Énergie du procédé (hors pompes)', 'kWh/t MS', 35], ['densiteGateau', 'Densité du gâteau', 't/m³', 1.05]],
  BIOTHELYS: [['kWh_tMS', 'Énergie du procédé : agitation, chaudière (hors pompes)', 'kWh/t MS', 6]],
  EXELYS: [['kWh_tMS', 'Énergie du procédé : centrifugeuse (hors pompes)', 'kWh/t MS', 5]],
  DIGESTION_MESO: DIGESTER_FIELDS,
  DIGESTION_THERMO: DIGESTER_FIELDS,
};

export const RDT_POMPE = 0.4;
/** Champs des pompes d'un node, au format de OPEX_PARAMS. */
export const pumpFields = (label) => {
  const g = PUMPS[label] || [];
  if (!g.length) return [];
  return [['rdtPompe', tr('Rendement global des pompes'), '-', RDT_POMPE],
    ...g.flatMap(([id, lib, , nb, P, h]) => [[`${id}_nb`, tr('{0} — nombre', tr(lib)), 'u', nb], [`${id}_P`, tr('{0} — pression de refoulement', tr(lib)), 'mCE', P], [`${id}_h`, tr('{0} — durée de marche', tr(lib)), 'h/j', h]])];
};

// Pertes thermiques de l'enceinte, kWh/(m³·j), selon climat et isolation (wwtp, digestion.js)
const PERTES = { froid: { oui: 0.6, non: 3.72 }, tempere: { oui: 0.36, non: 2.2 }, chaud: { oui: 0.24, non: 1.44 } };
const W_AGIT_MECA = 7;   // W/m³
const BRASSAGE = 1.25;   // Nm³/h par m² de section
const SURPRESSEUR = 4;   // Wh/(Nm³·mCE)
const PCI_CH4 = 9.94;    // kWh/Nm³

export const opexDefaults = (label) => Object.fromEntries([...(OPEX_PARAMS[label] || []), ...pumpFields(label)].map(([k, , , d]) => [k, d]));

/** Catégories de coût, dans l'ordre d'affichage du tableau comparatif. */
export const CATS = [
  ['elec', 'Électricité'], ['chaleur', 'Chaleur digesteur'], ['vapeur', 'Vapeur d\'hydrolyse'], ['polymere', 'Polymère'],
  ['fecl3', 'FeCl3 (H2S)'], ['eau', 'Eau de dilution'], ['evacuation', 'Évacuation du gâteau'],
];

const fmtQ = (x) => (Math.abs(x) >= 100 ? x.toFixed(0) : x.toFixed(1));
const num = (v, d) => (v === '' || v === undefined || v === null || Number.isNaN(Number(v)) ? d : Number(v));

/**
 * OPEX d'un node à partir de son résultat.
 * @returns {{ lignes:Array, cout:number, recette:number, net:number, parCat:object, kWh:number, methane:number, gateau_t_j:number }}
 */
export function opexNode(label, result, userParams, prices = PRICE_DEFAULTS) {
  const out = { lignes: [], recetteLignes: [], cout: 0, recette: 0, net: 0, parCat: {}, kWh: 0, methane: 0, gateau_t_j: 0 };
  if (!result?.state) return out;
  const prm = { ...opexDefaults(label), ...(userParams || {}) };
  const up = result.upstream ? stripUp(result.upstream) : null;
  const d = result.details || {};
  const add = (cat, lib, q, unit, pu, puUnit) => {
    const eur = q * pu;
    out.lignes.push({ cat, lib, q, unit, pu, puUnit, eur });
    out.parCat[cat] = (out.parCat[cat] || 0) + eur;
    out.cout += eur;
  };
  const elec = (lib, kWh) => { out.kWh += kWh; add('elec', lib, kWh, 'kWh/j', prices.elec, '€/kWh'); };

  const msIn_t = (up?.state?.MS || 0) / 1000;
  // Pompages : kWh/j = V × 9,81 × H / (3600 × rendement)
  const Vin = String(label).startsWith('DIGESTION') ? (result.streams?.entree?.V ?? up?.state?.V ?? 0) : (up?.state?.V ?? 0);
  const Vout = result.state.V || 0;
  const rdtP = Math.max(0.05, num(prm.rdtPompe, RDT_POMPE));
  (PUMPS[label] || []).forEach(([id, lib, flow]) => {
    const V = flow === 'in' ? Vin : Vout;
    const nb = Math.max(1, num(prm[`${id}_nb`], 1)), P = num(prm[`${id}_P`], 0), h = Math.max(0.1, num(prm[`${id}_h`], 24));
    elec(`${tr(lib)} (${nb} × ${fmtQ(V / h / nb)} m³/h, ${P} mCE)`, (V * 9.81 * P) / (3600 * rdtP));
  });
  switch (label) {
    case 'MELANGE':
      break;
    case 'EPAISSISSEMENT':
    case 'DESHYDRATATION':
      elec(tr('Énergie du procédé'), num(prm.kWh_tMS, 0) * msIn_t);
      add('polymere', tr('Polymère'), d.polyMass_kg_j || 0, 'kg/j', prices.polymere, '€/kg');
      if (label === 'DESHYDRATATION') {
        out.gateau_t_j = result.state.V * num(prm.densiteGateau, 1.05);
        add('evacuation', tr('Évacuation du gâteau'), out.gateau_t_j, 't/j', prices.evacuation, '€/t');
      }
      break;
    case 'BIOTHELYS':
    case 'EXELYS':
      elec(tr('Énergie du procédé'), num(prm.kWh_tMS, 0) * msIn_t);
      add('vapeur', tr('Vapeur vive'), result.steam_m3_j || 0, 't/j', prices.vapeur, '€/t');
      break;
    case 'DIGESTION_MESO':
    case 'DIGESTION_THERMO': {
      const V = d.volDigesteur_m3 || 0;
      const nb = Math.max(1, num(prm.nbDig, 1)), H = Math.max(1, num(prm.hauteur, 10));
      // agitation
      if (prm.agitation === 'mecanique') elec(tr('Agitation mécanique'), (W_AGIT_MECA * V * 24) / 1000);
      else if (prm.agitation === 'recirculation') elec(tr('Agitation par recirculation de boue'), (num(prm.txRecirc, 5) * V * 9.81 * 5) / (3600 * rdtP));
      else {
        const section = V / H; // m² de section totale
        elec(tr('Agitation par recirculation de biogaz'), (SURPRESSEUR * BRASSAGE * section * (H + 2) * 24) / 1000);
      }
      // chaleur : pertes de l'enceinte + chauffage des boues
      const Tdig = d.T_dig ?? 36;
      const Tin = num(prm.Tentree, up?.hydrolysed ? 50 : 15);
      const rdtC = Math.max(0.1, num(prm.rdtChauffage, 0.85));
      const pertes = ((PERTES[prm.climat] || PERTES.tempere)[prm.isolation === 'non' ? 'non' : 'oui'] * V) / rdtC;
      const chauffage = Math.max(0, (Vin * 1000 * 4.18 * (Tdig - Tin)) / 3600) / rdtC;
      add('chaleur', tr('Chauffage {0} → {1} °C', Math.round(Tin), Math.round(Tdig)), chauffage, 'kWh th/j', prices.chaleur, '€/kWh');
      add('chaleur', tr("Pertes de l'enceinte ({0} dig. de {1} m³)", nb, fmtQ(V / nb)), pertes, 'kWh th/j', prices.chaleur, '€/kWh');
      add('fecl3', 'FeCl3', d.FeCl3_kg_j || 0, 'kg/j', prices.fecl3, '€/kg');
      add('eau', tr('Eau de dilution'), d.dilution_m3_j || 0, 'm³/j', prices.eau, '€/m³');
      // biogaz valorisé
      out.methane = d.biogas?.methane_Nm3_j || 0;
      const CH4 = out.methane * Math.min(1, Math.max(0, num(prm.partValorisee, 1)));
      const rec = (lib, q, unit, pu, puUnit) => { const eur = q * pu; out.recetteLignes.push({ lib, q, unit, pu, puUnit, eur }); out.recette += eur; };
      const besoin = chauffage + pertes;
      if (prm.valorisation === 'cogeneration') {
        const el = CH4 * PCI_CH4 * num(prm.rdtElecCogen, 0.38);
        const th = Math.min(besoin, CH4 * PCI_CH4 * num(prm.rdtThCogen, 0.45));
        rec(tr('Électricité de cogénération'), el, 'kWh/j', prices.elec, '€/kWh');
        rec(tr('Chaleur de cogénération valorisée (plafonnée au besoin)'), th, 'kWh th/j', prices.chaleur, '€/kWh');
      } else if (prm.valorisation === 'chaudiere') {
        rec(tr('Chaleur de chaudière biogaz valorisée (plafonnée au besoin)'), Math.min(besoin, CH4 * PCI_CH4 * num(prm.rdtChaudiere, 0.9)), 'kWh th/j', prices.chaleur, '€/kWh');
      } else if (prm.valorisation === 'injection') {
        rec(tr('CH4 vendu'), CH4, 'Nm³/j', prices.methane, '€/Nm³');
      }
      break;
    }
    default:
      break;
  }
  out.net = out.cout - out.recette;
  return out;
}

/** OPEX d'une ligne : somme des nodes calculés. `lines` provient de buildLines. */
export function opexLine(line, prices = PRICE_DEFAULTS) {
  const tot = { parCat: {}, cout: 0, recette: 0, net: 0, kWh: 0, methane: 0, gateau_t_j: 0, msIn_t_j: 0, nbCalcules: 0, nbNodes: line.nodes.length };
  line.nodes.forEach((n) => {
    const r = n.data?.result;
    if (!r?.state || String(r.producer) !== String(n.id)) return;
    tot.nbCalcules += 1;
    const o = opexNode(n.data.label, r, n.data.inputData?.opex, prices);
    Object.entries(o.parCat).forEach(([k, v]) => { tot.parCat[k] = (tot.parCat[k] || 0) + v; });
    ['cout', 'recette', 'net', 'kWh', 'methane', 'gateau_t_j'].forEach((k) => { tot[k] += o[k]; });
  });
  line.sources.forEach((n) => {
    if (n.data?.label === 'BOUE' && n.data.result?.state) tot.msIn_t_j += n.data.result.state.MS / 1000;
  });
  tot.eurParTMS = tot.msIn_t_j > 0 ? tot.net / tot.msIn_t_j : null;
  tot.kEurAn = (tot.net * 365) / 1000;
  return tot;
}

/** Somme de plusieurs lignes (colonne « Total »). */
export function sumOpex(list) {
  const t = { parCat: {}, cout: 0, recette: 0, net: 0, kWh: 0, methane: 0, gateau_t_j: 0, msIn_t_j: 0, nbCalcules: 0, nbNodes: 0 };
  list.forEach((o) => {
    Object.entries(o.parCat).forEach(([k, v]) => { t.parCat[k] = (t.parCat[k] || 0) + v; });
    ['cout', 'recette', 'net', 'kWh', 'methane', 'gateau_t_j', 'msIn_t_j', 'nbCalcules', 'nbNodes'].forEach((k) => { t[k] += o[k]; });
  });
  t.eurParTMS = t.msIn_t_j > 0 ? t.net / t.msIn_t_j : null;
  t.kEurAn = (t.net * 365) / 1000;
  return t;
}
