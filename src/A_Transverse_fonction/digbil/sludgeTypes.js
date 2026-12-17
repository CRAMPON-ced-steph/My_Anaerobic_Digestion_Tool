// Types de boues et paramètres d'essais VERI — issus de la feuille « P-Input » (Q5:AG17)
// et de C_solubilisation.bas de 131002_My_DigBil.xlsm.

// Ordre des paramètres VERI (lignes 7 à 17 de P-Input) :
//  solMV, solMES, solDCO, solN, ntkNH4, ptPO4, NorgPartDur, NorgSolDur, DCOpartDur, DCOsolDur, MVSdur
export const VERI_KEYS = ['solMV', 'solMES', 'solDCO', 'solN', 'ntkNH4', 'ptPO4', 'NorgPartDur', 'NorgSolDur', 'DCOpartDur', 'DCOsolDur', 'MVSdur'];

const v = (...a) => Object.fromEntries(VERI_KEYS.map((k, i) => [k, a[i] ?? 0]));

export const SLUDGE_TYPES = {
  'primaire':                   v(0.25, 0.23, 0.20, 0.69, 0.15, 0.04, 0.06, 0.06, 0.06, 0.06, 0.06),
  'primaire physico':           v(0.25, 0.23, 0.20, 0.69, 0.15, 0.04, 0.06, 0.06, 0.06, 0.06, 0.06),
  'Forte Charge':               v(0.47, 0.45, 0.35, 0.58, 0.09, 0.30, 0.15, 0.15, 0.17, 0.17, 0.17),
  'moy ch. Dec':                v(0.47, 0.45, 0.35, 0.58, 0.09, 0.30, 0.15, 0.15, 0.17, 0.17, 0.17),
  'faible ch. Dec':             v(0.47, 0.45, 0.35, 0.58, 0.09, 0.30, 0.15, 0.15, 0.17, 0.17, 0.17),
  'faible ch. Dec phy':         v(0.47, 0.45, 0.35, 0.58, 0.09, 0.30, 0.15, 0.15, 0.17, 0.17, 0.17),
  'faible ch. De P chim':       v(0.32, 0.24, 0.34, 0.52, 0.07, 0.04, 0.15, 0.15, 0.19, 0.19, 0.19),
  'faible ch bioP':             v(0.39, 0.30, 0.40, 0.65, 0.10, 0.15, 0.16, 0.16, 0.17, 0.17, 0.17),
  'biofiltre':                  v(0.51, 0.46, 0.40, 0.79, 0.18, 0.01, 0.06, 0.06, 0.06, 0.06, 0.06),
  'tertiaire':                  v(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0),
  'graisses':                   v(0.20, 0.20, 0.20, 0.69, 0.15, 0.04, 0.06, 0.06, 0.06, 0.06, 0.06),
  'digérée':                    v(0.32, 0.23, 0.20, 0.51, 0.30, 0.10, 0.10, 0.10, 0.20, 0.20, 0.20),
  'soluble type lactoserum':    v(),
  'autre':                      v(),
  'Mixtes biofiltres sans traitement tertiaires': v(0.21, 0.16, 0.20, 0.74, 0.08, 0.05, 0.11, 0.11, 0.10, 0.10, 0.10),
  'Mixtes biofiltres avec traitement tertiaire':  v(0.26, 0.23, 0.18, 0.62, 0.14, 0.002, 0.11, 0.11, 0.13, 0.13, 0.13),
  'Primaires + secondaires':    v(0.41, 0.37, 0.34, 0.74, 0.14, 0.24, 0.18, 0.18, 0.16, 0.16, 0.16),
};

export const SLUDGE_TYPE_NAMES = Object.keys(SLUDGE_TYPES);

// Rendement asymptotique de solubilisation des MV (C_solubilisation.bas : MV_sol_corrige)
const REND_MV_ASYMP = {
  'primaire': 0.84, 'primaire physico': 0.82, 'Forte Charge': 0.70, 'moy ch. Dec': 0.65,
  'faible ch. Dec': 0.38, 'faible ch. Dec phy': 0.37, 'faible ch. De P chim': 0.49,
  'faible ch bioP': 0.49, 'biofiltre': 0.54, 'tertiaire': 0.20, 'graisses': 0.80,
  'digérée': 0.15, 'autre': 0.50,
};
// Coefficient « Thelys » (hydrolyse thermique) appliqué au rendement asymptotique
const COEF_THELYS = {
  'primaire': 1.05, 'primaire physico': 1.05, 'Forte Charge': 1.05, 'moy ch. Dec': 1.08,
  'faible ch. Dec': 1.18, 'faible ch. Dec phy': 1.05, 'faible ch. De P chim': 0.88,
  'faible ch bioP': 0.88, 'biofiltre': 0.88, 'tertiaire': 1, 'graisses': 1, 'digérée': 1, 'autre': 1,
};

/**
 * Rendement de solubilisation des MV particulaires par défaut dans le digesteur.
 * @param {string} type  type de boue
 * @param {boolean} hydrolysed  boue ayant subi une hydrolyse thermique (Biothelys/Exelys)
 */
export function mvSolDefault(type, hydrolysed) {
  const asym = REND_MV_ASYMP[type] ?? 0.5;
  const thelys = asym * (COEF_THELYS[type] ?? 1);
  return (hydrolysed ? thelys : asym) * 0.9;
}

// Boues types utilisables comme préréglages (P-Input, colonnes D, F, G)
// MEST = flux de MES (kg/j) à renseigner par l'utilisateur ; le reste est intensif.
export const SLUDGE_PRESETS = {
  'Primaire': {
    type: 'primaire', conc: 50, MVpsurMES: 0.64, DCOs: 9.6, DCOsd: 0.025, DBOs: 0.0789,
    DCOpsurMVp: 2.070287539936103, DCOssurMVs: 2.070287539936103, NsurMVp: 0.045672049689441,
    NTKs: 0.0137016149068323, NO3: 0.0005, PsurMVp: 0.058658146964856245, Ps: 0.00126,
    fracPbio: 0.05, fracPphysico: 0.3, SsurMVp: 0.01, Ss: 0.03, MMs: 0.8,
  },
  'Biofiltre': {
    type: 'biofiltre', conc: 270, MVpsurMES: 0.831, DCOs: 0.0367, DCOsd: 0.0247, DBOs: 0.0067,
    DCOpsurMVp: 1.6847172081829112, DCOssurMVs: 1.6847172081829112, NsurMVp: 0.06422932722030009,
    NTKs: 9.634399083045012e-06, NO3: 0.0005, PsurMVp: 0.09747292418772557, Ps: 4.083333333333333e-05,
    fracPbio: 0.2, fracPphysico: 0.1, SsurMVp: 0.01, Ss: 0.015, MMs: 0.1257142857142857,
  },
  'Faible charge (déc.)': {
    type: 'faible ch. Dec', conc: 300, MVpsurMES: 0.85, DCOs: 0.0367, DCOsd: 0.0247, DBOs: 0.0067,
    DCOpsurMVp: 1.18, DCOssurMVs: 1.18, NsurMVp: 0.07350796598572965,
    NTKs: 0.00015436672857003226, NO3: 0.0005, PsurMVp: 0.13, Ps: 0.00084,
    fracPbio: 0.3, fracPphysico: 0.1, SsurMVp: 0.01, Ss: 0.015, MMs: 0.32131868131868135,
  },
};
