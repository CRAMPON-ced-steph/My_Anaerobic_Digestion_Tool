// Digestion anaérobie — port de DigestionEntree / DigestionSortie_1solubilisation /
// _2psp / _3gazeuse / ELD (boucle de convergence) de 131002_My_DigBil.xlsm.
import { emptyState } from './sludgeState.js';
import { mvSolDefault } from './sludgeTypes.js';

export const RATIO_CH4_DCO = 0.3454219754078429; // Nm3 CH4 / kg DCO dégradée — feuille « (stoechio) » L18

export const DIGESTER_DEFAULTS = {
  thermophile: {
    pH: 7.5, tDefaut: 56, dureeDefaut: 12, tForcee: 36, dureeForcee: 15, gainMax: 0.7,
    ratioDCOMVsolu: 1.55, DCOMVbiomasse: 1.42, fracNbiomasse: 0.06, partNprecipitable: 0.33,
    fracSprecipite: 0.19, ppmH2S: 90, kgFeCl3parkgS: 7, pctNnonAmmoniacal: 0.05, pctNsolDur: 0.01,
    pctCH4: 0.63, pctN2: 0.005, dilution: false, concApresDilution: 100,
    forcageSolMV: false, valeurForcageSolMV: 0.5,
  },
  mesophile: {
    pH: 7.5, tDefaut: 36, dureeDefaut: 30, tForcee: 36, dureeForcee: 15, gainMax: 0.7,
    ratioDCOMVsolu: 1.55, DCOMVbiomasse: 1.42, fracNbiomasse: 0.06, partNprecipitable: 0.3,
    fracSprecipite: 0.3, ppmH2S: 120, kgFeCl3parkgS: 7, pctNnonAmmoniacal: 0.05, pctNsolDur: 0.01,
    pctCH4: 0.63, pctN2: 0.005, dilution: true, concApresDilution: 120,
    forcageSolMV: false, valeurForcageSolMV: 0.5,
  },
};

/** Coefficient de température de la solubilisation (C_solubilisation / DigestionSortie_1). */
export function coeffTemp(Tforcee, Tinit) {
  let c = 1;
  if (Tforcee < 0) c = 0;
  if (Tforcee < 35) c = Tinit / 35;
  if (Tforcee >= 35 && Tforcee < 38) c = 1;
  if (Tforcee >= 38 && Tforcee < 45) c = -Tinit / 14 + 3 + 5 / 7;
  if (Tforcee >= 45 && Tforcee < 55) c = (5 / 91) * Tinit - 1.975;
  if (Tforcee >= 55 && Tforcee < 58) c = 1.05;
  if (Tforcee >= 58 && Tforcee < 80) c = -Tinit / 21 + 3 + 9 / 11;
  return c;
}

const sd = (a, b) => (b ? a / b : 0);

