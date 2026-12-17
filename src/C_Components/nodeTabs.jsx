// Onglets OPEX et Rapport communs à toutes les pages de nodes.
import React from 'react';
import { OpexTab, EquipTab } from './OpexTab';
import SludgeReport from '../D_BILAN_Rapports/SludgeReport';

/** `setP` = setter de l'état des paramètres du node (les paramètres OPEX sont stockés dans p.opex). */
export const makeTabs = (label, result, p, setP) => ({
  'Équipements': <EquipTab label={label} params={p.opex} onChange={(o) => setP((prev) => ({ ...prev, opex: o }))} />,
  OPEX: <OpexTab label={label} result={result} params={p.opex} />,
  Rapport: <SludgeReport innerData={result} label={label} inputData={p} />,
});
