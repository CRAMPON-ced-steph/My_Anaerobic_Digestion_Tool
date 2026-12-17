// Hydrolyse thermique — port de Hydrolyse.cls (HydroTh), configs BioThelys / Exelys.
import { SLUDGE_TYPES, VERI_KEYS } from './sludgeTypes.js';
import { emptyState } from './sludgeState.js';

/** Paramètres VERI pondérés par la part de MES de chaque type de boue du mélange. */
export function weightedVeri(typeWeights) {
  const out = Object.fromEntries(VERI_KEYS.map((k) => [k, 0]));
  let tot = 0;
  Object.entries(typeWeights || {}).forEach(([t, w]) => {
    const v = SLUDGE_TYPES[t] || SLUDGE_TYPES.autre;
    VERI_KEYS.forEach((k) => { out[k] += w * v[k]; });
    tot += w;
  });
  if (tot > 0 && Math.abs(tot - 1) > 1e-9) VERI_KEYS.forEach((k) => { out[k] /= tot; });
  return out;
}

/**
 * @param {object} e  état épaissi (extensifs)
 * @param {object} veri  paramètres VERI (weightedVeri)
 * @returns {object} état hydrolysé (V inchangé ; la condensation vapeur est ajoutée à l'entrée du digesteur)
 */
export function hydrolyse(e, veri) {
  const h = emptyState();
  h.V = e.V;
  h.MS = e.MS;
  h.MES = e.MES * (1 - veri.solMES);
  h.MV = e.MV;
  h.MVp = e.MVp * (1 - veri.solMV);
  h.MVs = e.MVs + e.MVp * veri.solMV;
  h.MMs = h.MS - h.MES - h.MVs;
  h.MMp = e.MES - e.MVp; // le VBA conserve MMp d'entrée (facteur Pveri(13) commenté)

  h.DCO = e.DCO;
  h.DCOp = e.DCOp * (1 - veri.solDCO);
  h.DCOs = h.DCO - h.DCOp;
  h.DCOsd = e.DCOsd + (h.DCOs - e.DCOs) * veri.DCOsolDur;

  h.NGLtot = e.NGLtot;
  h.Np = e.Np * (1 - veri.solN);
  h.Ns = h.NGLtot - h.Np;
  h.NO3_NO2 = e.NO3_NO2;
  h.NTKs = h.Ns - h.NO3_NO2;
  h.NNH4 = (h.NTKs - e.NTKs) * veri.ntkNH4 + e.NNH4;
  h.Norgs = h.NTKs - h.NNH4;
  h.Norgsh = e.Norgsh + (h.Norgs - e.Norgs) * veri.NorgSolDur;

  h.P = e.P;
  h.Pp = e.Pp * (1 - veri.ptPO4);
  h.Ps = h.P - h.Pp;

  h.S = e.S;
  h.Sp = e.Sp; // BioThelys/Exelys : Pveri(15,1) = 0 → pas de solubilisation du S
  h.Ss = h.S - h.Sp;
  return h;
}
