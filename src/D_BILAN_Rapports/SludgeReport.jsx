/* eslint-disable react/prop-types */
// Rapport générique d'un node de digestion anaérobie (une section du rapport global).
import React from 'react';
import { StreamsTable, KPI } from '../C_Components/SludgeCommon';

const TITLES = {
  BOUE: 'Boues d\'entrée (mélange)', EPAISSISSEMENT: 'Épaississement', BIOTHELYS: 'Hydrolyse thermique Biothelys',
  EXELYS: 'Hydrolyse thermique Exelys', DIGESTION_MESO: 'Digestion mésophile', DIGESTION_THERMO: 'Digestion thermophile',
  DESHYDRATATION: 'Déshydratation',
};

const SludgeReport = ({ innerData, label }) => {
  if (!innerData?.state) return <div style={{ padding: 20 }}>Aucun résultat pour ce node.</div>;
  const streams = [{ name: TITLES[label] || label, state: innerData.state }];
  Object.entries(innerData.streams || {}).forEach(([k, s]) => streams.push({ name: k, state: s }));
  const d = innerData.details || {};
  const kpis = [];
  if (d.biogas) kpis.push(['Biogaz', d.biogas.volume_Nm3_j, 'Nm³/j'], ['DCO méthanisée', d.biogas.DCOmethanisee_kg_j, 'kg/j'], ['Volume digesteur', d.volDigesteur_m3, 'm³']);
  if (innerData.steam_m3_j) kpis.push(['Vapeur', innerData.steam_m3_j, 't/j']);
  if (d.polyMass_kg_j !== undefined) kpis.push(['Polymère', d.polyMass_kg_j, 'kg/j']);
  if (d.Masse_vapeur_t_j !== undefined) kpis.push(['Vapeur', d.Masse_vapeur_t_j, 't/j']);
  return (
    <div style={{ padding: 20 }}>
      {kpis.length > 0 && <KPI items={kpis} />}
      <StreamsTable streams={streams} />
    </div>
  );
};

export default SludgeReport;
