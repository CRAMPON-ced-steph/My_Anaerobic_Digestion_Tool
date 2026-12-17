// Traduction des libellés des onglets des nodes. Les clés sont les textes français ; le dictionnaire donne les 9 autres langues.
// Ordre des colonnes : fr, en, es, de, it, pt, ar, ru, ja, zh. Un texte absent du dictionnaire s'affiche en français.
// Dans les traductions : $MES $MS $MV $MMs $DCO = abréviation de la langue ; {0} {1} = paramètres.
import { DICT_UI } from './i18n_ui.js';
import { DICT_OPEX } from './i18n_opex.js';
import { DICT_TYPES } from './i18n_types.js';

const LANGS = ['fr', 'en', 'es', 'de', 'it', 'pt', 'ar', 'ru', 'ja', 'zh'];

const ABBR = {
  en: { MES: 'TSS', MS: 'TS', MV: 'VS', MMs: 'TDS', DCO: 'COD', day: 'd' },
  es: { MES: 'SST', MS: 'ST', MV: 'SV', MMs: 'SDT', DCO: 'DQO', day: 'd' },
  de: { MES: 'AFS', MS: 'TS', MV: 'oTS', MMs: 'GS', DCO: 'CSB', day: 'd' },
  it: { MES: 'SST', MS: 'ST', MV: 'SV', MMs: 'SDT', DCO: 'COD', day: 'g' },
  pt: { MES: 'SST', MS: 'ST', MV: 'SV', MMs: 'SDT', DCO: 'DQO', day: 'd' },
  ar: { MES: 'TSS', MS: 'TS', MV: 'VS', MMs: 'TDS', DCO: 'COD', day: 'd' },
  ru: { MES: 'ВВ', MS: 'СВ', MV: 'ОВ', MMs: 'РС', DCO: 'ХПК', day: 'сут' },
  ja: { MES: 'SS', MS: 'TS', MV: 'VS', MMs: 'TDS', DCO: 'COD', day: '日' },
  zh: { MES: 'SS', MS: 'TS', MV: 'VS', MMs: 'TDS', DCO: 'COD', day: '天' },
};

const LOCALES = { fr: 'fr-FR', en: 'en-US', es: 'es-ES', de: 'de-DE', it: 'it-IT', pt: 'pt-PT', ar: 'en-US', ru: 'ru-RU', ja: 'ja-JP', zh: 'zh-CN' };

const TABLE = new Map();
[DICT_UI, DICT_OPEX, DICT_TYPES].forEach((d) => d.forEach((row) => TABLE.set(row[0], row)));

/** Code de langue courant (fr, en…), lu dans la langue enregistrée par l'application. */
export const langCode = () => {
  let l = 'fr';
  try { l = (localStorage.getItem('selectedLanguage') || 'fr').toString().toLowerCase(); } catch { /* stockage indisponible */ }
  if (LANGS.includes(l)) return l;
  const m = { français: 'fr', francais: 'fr', english: 'en', español: 'es', espanol: 'es', deutsch: 'de', italiano: 'it', português: 'pt', portugues: 'pt', 'عربي': 'ar', 'العربية': 'ar', русский: 'ru', '日本語': 'ja', '中文': 'zh' };
  return m[l] || 'fr';
};

export const locale = () => LOCALES[langCode()] || 'fr-FR';

const expand = (s, lang, args) => {
  const a = ABBR[lang];
  let out = s;
  if (a) out = out.replace(/\$(MMs|MES|MS|MV|DCO)/g, (_, k) => a[k]);
  return out.replace(/\{(\d+)\}/g, (_, i) => (args[Number(i)] !== undefined ? args[Number(i)] : ''));
};

/** Texte français → langue courante. `tr('Boue {0}', 2)`. */
export const tr = (fr, ...args) => {
  const lang = langCode();
  const row = TABLE.get(fr);
  const txt = lang === 'fr' || !row || !row[LANGS.indexOf(lang)] ? fr : row[LANGS.indexOf(lang)];
  return expand(txt, lang, args);
};

/** Unité : « /j » et abréviations (g/L MES, kg/t MS…) traduits. */
export const trUnit = (u) => {
  if (!u || typeof u !== 'string') return u;
  const lang = langCode();
  const a = ABBR[lang];
  if (!a) return u;
  return u.replace(/\/j\b/g, `/${a.day}`).replace(/\bMMs\b/g, a.MMs).replace(/\bMES\b/g, a.MES).replace(/\bMS\b/g, a.MS).replace(/\bMV\b/g, a.MV)
    .replace(/^j$/, a.day).replace(/de l'entrée/, tr("de l'entrée"));
};
