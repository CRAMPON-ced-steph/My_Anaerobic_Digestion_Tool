// Nodes ÉPAISSISSEMENT et DÉSHYDRATATION — port de Epaississement.cls (epaissir)
// et centrat.cls (centrat) de 131002_My_DigBil.
import { emptyState } from './sludgeState.js';

const ratio = (a, b) => (b !== 0 ? a / b : 0);

/**
 * @param {object} e  état d'entrée (extensifs)
 * @param {object} p  { rendMES (0-1), polyKgParT (kg/t MS), polyConc (g/L), selsPoly (g/L MMs), concSortie (g/L de MES) }
 * @returns {{ thick, centrate, aux }}
 */
export function thicken(e, p) {
  const rend = Number(p.rendMES);
  const polyConc = Number(p.polyConc) || 0;
  const Qadd = polyConc !== 0 ? ((Number(p.polyKgParT) || 0) * e.MS / 1000) / polyConc : 0; // m3/j de solution de polymère
  const Vtot = e.V + Qadd;
  const selsPrep = Qadd * (Number(p.selsPoly) || 0);
  const MMsEtPoly = e.MMs + selsPrep;

  const MES_ep = e.MES * rend;
  const conc = Number(p.concSortie) || 0;
  const Vep = conc !== 0 ? MES_ep / conc : 0;
  const f = Vtot !== 0 ? Vep / Vtot : 0; // fraction de la phase dissoute qui part avec la boue épaissie

  const t = emptyState();
  t.V = Vep;
  t.MES = MES_ep;
  t.MMs = Vtot !== 0 ? (Vep * MMsEtPoly) / Vtot : 0;
  t.DCOp = e.DCOp * rend;
  t.DCOs = e.DCOs * f;
  t.DCOsd = e.DCOsd * f;
  t.DCO = t.DCOp + t.DCOs;
  t.MVp = e.MVp * rend;
  t.MVs = e.MVs * f;
  t.MV = t.MVp + t.MVs;
  t.MS = t.MES + t.MMs + t.MVs;
  t.MMp = t.MES - t.MVp;

  t.Ns = e.Ns * f;
  t.NTKs = e.NTKs * f;
  t.NO3_NO2 = e.NO3_NO2 * f;
  t.NNH4 = e.NNH4 * f;
  t.Norgs = e.Norgs * f;
  t.Norgsh = e.Norgsh * f;
  t.Np = e.Np * rend;
  t.NGLtot = t.Np + t.Ns;

  t.Pp = e.Pp * rend;
  t.Ps = e.Ps * f;
  t.P = t.Pp + t.Ps;
  t.Sp = e.Sp * rend;
  t.Ss = e.Ss * f;
  t.S = t.Sp + t.Ss;

  // Centrat / filtrat (centrat.cls)
  const Vpoly = polyConc !== 0 ? ((Number(p.polyKgParT) || 0) * e.MS / 1000) / polyConc : 0;
  const MMSpoly = (Number(p.selsPoly) || 0) * Vpoly;
  const r = emptyState();
  r.V = e.V + Vpoly - t.V;
  r.MS = e.MS - t.MS + MMSpoly;
  r.MES = e.MES - t.MES;
  r.MV = e.MV - t.MV;
  r.MVp = e.MVp - t.MVp;
  r.MVs = e.MVs - t.MVs;
  r.MMs = e.MMs + MMSpoly - t.MMs;
  r.MMp = e.MMp - t.MMp;
  ['DCO', 'DCOs', 'DCOp', 'DCOsd', 'NGLtot', 'Ns', 'NTKs', 'NO3_NO2', 'NNH4', 'Norgs', 'Norgsh', 'Np', 'P', 'Ps', 'Pp', 'S', 'Ss', 'Sp']
    .forEach((k) => { r[k] = e[k] - t[k]; });

  return {
    thick: t,
    centrate: r,
    aux: {
      polyMass_kg_j: (Number(p.polyKgParT) || 0) * e.MS / 1000,
      polyVolume_m3_j: Qadd,
      polySalts_kg_j: selsPrep,
      captureMES: rend,
      siccite_g_L: ratio(t.MS, t.V),
    },
  };
}
