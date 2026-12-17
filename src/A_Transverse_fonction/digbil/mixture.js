// Node BOUE — port de Melange.cls (MiseEnForme) + Mixture.cls (somme des boues).
import { emptyState, sumStates, pureState } from './sludgeState.js';

/**
 * @param {object} c  caractéristiques d'une boue (voir SLUDGE_PRESETS) + { MEST } flux de MES kg/j
 * @returns {{ state, Pfrac }}  état extensif + répartition du P particulaire (kg/j)
 */
export function sludgeFromInputs(c) {
  const s = emptyState();
  const MES = Number(c.MEST) || 0;
  const conc = Number(c.conc) || 0;
  const V = conc > 0 ? MES / conc : 0;

  s.V = V;
  s.MES = MES;
  s.MMs = (Number(c.MMs) || 0) * V;
  s.DCOs = (Number(c.DCOs) || 0) * V;
  s.DCOsd = (Number(c.DCOsd) || 0) * V;
  s.MVp = (Number(c.MVpsurMES) || 0) * MES;
  s.MVs = Number(c.DCOssurMVs) ? s.DCOs / Number(c.DCOssurMVs) : 0;
  s.MV = s.MVp + s.MVs;
  s.MMp = MES - s.MVp;
  s.DCOp = s.MVp * (Number(c.DCOpsurMVp) || 0);
  s.DCO = s.DCOp + s.DCOs;
  s.MS = MES + s.MMs + s.MVs;

  s.NTKs = (Number(c.NTKs) || 0) * V;
  s.NO3_NO2 = (Number(c.NO3) || 0) * V;
  s.NNH4 = 0;
  s.Ns = s.NTKs + s.NO3_NO2 + s.NNH4;
  s.Norgs = s.NTKs - s.NNH4;
  s.Norgsh = 0;
  s.Np = (Number(c.NsurMVp) || 0) * s.MVp;
  s.NGLtot = s.Ns + s.Np;

  s.Pp = (Number(c.PsurMVp) || 0) * s.MVp;
  s.Ps = (Number(c.Ps) || 0) * V;
  s.P = s.Pp + s.Ps;
  const fb = Number(c.fracPbio) || 0;
  const fp = Number(c.fracPphysico) || 0;
  const Pfrac = {
    primaire: s.Pp * (1 - fp - fb),
    physico: s.Pp * fp,
    surassimile: s.Pp * fb,
  };

  s.Sp = (Number(c.SsurMVp) || 0) * s.MVp;
  s.Ss = (Number(c.Ss) || 0) * V;
  s.S = s.Sp + s.Ss;
  return { state: s, Pfrac };
}

/**
 * Mélange de plusieurs boues (Mixture.cls).
 * @param {Array} list  [{ ...caractéristiques, MEST, type }]
 * @returns {{ state, Pfrac, typeWeights }} typeWeights : part de chaque type de boue (par MES)
 */
export function mixSludges(list) {
  const parts = list.filter((c) => (Number(c.MEST) || 0) > 0).map((c) => ({ c, r: sludgeFromInputs(c) }));
  const state = pureState(sumStates(parts.map((p) => p.r.state)));
  const Pfrac = { primaire: 0, physico: 0, surassimile: 0 };
  const w = {};
  const totMES = parts.reduce((a, p) => a + p.r.state.MES, 0);
  parts.forEach((p) => {
    Pfrac.primaire += p.r.Pfrac.primaire;
    Pfrac.physico += p.r.Pfrac.physico;
    Pfrac.surassimile += p.r.Pfrac.surassimile;
    w[p.c.type] = (w[p.c.type] || 0) + (totMES ? p.r.state.MES / totMES : 0);
  });
  return { state, Pfrac, typeWeights: w };
}
