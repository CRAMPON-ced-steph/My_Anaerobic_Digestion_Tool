/* eslint-disable react/prop-types */
// Page commune aux digesteurs mésophile / thermophile (DigestionEntree/Sortie.cls + ELD.cls).
import React, { useMemo } from 'react';
import { NodeShell, Card, Grid, NumField, CheckField, KPI, StreamsTable, Warn, buildResult, getUpstream, useParams, fmt } from './SludgeCommon';
import { digest, DIGESTER_DEFAULTS } from '../A_Transverse_fonction/digbil/digestion';

const DigesterPage = ({ type, label, title, nodeData, nodeId, onSendData, onGoBack }) => {
  const up = getUpstream(nodeData, nodeId);
  const [p, set] = useParams(nodeData, DIGESTER_DEFAULTS[type]);

  const res = useMemo(() => {
    if (!up?.state) return null;
    return digest(up.state, {
      type, hydrolysed: !!up.hydrolysed, typeWeights: up.typeWeights, Pfrac: up.Pfrac, steam_m3_j: up.steam_m3_j,
    }, p);
  }, [up, p, type]);

  const send = () => onSendData({
    result: buildResult({
      nodeId, label, upstream: up, state: res.out,
      extra: { hydrolysed: false, steam_m3_j: 0, details: { biogas: res.biogas, volDigesteur_m3: res.volDigesteur_m3, dilution_m3_j: res.dilutionWater_m3_j, solMV: res.solMV, reducMS: res.reducMS, reducMVp: res.reducMVp, reducDCO: res.reducDCO, FeCl3_kg_j: res.biogas.FeCl3_kg_j }, streams: { entree: res.in } },
    }),
    inputData: p,
  });
  const b = res?.biogas;
  const thermo = type === 'thermophile';

  return (
    <NodeShell title={`${title} — ${thermo ? 'Digestion thermophile' : 'Digestion mésophile'}`} subtitle="Solubilisation → précipitation / anabolisme → phase gazeuse" onSend={send} onGoBack={onGoBack} canSend={!!res}>
      {!up?.state && <Warn>Aucune boue en entrée : connecter ce node à un node amont (épaississement, Exelys ou Biothelys) puis le recalculer.</Warn>}
      {up?.state && <Warn>{up.hydrolysed ? `Boue hydrolysée en entrée — vapeur condensée ajoutée : ${fmt(up.steam_m3_j)} m³/j.` : 'Boue non hydrolysée en entrée.'}</Warn>}
      <Card title="Paramètres du digesteur">
        <Grid>
          <NumField label="pH" value={p.pH} onChange={set('pH')} />
          <NumField label="Température par défaut" unit="°C" value={p.tDefaut} onChange={set('tDefaut')} />
          <NumField label="Temps de séjour par défaut" unit="j" value={p.dureeDefaut} onChange={set('dureeDefaut')} />
          <NumField label="Température forcée" unit="°C" value={p.tForcee} onChange={set('tForcee')} />
          <NumField label="Temps de séjour forcé" unit="j" value={p.dureeForcee} onChange={set('dureeForcee')} />
          <NumField label="Gain maximum" value={p.gainMax} onChange={set('gainMax')} />
          <CheckField label="Forcer le % de solubilisation des MV particulaires" value={p.forcageSolMV} onChange={set('forcageSolMV')} />
          {p.forcageSolMV && <NumField label="Valeur du forçage" value={p.valeurForcageSolMV} onChange={set('valeurForcageSolMV')} />}
          <CheckField label="Eau de dilution" value={p.dilution} onChange={set('dilution')} />
          {p.dilution && <NumField label="Concentration après dilution" unit="g/L" value={p.concApresDilution} onChange={set('concApresDilution')} />}
          <NumField label="DCO / MV des boues solubilisées (défaut 1,55)" value={p.ratioDCOMVsolu} onChange={set('ratioDCOMVsolu')} />
          <NumField label="DCO / MV de la biomasse produite" value={p.DCOMVbiomasse} onChange={set('DCOMVbiomasse')} />
          <NumField label="Fraction de N dans la biomasse (% MV)" value={p.fracNbiomasse} onChange={set('fracNbiomasse')} />
          <NumField label="Part de N précipitable (avec le P)" value={p.partNprecipitable} onChange={set('partNprecipitable')} />
          <NumField label="Fraction de S précipité" value={p.fracSprecipite} onChange={set('fracSprecipite')} />
          <NumField label="% CH4 du biogaz" value={p.pctCH4} onChange={set('pctCH4')} />
          <NumField label="% N2 du biogaz" value={p.pctN2} onChange={set('pctN2')} />
          <NumField label="H2S désiré" unit="ppm" value={p.ppmH2S} onChange={set('ppmH2S')} />
          <NumField label="FeCl3 par kg de S" unit="kg/kg" value={p.kgFeCl3parkgS} onChange={set('kgFeCl3parkgS')} />
          <NumField label="% N non ammoniacal" value={p.pctNnonAmmoniacal} onChange={set('pctNnonAmmoniacal')} />
          <NumField label="% N soluble dur" value={p.pctNsolDur} onChange={set('pctNsolDur')} />
        </Grid>
      </Card>
      {res && (
        <>
          <KPI items={[
            ['Volume digesteur', res.volDigesteur_m3, 'm³'], ['Biogaz', b.volume_Nm3_j, 'Nm³/j'], ['Méthane', b.methane_Nm3_j, 'Nm³/j'],
            ['DCO méthanisée', b.DCOmethanisee_kg_j, 'kg/j'], ['Réduction MV', b.reducMV * 100, '%'], ['Réduction MS', res.reducMS * 100, '%'],
            ['H2S biogaz', b.H2S_ppm, 'ppm'], ['FeCl3', b.FeCl3_kg_j, 'kg/j'], ['Solubilisation MVp', res.solMV * 100, '%'],
            ['Eau de dilution', res.dilutionWater_m3_j, 'm³/j'],
          ]} />
          {res.convergence.ratioDCOMVsolu !== p.ratioDCOMVsolu && (
            <Warn>La boucle de convergence a ramené DCO/MV solubilisé à {fmt(res.convergence.ratioDCOMVsolu, 2)} (MV soluble ou DCO particulaire négatifs sinon).</Warn>
          )}
          <Card title="Bilan matière">
            <StreamsTable streams={[{ name: 'Entrée digesteur', state: res.in }, { name: 'Après solubilisation', state: res.sol }, { name: 'Après précipitation', state: res.psp }, { name: 'Boue digérée', state: res.out }]} />
          </Card>
        </>
      )}
    </NodeShell>
  );
};

export default DigesterPage;
