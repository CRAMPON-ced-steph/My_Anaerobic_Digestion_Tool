// Modèles de calcul purs des nodes de digestion anaérobie.
// Utilisés par les pages (affichage) et par le bouton « Calc. All » (calcul sans ouvrir les pages).
import { buildResult, stripUp } from './result.js';
import { SLUDGE_PRESETS } from './sludgeTypes.js';
import { mixSludges, sludgeFromInputs } from './mixture.js';
import { pureState, sumStates } from './sludgeState.js';
import { thicken } from './thickening.js';
import { runBioThelys, runExelys } from './reactors.js';
import { hydrolyse, weightedVeri } from './hydrolysis.js';
import { digest, DIGESTER_DEFAULTS } from './digestion.js';

export const NODE_LABELS = ['BOUE', 'EPAISSISSEMENT', 'MELANGE', 'BIOTHELYS', 'EXELYS', 'DIGESTION_MESO', 'DIGESTION_THERMO', 'DESHYDRATATION'];

const emptySludge = () => ({ active: false, preset: 'Primaire', ...SLUDGE_PRESETS.Primaire, MEST: 0 });

export const NODE_DEFAULTS = {
  BOUE: {
    sludges: [
      { active: true, preset: 'Primaire', ...SLUDGE_PRESETS.Primaire, MEST: 1727 },
      emptySludge(), emptySludge(), emptySludge(),
    ],
  },
  EPAISSISSEMENT: { rendMES: 100, concSortie: 230, polyKgParT: 1, polyConc: 1.5, selsPoly: 0.4 },
  DESHYDRATATION: { rendMES: 95, concSortie: 290, polyKgParT: 5, polyConc: 1.5, selsPoly: 0.4 },
  MELANGE: {},
  BIOTHELYS: {
    autoSize: true, NbLigne: 3, NbReacteur: 3, DureeCycle: 22, DiamInt: 1350, TboueInit: 12, TboueFinal: 165,
    Tvapeur: 190, pertes: 5, talon: 10, depressurisation: false, phases: [15, 20, 55, 35, 20, 15, 5],
  },
  EXELYS: { autoSize: true, NbReacteur: 1, DiamInt: 250, Longueur: 12, DureeCycle: 22, TboueInit: 20, TboueFinal: 165, pertes: 5, PressionVap: 13 },
  DIGESTION_MESO: DIGESTER_DEFAULTS.mesophile,
  DIGESTION_THERMO: DIGESTER_DEFAULTS.thermophile,
};

export const defaultParams = (label) => JSON.parse(JSON.stringify(NODE_DEFAULTS[label] || {}));

const KNOWN = new Set(NODE_LABELS);
export const isSludgeNode = (label) => KNOWN.has(label);

/**
 * Calcule un node.
 * @param {string} label  label du node
 * @param {string} nodeId id du node (stocké comme `producer`)
 * @param {object} p      paramètres (defaults + inputData)
 * @param {Array}  ups    résultats amont (un par lien entrant)
 * @returns {{ ok:boolean, result?:object, view:object, message?:string }}
 */
