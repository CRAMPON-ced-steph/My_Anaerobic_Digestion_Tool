// État d'une boue — port du vecteur "Matrix" (57 lignes) de 131002_My_DigBil.
// Unités : débits en m3/j, flux en kg/j (DCO, MS, MV, N, P, S…), concentrations en g/L (= kg/m3).
//
// On ne stocke que les grandeurs extensives (flux). Les ratios (g/L) et les
// rapports « sur » (MV/MS, DCOp/MVp…) sont recalculés par `withRatios`.

export const EXT_KEYS = [
  'V',
  'MS', 'MES', 'MV', 'MVp', 'MVs', 'MMs', 'MMp',
  'DCO', 'DCOs', 'DCOp', 'DCOsd',
  'NGLtot', 'Ns', 'NTKs', 'NO3_NO2', 'NNH4', 'Norgs', 'Norgsh', 'Np',
  'P', 'Ps', 'Pp',
  'S', 'Ss', 'Sp',
];

export const emptyState = () => Object.fromEntries(EXT_KEYS.map((k) => [k, 0]));

const safeDiv = (a, b) => (b ? a / b : 0);

/** Ajoute les concentrations (g/L) et rapports dérivés à un état. */
export function withRatios(s) {
  const out = { ...s };
  const V = s.V;
  [
    'MS', 'MES', 'MV', 'MVp', 'MVs', 'MMs',
    'DCO', 'DCOs', 'DCOp', 'DCOsd',
    'NGLtot', 'Ns', 'NTKs', 'NO3_NO2', 'NNH4', 'Norgs', 'Norgsh', 'Np',
    'P', 'Ps', 'Pp', 'S', 'Ss', 'Sp',
  ].forEach((k) => { out[`c_${k}`] = safeDiv(s[k], V); });
  out.MVsurMS = safeDiv(s.MV, s.MS);
  out.MVpsurMES = safeDiv(s.MVp, s.MES);
  out.DCOssurMVs = safeDiv(s.DCOs, s.MVs);
  out.DCOpsurMVp = safeDiv(s.DCOp, s.MVp);
  out.NpsurMVp = safeDiv(s.Np, s.MVp);
  out.PpsurMVp = safeDiv(s.Pp, s.MVp);
  out.SpsurMVp = safeDiv(s.Sp, s.MVp);
  return out;
}

/** Retire les champs dérivés (on ne garde que l'extensif) — utile avant de stocker/propager. */
export function pureState(s) {
  return Object.fromEntries(EXT_KEYS.map((k) => [k, Number.isFinite(s?.[k]) ? s[k] : 0]));
}

/** Somme d'états (mélange). */
export function sumStates(list) {
  const r = emptyState();
  list.forEach((s) => EXT_KEYS.forEach((k) => { r[k] += s[k] || 0; }));
  return r;
}

/** Lignes d'affichage : [clé, libellé FR, libellé EN, unité du flux]. */
export const DISPLAY_ROWS = [
  ['MS', 'Matières sèches (MS)', 'Total solids (TS)'],
  ['MES', 'MES (particulaire)', 'Particulate solids (TSS)'],
  ['MV', 'Matières volatiles (MV)', 'Volatile solids (VS)'],
  ['MVp', 'MV particulaires', 'Particulate VS'],
  ['MVs', 'MV solubles', 'Soluble VS'],
  ['MMs', 'Sels dissous (MMs)', 'Dissolved salts'],
  ['DCO', 'DCO totale', 'Total COD'],
  ['DCOs', 'DCO soluble', 'Soluble COD'],
  ['DCOp', 'DCO particulaire', 'Particulate COD'],
  ['DCOsd', 'DCO soluble dure', 'Soluble hard COD'],
  ['NGLtot', 'N global', 'Total N'],
  ['Ns', 'N soluble', 'Soluble N'],
  ['NNH4', 'N-NH4', 'N-NH4'],
  ['Np', 'N particulaire', 'Particulate N'],
  ['P', 'P total', 'Total P'],
  ['Ps', 'P soluble', 'Soluble P'],
  ['Pp', 'P particulaire', 'Particulate P'],
  ['S', 'S total', 'Total S'],
  ['Ss', 'S soluble', 'Soluble S'],
  ['Sp', 'S particulaire', 'Particulate S'],
];
