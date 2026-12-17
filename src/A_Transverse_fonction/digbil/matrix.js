// Vecteur « Matrix » (57 lignes) de 131002_My_DigBil : numérotation du classeur conservée.
// Chaque ligne : [n°, nom VBA, libellé, unité, fonction(s, h) → nombre | null].
// `s` = état de la boue avec ratios (`withRatios`) ; null = ligne d'entrée du classeur que le modèle ne porte pas.
// Les lignes « _h » (sortie d'hydrolyse dans le VBA) reprennent ici les valeurs du flux affiché.
import { withRatios, pureState } from './sludgeState.js';

const pct = (v) => v * 100;

export const MATRIX_ROWS = [
  [1, 'RatioBoue', 'Part de la boue dans le mélange', '-', null],
  [2, 'MS_h', 'Matières sèches', 'kg/j', (s) => s.MS],
  [3, 'Ratio_MS_h', 'Concentration en matières sèches', 'g/L', (s) => s.c_MS],
  [4, 'MES_h', 'MES (particulaire)', 'kg/j', (s) => s.MES],
  [5, 'MEST', 'Flux de matières sèches particulaires', 'kg/j', (s) => s.MES],
  [6, 'VolumeJour', 'Volume', 'm³/j', (s) => s.V],
  [7, 'densiteMEST', 'Matière sèche particulaire', 'g/L', (s) => s.c_MES],
  [8, 'MVssurMEST', 'MV particulaires / MES', '%', (s) => pct(s.MVpsurMES)],
  [9, 'DCOs', 'DCO soluble', 'g/L', (s) => s.c_DCOs],
  [10, 'DCOsd', 'DCO soluble dure', 'g/L', (s) => s.c_DCOsd],
  [11, 'DBOs', 'DBO soluble', 'g/L', null],
  [12, 'DCOpsurMVS', 'DCO des MV particulaires', 'gDCO/gMV', (s) => s.DCOpsurMVp],
  [13, 'DCOssurMVS', 'DCO des MV solubles', 'gDCO/gMV', (s) => s.DCOssurMVs],
  [14, 'DCOsBiodegsurDBOs', 'DCO soluble biodégradable / DBO soluble', '-', null],
  [15, 'NsurMVp', 'N dans les MV particulaires', '%', (s) => pct(s.NpsurMVp)],
  [16, 'Ratio_NTKs', 'Azote Kjeldahl dissous', 'g/L', (s) => s.c_NTKs],
  [17, 'Ratio_NO3_NO2', 'Nitrates + nitrites', 'g/L', (s) => s.c_NO3_NO2],
  [18, 'PsurMVp', 'P dans les MV particulaires', '%', (s) => pct(s.PpsurMVp)],
  [19, 'Ratio_Ps', 'P soluble (orthophosphates)', 'g/L', (s) => s.c_Ps],
  [20, 'Fraction_Surralimente', 'Fraction de P biologique surassimilé', '-', null],
  [21, 'Fraction_Physico', 'Fraction de P physico-chimique', '-', null],
  [22, 'SsurMVp', 'S dans les MV particulaires', '%', (s) => pct(s.SpsurMVp)],
  [23, 'Ratio_Ss', 'Soufre soluble', 'g/L', (s) => s.c_Ss],
  [24, 'Ratio_MMs', 'Sels dissous (MMs)', 'g/L', (s) => s.c_MMs],
  [25, 'Ratio_DCOsd_h', 'DCO soluble dure', 'g/L', (s) => s.c_DCOsd],
  [26, 'RatioFibre', 'Part de fibres', '-', null],
  [27, 'RatioLipide', 'Part de lipides', '-', null],
  [28, 'RatioGlucide', 'Part de glucides', '-', null],
  [29, 'RatioProtide', 'Part de protides', '-', null],
  [30, 'NNH4_h', 'N-NH4', 'kg/j', (s) => s.NNH4],
  [31, 'ReductionMV', 'Réduction des MV (asymptotique)', '-', null],
  [32, 'Norgsh_h', 'N organique soluble hydrolysable', 'kg/j', (s) => s.Norgsh],
  [33, 'NpsurMVp_h', 'N particulaire / MV particulaires', '%', (s) => pct(s.NpsurMVp)],
  [34, 'Np_h', 'N particulaire', 'kg/j', (s) => s.Np],
  [35, 'Ratio_NGLtot_h', 'N global', 'g/L', (s) => s.c_NGLtot],
  [36, 'Ratio_Ns_h', 'N soluble', 'g/L', (s) => s.c_Ns],
  [37, 'Ratio_NTKs_h', 'Azote Kjeldahl dissous', 'g/L', (s) => s.c_NTKs],
  [38, 'Ratio_NO3_NO2_h', 'Nitrates + nitrites', 'g/L', (s) => s.c_NO3_NO2],
  [39, 'Ratio_NNH4_h', 'N-NH4', 'g/L', (s) => s.c_NNH4],
  [40, 'Ratio_Norgs_h', 'N organique soluble', 'g/L', (s) => s.c_Norgs],
  [41, 'Ratio_Norgsh_h', 'N organique soluble hydrolysable', 'g/L', (s) => s.c_Norgsh],
  [42, 'Ratio_Np_h', 'N particulaire', 'g/L', (s) => s.c_Np],
  [43, 'P_h', 'P total', 'kg/j', (s) => s.P],
  [44, 'Ps_h', 'P soluble', 'kg/j', (s) => s.Ps],
  [45, 'Pp_h', 'P particulaire', 'kg/j', (s) => s.Pp],
  [46, 'Ratio_P_h', 'P total', 'g/L', (s) => s.c_P],
  [47, 'Ratio_Ps_h', 'P soluble', 'g/L', (s) => s.c_Ps],
  [48, 'Ratio_Pp_h', 'P particulaire', 'g/L', (s) => s.c_Pp],
  [49, 'PpsurMVp_h', 'P particulaire / MV particulaires', '%', (s) => pct(s.PpsurMVp)],
  [50, 'S_h', 'S total', 'kg/j', (s) => s.S],
  [51, 'Ss_h', 'S soluble', 'kg/j', (s) => s.Ss],
  [52, 'Sp_h', 'S particulaire', 'kg/j', (s) => s.Sp],
  [53, 'Ratio_S_h', 'S total', 'g/L', (s) => s.c_S],
  [54, 'Ratio_Ss_h', 'S soluble', 'g/L', (s) => s.c_Ss],
  [55, 'Ratio_Sp_h', 'S particulaire', 'g/L', (s) => s.c_Sp],
  [56, 'SpsurMVp_h', 'S particulaire / MV particulaires', '%', (s) => pct(s.SpsurMVp)],
  [57, 'MMp_h', 'Matières minérales particulaires', 'kg/j', (s) => s.MMp],
];

