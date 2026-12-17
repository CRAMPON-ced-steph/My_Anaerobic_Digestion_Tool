// Conversion SI <-> US des paramètres d'entrée des nodes (librairie convert-units, licence MIT).
// Les valeurs stockées et les calculs restent toujours en SI ; seule la saisie / l'affichage est convertie.
import convert from 'convert-units';

const c = (v, from, to) => convert(v).from(from).to(to);
const KG_LB = c(1, 'kg', 'lb');
const MT_SHORTTON = c(1, 'mt', 'lb') / 2000; // tonne métrique en short tons
const M3_FT3 = c(1, 'm3', 'ft3');
const L_FT3 = c(1, 'l', 'ft3');
const G_LB = c(1, 'g', 'lb');
const MCE_BAR = 0.0980665; // 1 mCE = 0,0980665 bar

/** Unité SI de base → { us: libellé US, toUS(v), toSI(v) }. Le suffixe éventuel (« MES », « MS »…) est conservé. */
const MAP = {
  mm: { us: 'in', toUS: (v) => c(v, 'mm', 'in'), toSI: (v) => c(v, 'in', 'mm') },
  m: { us: 'ft', toUS: (v) => c(v, 'm', 'ft'), toSI: (v) => c(v, 'ft', 'm') },
  '°C': { us: '°F', toUS: (v) => c(v, 'C', 'F'), toSI: (v) => c(v, 'F', 'C') },
  bar: { us: 'psi', toUS: (v) => c(v, 'bar', 'psi'), toSI: (v) => c(v, 'psi', 'bar') },
  mCE: { us: 'psi', toUS: (v) => c(v * MCE_BAR, 'bar', 'psi'), toSI: (v) => c(v, 'psi', 'bar') / MCE_BAR },
  'g/L': { us: 'lb/ft³', toUS: (v) => (v * G_LB) / L_FT3, toSI: (v) => (v * L_FT3) / G_LB },
  'kg/t': { us: 'lb/ton', toUS: (v) => (v * KG_LB) / MT_SHORTTON, toSI: (v) => (v * MT_SHORTTON) / KG_LB },
  'kWh/t': { us: 'kWh/ton', toUS: (v) => v / MT_SHORTTON, toSI: (v) => v * MT_SHORTTON },
  't/m³': { us: 'lb/ft³', toUS: (v) => (v * 2000 * MT_SHORTTON) / M3_FT3, toSI: (v) => (v * M3_FT3) / (2000 * MT_SHORTTON) },
  'kg/j': { us: 'lb/j', toUS: (v) => v * KG_LB, toSI: (v) => v / KG_LB },
  'kg/h': { us: 'lb/h', toUS: (v) => v * KG_LB, toSI: (v) => v / KG_LB },
  't/j': { us: 'ton/j', toUS: (v) => v * MT_SHORTTON, toSI: (v) => v / MT_SHORTTON },
  't/h': { us: 'ton/h', toUS: (v) => v * MT_SHORTTON, toSI: (v) => v / MT_SHORTTON },
  't': { us: 'ton', toUS: (v) => v * MT_SHORTTON, toSI: (v) => v / MT_SHORTTON },
  'm³/j': { us: 'ft³/j', toUS: (v) => v * M3_FT3, toSI: (v) => v / M3_FT3 },
  'm³/h': { us: 'ft³/h', toUS: (v) => v * M3_FT3, toSI: (v) => v / M3_FT3 },
  'Nm³/j': { us: 'scf/j', toUS: (v) => v * M3_FT3, toSI: (v) => v / M3_FT3 },
  'm³': { us: 'ft³', toUS: (v) => v * M3_FT3, toSI: (v) => v / M3_FT3 },
  'mm/s': { us: 'in/s', toUS: (v) => c(v, 'mm', 'in'), toSI: (v) => c(v, 'in', 'mm') },
  '€/kg': { us: '€/lb', toUS: (v) => v / KG_LB, toSI: (v) => v * KG_LB },
  '€/t': { us: '€/ton', toUS: (v) => v / MT_SHORTTON, toSI: (v) => v * MT_SHORTTON },
  '€/m³': { us: '€/ft³', toUS: (v) => v / M3_FT3, toSI: (v) => v * M3_FT3 },
  '€/Nm³': { us: '€/scf', toUS: (v) => v / M3_FT3, toSI: (v) => v * M3_FT3 },
  kg: { us: 'lb', toUS: (v) => v * KG_LB, toSI: (v) => v / KG_LB },
};

const split = (unit) => {
  const m = /^(\S+)(.*)$/.exec(unit || '');
  return m ? [m[1], m[2]] : ['', ''];
};
const entry = (unit, system) => (system === 'US' ? MAP[split(unit)[0]] : undefined);

const round = (x) => (Number.isFinite(x) ? Number(x.toPrecision(7)) : x);

/** Libellé de l'unité dans le système choisi (SI : inchangé). */
export const unitLabelFor = (unit, system) => {
  const e = entry(unit, system);
  return currencyFor(e ? e.us + split(unit)[1] : unit, system);
};

/** Symbole monétaire : € en SI, $ en US (changement de symbole seul, sans conversion des valeurs). */
export const currencyFor = (text, system) => (system === 'US' && typeof text === 'string' ? text.replace(/€/g, '$') : text);

/** Valeur SI stockée → valeur affichée. */
export const toDisplay = (v, unit, system) => {
  const e = entry(unit, system);
  if (!e || v === '' || v === null || v === undefined || Number.isNaN(Number(v))) return v;
  return round(e.toUS(Number(v)));
};

/** Valeur saisie → valeur SI stockée. */
export const fromDisplay = (v, unit, system) => {
  const e = entry(unit, system);
  if (!e || v === '' || v === null || v === undefined || Number.isNaN(Number(v))) return v;
  return round(e.toSI(Number(v)));
};