export function computeNode(label, nodeId, p, ups = []) {
  const up = ups[0] || null;
  const needUp = label !== 'BOUE' && label !== 'MELANGE';
  if (needUp && !up?.state) return { ok: false, view: {}, message: 'Aucune boue en entrée' };

  switch (label) {
    case 'BOUE': {
      const mix = mixSludges((p.sludges || []).filter((s) => s.active));
      const perSludge = (p.sludges || []).map((s) => (s.active && s.MEST > 0 ? pureState(sludgeFromInputs(s).state) : null));
      const ok = mix.state.V > 0;
      return {
        ok, view: { mix, perSludge }, message: ok ? undefined : 'Aucune boue active',
        result: ok ? buildResult({
          nodeId, label, upstream: null, state: mix.state,
          extra: { Pfrac: mix.Pfrac, typeWeights: mix.typeWeights, hydrolysed: false, steam_m3_j: 0 },
        }) : undefined,
      };
    }
    case 'EPAISSISSEMENT':
    case 'DESHYDRATATION': {
      const res = thicken(up.state, { ...p, rendMES: p.rendMES / 100 });
      return {
        ok: true, view: { res, up },
        result: buildResult({ nodeId, label, upstream: up, state: res.thick, extra: { streams: { centrat: res.centrate }, details: res.aux } }),
      };
    }
    case 'MELANGE': {
      const list = ups.filter((u) => u?.state && u.state.V > 0);
      if (!list.length) return { ok: false, view: { list }, message: 'Aucun flux amont calculé' };
      const state = pureState(sumStates(list.map((u) => u.state)));
      const Pfrac = { primaire: 0, physico: 0, surassimile: 0 };
      const typeWeights = {};
      list.forEach((u) => {
        Object.keys(Pfrac).forEach((k) => { Pfrac[k] += u.Pfrac?.[k] || 0; });
        Object.entries(u.typeWeights || {}).forEach(([t, w]) => {
          typeWeights[t] = (typeWeights[t] || 0) + (state.MES ? (u.state.MES / state.MES) * w : 0);
        });
      });
      const nbHyd = list.filter((u) => u.hydrolysed).length;
      const streams = Object.fromEntries(list.map((u, i) => [`Flux ${i + 1} (${u.stage || '?'})`, u.state]));
      return {
        ok: true, view: { list, mixedHydrolysis: nbHyd > 0 && nbHyd < list.length },
        result: {
          kind: 'sludge', producer: nodeId, stage: label, upstream: null, upstreams: list.map(stripUp),
          state, Pfrac, typeWeights, hydrolysed: nbHyd === list.length, steam_m3_j: list.reduce((a, u) => a + (u.steam_m3_j || 0), 0),
          streams, details: { nbFlux: list.length },
        },
      };
    }
    case 'BIOTHELYS': {
      let reactor = null;
      try { reactor = runBioThelys(up.state, { ...p, pertes: p.pertes / 100, talon: p.talon / 100 }); } catch { reactor = null; }
      const h = hydrolyse(up.state, weightedVeri(up.typeWeights));
      if (!reactor) return { ok: false, view: { reactor, h, up }, message: 'Le bilan du réacteur ne converge pas' };
      return {
        ok: true, view: { reactor, h, up },
        result: buildResult({ nodeId, label, upstream: up, state: h, extra: { hydrolysed: true, steam_m3_j: reactor.Masse_vapeur_t_j, details: reactor } }),
      };
    }
    case 'EXELYS': {
      const reactor = runExelys(up.state, { ...p, pertes: p.pertes / 100 });
      const h = hydrolyse(up.state, weightedVeri(up.typeWeights));
      return {
        ok: true, view: { reactor, h, up },
        result: buildResult({ nodeId, label, upstream: up, state: h, extra: { hydrolysed: true, steam_m3_j: reactor.Masse_vapeur_t_j, details: reactor } }),
      };
    }
    case 'DIGESTION_MESO':
    case 'DIGESTION_THERMO': {
      const type = label === 'DIGESTION_THERMO' ? 'thermophile' : 'mesophile';
      const res = digest(up.state, { type, hydrolysed: !!up.hydrolysed, typeWeights: up.typeWeights, Pfrac: up.Pfrac, steam_m3_j: up.steam_m3_j }, p);
      return {
        ok: true, view: { res, up, type },
        result: buildResult({
          nodeId, label, upstream: up, state: res.out,
          extra: {
            hydrolysed: false, steam_m3_j: 0,
            details: {
              biogas: res.biogas, volDigesteur_m3: res.volDigesteur_m3, dilution_m3_j: res.dilutionWater_m3_j, solMV: res.solMV,
              reducMS: res.reducMS, reducMVp: res.reducMVp, reducDCO: res.reducDCO, FeCl3_kg_j: res.biogas.FeCl3_kg_j, T_dig: p.tDefaut,
            },
            streams: { entree: res.in },
          },
        }),
      };
    }
    default:
      return { ok: false, view: {}, message: 'Node inconnu' };
  }
}