/** Les 57 valeurs (null si non portée par le modèle) d'un état de boue, dans l'ordre de la matrice. */
export function matrixOf(state) {
  if (!state || !Number.isFinite(state.V)) return null;
  const s = withRatios(pureState(state));
  return MATRIX_ROWS.map(([, , , , f]) => {
    if (!f) return null;
    const v = f(s);
    return Number.isFinite(v) ? v : null;
  });
}

const STREAM_LABELS = { centrat: 'centrat', entree: 'entrée digesteur' };

/**
 * Colonnes du tableau combiné : une par node calculé (flux de sortie), plus ses flux secondaires
 * (centrat, entrée du digesteur). Regroupées par ligne de process.
 * @param lines résultat de buildLines
 */
export function matrixColumns(lines, lineLabel, nameOf = (l) => l) {
  return lines.map((line) => {
    const cols = [];
    line.nodes.forEach((n) => {
      const r = n.data?.result;
      if (!r || String(r.producer) !== String(n.id) || !r.state) return;
      const base = `${nameOf(n.data.label)} (${n.id})`;
      const main = matrixOf(r.state);
      if (main) cols.push({ id: n.id, title: base, values: main });
      Object.entries(r.streams || {}).forEach(([k, st]) => {
        const m = matrixOf(st);
        if (m) cols.push({ id: `${n.id}-${k}`, title: `${base} – ${STREAM_LABELS[k] || k}`, values: m, secondary: true });
      });
    });
    return { name: lineLabel(line), cols };
  }).filter((g) => g.cols.length);
}