/** Une passe : entrée digesteur → solubilisation → précipitation → phase gazeuse. */
function onePass(din, Pfrac, prm, ctx, ratioDCOMVsolu, fracP, fracS) {
  const { hydrolysed, type, solMVdef } = ctx;
  const thermo = type === 'thermophile';

  // ── 1. Solubilisation ────────────────────────────────────────────────────
  const Tinit = prm.tDefaut;
  const Tf = prm.tForcee === '' || prm.tForcee == null ? Tinit : Number(prm.tForcee);
  const Df = prm.dureeForcee === '' || prm.dureeForcee == null ? prm.dureeDefaut : Number(prm.dureeForcee);
  const solMV = prm.forcageSolMV ? Number(prm.valeurForcageSolMV) : solMVdef;
  const pMMp = thermo ? 0.12 : (hydrolysed ? 0.1 : 0.08);
  const coeffT = coeffTemp(Tf, Tinit);
  const r = Df / prm.dureeDefaut;
  const coeffSejour = (1.25 * r ** prm.gainMax) / (r ** prm.gainMax + 0.25);
  const facteurCorr = coeffSejour * coeffT;
  const sol = Math.min(solMV * facteurCorr, 0.99);

  const s = emptyState();
  s.V = din.V;
  s.MS = din.MS;
  const MVpSolubilise = din.MVp * sol;
  s.MVs = din.MVs + MVpSolubilise;
  s.MVp = din.MVp - MVpSolubilise;
  s.MV = s.MVs + s.MVp;
  s.MMs = din.MMs + (din.MES - din.MVp) * pMMp;
  s.MMp = din.MMp - din.MMp * pMMp;
  s.MES = s.MS - s.MVs - s.MMs;
  s.DCO = din.DCO;
  s.DCOs = din.DCOs + MVpSolubilise * ratioDCOMVsolu;
  s.DCOp = s.DCO - s.DCOs;
  s.DCOsd = din.DCOsd;
  s.Ns = din.Ns + (din.NGLtot - din.Ns) * sol;
  s.NO3_NO2 = din.NO3_NO2;
  s.NTKs = s.Ns - s.NO3_NO2;
  s.Np = din.Np * (1 - sol);
  s.NGLtot = s.Ns + s.Np;
  s.NNH4 = din.NNH4; s.Norgs = din.Norgs; s.Norgsh = din.Norgsh;
  s.P = din.P;
  s.Ps = din.Pp * sol + din.Ps;
  s.Pp = s.P - s.Ps;
  s.Ss = din.Ss + din.Sp * sol;
  s.Sp = din.Sp * (1 - sol);
  s.S = s.Ss + s.Sp;

  // ── 2. Précipitation / anabolisme ────────────────────────────────────────
  const pctAna = hydrolysed ? 0.08 : (thermo ? 0.09 : 0.1);
  const DCOana = (s.DCOs - s.DCOsd) * pctAna;
  const MVpBiomasse = DCOana / prm.DCOMVbiomasse;
  // NB VBA : le terme « surassimilé » est écrit « Pp_e_surramilimente_total » (variable non déclarée = 0).
  // Le P bio-surassimilé n'est donc PAS compté dans le P soluble après précipitation. Reproduit à l'identique.
  const PsApresPrecip = Pfrac.primaire + Pfrac.physico;
  const Pprecipite = s.Ps - PsApresPrecip;
  const Nprecipite = fracP * Pprecipite * (14 / 30.974);
  const NdansBiomasse = MVpBiomasse * prm.fracNbiomasse;
  const Sprecipite = fracS * s.Ss;
  const coions = (40 / 31) * Pprecipite + (160 / 2 / 32) * Sprecipite;

  const q = emptyState();
  q.V = s.V; q.MS = s.MS; q.MV = s.MV;
  q.MVp = s.MVp + MVpBiomasse;
  q.MVs = q.MV - q.MVp;
  q.MMs = s.MMs - coions;
  q.MES = q.MS - q.MVs - q.MMs;
  q.MMp = s.MMp;
  q.DCO = s.DCO;
  q.DCOs = s.DCOs - DCOana;
  q.DCOp = q.DCO - q.DCOs;
  q.DCOsd = s.DCOsd;
  q.NGLtot = s.NGLtot;
  q.Ns = s.Ns - Nprecipite - NdansBiomasse;
  q.NO3_NO2 = s.NO3_NO2;
  q.NTKs = q.Ns - q.NO3_NO2;
  q.NNH4 = s.NNH4; q.Norgs = s.Norgs; q.Norgsh = s.Norgsh;
  q.Np = q.NGLtot - q.Ns;
  q.P = s.P; q.Ps = PsApresPrecip; q.Pp = q.P - q.Ps;
  q.Ss = (1 - fracS) * s.Ss;
  q.Sp = s.Ss * fracS + s.Sp;
  q.S = q.Sp + q.Ss;

  // ── 3. Phase gazeuse ─────────────────────────────────────────────────────
  let pctMeth = thermo ? 0.9 : 0.96;
  pctMeth = Math.min(0.98, Math.max(0.75, pctMeth * coeffSejour)); // Corr_pre_h = 1 (BioThelys/Exelys/Aucun)
  const DCOgaz = pctMeth * (q.DCOs - q.DCOsd);
  let pctDure;
  if (hydrolysed) {
    // VBA : DCOs_digerable = DCOs_psp − Frac_DCO_sol_methanise(non déclarée = 0) − DCOsd_psp
    const DCOsDigerable = q.DCOs - q.DCOsd;
    pctDure = sd(q.DCOsd, q.DCOsd + DCOsDigerable);
  } else {
    pctDure = thermo ? 0.72 : 0.7;
  }
  const partCH4 = prm.pctCH4; const partN2 = prm.pctN2; const partCO2 = 1 - partCH4 - partN2;
  const Vmethane = RATIO_CH4_DCO * DCOgaz;
  const rhogas = (partCH4 * 16) / 22.4 + (partCO2 * 44) / 22.4 + (partN2 * 28) / 22.4;
  const Vbiogaz = Vmethane / partCH4;
  const Mbiogaz = Vbiogaz * rhogas;
  const N2gaz = partN2 * (Vbiogaz / q.V) * (28 / 22.4);
  const MN2 = N2gaz * q.V;

  const Henry = (1 / (12.44 * Tf + 246.18) / 18) * 1000;
  const denom = (1 + 10 ** (prm.pH - 7)) * Henry * 1e-6 + (Vbiogaz / q.V) * 1e-6 / 22.4;
  const Vdout = q.V - Mbiogaz / 1000;
  const totalS2Final = q.Ss / 32 / q.V; // Ratio_S_biogaz_S_sol non défini dans le VBA (=0) → Ss inchangé
  const H2Sprev = denom ? totalS2Final / denom : 0;
  const concH2S = Math.min(H2Sprev * 1.51, 1600 / (10 ** 0.88 + 0.5));
  const kgH2S = (Vbiogaz * concH2S * 1e-6 * 32) / 34;
  const ratioKgS = q.Ss === 0 || totalS2Final === 0 ? 0 : (kgH2S / q.Ss) * (q.Ss / 32 / q.V) / totalS2Final;
  const SsRest = q.Ss / (1 + ratioKgS);
  const ppmRes = (prm.ppmH2S * Vbiogaz * 1e-6 * 32) / 34;
  const concSliq = ratioKgS !== 0 ? ppmRes / ratioKgS : 0;
  const FeCl3 = prm.kgFeCl3parkgS * (SsRest - concSliq);

  const o = emptyState();
  o.V = Vdout;
  o.MES = q.MES;
  o.MV = q.MV - Mbiogaz;
  o.MVp = q.MVp;
  o.MVs = o.MV - o.MVp;
  o.MMs = q.MMs;
  o.MS = o.MES + o.MVs + o.MMs;
  o.MMp = q.MMp;
  o.DCOs = (q.DCOs - q.DCOsd) * (1 - pctMeth) + q.DCOsd;
  o.DCOp = q.DCOp;
  o.DCO = o.DCOs + o.DCOp;
  o.DCOsd = (o.DCOs - q.DCOsd) * pctDure + q.DCOsd;
  o.NGLtot = q.NGLtot - MN2 * 2;
  o.Np = q.Np;
  o.Ns = o.NGLtot - o.Np;
  o.NO3_NO2 = q.NO3_NO2;
  o.NTKs = o.Ns - o.NO3_NO2;
  o.Norgs = o.NTKs * prm.pctNnonAmmoniacal;
  o.NNH4 = o.NTKs - o.Norgs;
  o.Norgsh = q.Norgsh + o.NTKs * prm.pctNsolDur;
  o.P = q.P; o.Ps = q.Ps; o.Pp = q.Pp;
  o.S = q.S - kgH2S;
  o.Ss = SsRest;
  o.Sp = o.S - o.Ss;

  return {
    sol: s, psp: q, out: o, solMV: sol, facteurCorr, coeffSejour, coeffT,
    biogas: {
      volume_Nm3_j: Vbiogaz, masse_kg_j: Mbiogaz, DCOmethanisee_kg_j: DCOgaz, methane_Nm3_j: Vmethane,
      N2gazeifie_kg_j: MN2, H2S_kg_j: kgH2S, H2S_ppm: concH2S, FeCl3_kg_j: FeCl3,
      prodSpec_Nm3_kg: sd(Vbiogaz, Mbiogaz), reducMV: sd(Mbiogaz, q.MV), pctCH4: partCH4,
      pctCO2: partCO2, pctN2: partN2, pctMethanise: pctMeth,
    },
    MVpBiomasse, Pprecipite, Nprecipite, Sprecipite, DCOana,
  };
}

