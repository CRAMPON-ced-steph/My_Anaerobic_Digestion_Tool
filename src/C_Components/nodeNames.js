// Nom affiché d'un node selon la langue (mêmes traductions que la bibliothèque de nodes).
import { getSidebarTranslations } from './SidebarV1_traduction';
import { getLanguageCode } from '../F_Gestion_Langues/Fonction_Traduction';

const KEYS = {
  BOUE: 'addBoue',
  EPAISSISSEMENT: 'addEpaississement',
  MELANGE: 'addMelange',
  DESHYDRATATION: 'addDeshydratation',
  DIGESTION_MESO: 'addDigestionMeso',
  DIGESTION_THERMO: 'addDigestionThermo',
  BIOTHELYS: 'addBiothelys',
  EXELYS: 'addExelys',
};

/** Langue courante (celle enregistrée par Main_FLOW) si aucune n'est donnée. */
const currentLang = () => {
  try { return localStorage.getItem('selectedLanguage') || 'fr'; } catch { return 'fr'; }
};

export const nodeName = (label, language) => {
  const key = KEYS[label];
  if (!key) return label;
  const t = getSidebarTranslations(getLanguageCode(language || currentLang()));
  return t[key] || label;
};