/**
 * Digestion complète.
 * @param {object} h  état hydrolysé (ou épaissi si pas d'hydrolyse)
 * @param {object} ctx { type:'mesophile'|'thermophile', hydrolysed, typeWeights, Pfrac, steam_m3_j }
 * @param {object} prm paramètres digesteur (DIGESTER_DEFAULTS)
 */
export function digest(h, ctx, prm) {
  const steam = ctx.steam_m3_j || 0;
  const Qdil = prm.dilution ? h.MS / prm.concApresDilution - h.V - steam : 0;
  const din = { ...h, V: h.V + Qdil + steam };

  // MV solubilisable par défaut = moyenne des types de boue pondérée par leur MES (MV_def)
  let solMVdef = 0; let tot = 0;
  Object.entries(ctx.typeWeights || {}).forEach(([t, w]) => { solMVdef += w * mvSolDefault(t, ctx.hydrolysed); tot += w; });
  solMVdef = tot ? solMVdef / tot : mvSolDefault('autre', ctx.hydrolysed);

  // Boucle de convergence de ELD.cls (max 150 itérations)
  let ratioDCO = prm.ratioDCOMVsolu;
  let fracP = prm.partNprecipitable;
  let fracS = prm.fracSprecipite;
  let res = null;
  for (let i = 1; i <= 150; i += 1) {
    res = onePass(din, ctx.Pfrac || { primaire: 0, physico: 0, surassimile: 0 }, prm, { ...ctx, solMVdef }, ratioDCO, fracP, fracS);
    if (res.out.MVs < 0 || res.psp.DCOp < 0) {
      if (i === 1) ratioDCO = 2;
      ratioDCO -= 0.01;
    } else if (res.out.MMs < 0) {
      fracP -= 0.01; fracS -= 0.01;
    } else break;
  }
  const volDigesteur = din.V * (prm.dureeForcee === '' || prm.dureeForcee == null ? prm.dureeDefaut : Number(prm.dureeForcee));
  return {
    in: din, ...res, dilutionWater_m3_j: Qdil, volDigesteur_m3: volDigesteur,
    reducMS: sd(din.MS - res.out.MS, din.MS),
    reducMVp: sd(din.MVp - res.out.MVp, din.MVp),
    reducDCO: sd(din.DCO - res.out.DCO, din.DCO),
    convergence: { ratioDCOMVsolu: ratioDCO, partNprecipitable: fracP, fracSprecipite: fracS },
  };
}
