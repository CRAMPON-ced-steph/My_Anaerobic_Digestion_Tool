/* eslint-disable react/prop-types */
// Page commune aux digesteurs mésophile / thermophile (DigestionEntree/Sortie.cls + ELD.cls).
import React, { useMemo } from 'react';
import { NodeShell, Card, Grid, NumField, CheckField, KPI, StreamsTable, Warn, getUpstream, useParams, fmt } from './SludgeCommon';
import { computeNode, NODE_DEFAULTS } from '../A_Transverse_fonction/digbil/nodeModels';
import { makeTabs } from './nodeTabs';
import { tr } from '../A_Transverse_fonction/digbil/i18n';

const DigesterPage = ({ type, label, title, nodeData, nodeId, onSendData, onGoBack }) => {
  const up = getUpstream(nodeData, nodeId);
  const [p, set, setP] = useParams(nodeData, NODE_DEFAULTS[label]);

  const out = useMemo(() => computeNode(label, nodeId, p, up ? [up] : []), [up, p, label, nodeId]);
  const res = out.ok ? out.view.res : null;
  const send = () => onSendData({ result: out.result, inputData: p });
  const b = res?.biogas;

  return (
    <NodeShell title={title} subtitle={tr('Solubilisation → précipitation / anabolisme → phase gazeuse')} onSend={send} onGoBack={onGoBack} canSend={!!res} extraTabs={res ? makeTabs(label, out.result, p, setP) : undefined}>
      {!up?.state && <Warn>{tr('Aucune boue en entrée : connecter ce node à un node amont (épaississement, Exelys ou Biothelys) puis le recalculer.')}</Warn>}
      {up?.state && <Warn>{up.hydrolysed ? tr('Boue hydrolysée en entrée — vapeur condensée ajoutée : {0} m³/j.', fmt(up.steam_m3_j)) : tr('Boue non hydrolysée en entrée.')}</Warn>}
      <Card title={tr('Paramètres du digesteur')}>
        <Grid>
          <NumField label={tr('pH')} value={p.pH} onChange={set('pH')} />
          <NumField label={tr('Température par défaut')} unit="°C" value={p.tDefaut} onChange={set('tDefaut')} />
          <NumField label={tr('Temps de séjour par défaut')} unit="j" value={p.dureeDefaut} onChange={set('dureeDefaut')} />
          <NumField label={tr('Température forcée')} unit="°C" value={p.tForcee} onChange={set('tForcee')} />
          <NumField label={tr('Temps de séjour forcé')} unit="j" value={p.dureeForcee} onChange={set('dureeForcee')} />
          <NumField label={tr('Gain maximum')} value={p.gainMax} onChange={set('gainMax')} />
          <CheckField label={tr('Forcer le % de solubilisation des MV particulaires')} value={p.forcageSolMV} onChange={set('forcageSolMV')} />
          {p.forcageSolMV && <NumField label={tr('Valeur du forçage')} value={p.valeurForcageSolMV} onChange={set('valeurForcageSolMV')} />}
          <CheckField label={tr('Eau de dilution')} value={p.dilution} onChange={set('dilution')} />
          {p.dilution && <NumField label={tr('Concentration après dilution')} unit="g/L" value={p.concApresDilution} onChange={set('concApresDilution')} />}
          <NumField label={tr('DCO / MV des boues solubilisées (défaut 1,55)')} value={p.ratioDCOMVsolu} onChange={set('ratioDCOMVsolu')} />
          <NumField label={tr('DCO / MV de la biomasse produite')} value={p.DCOMVbiomasse} onChange={set('DCOMVbiomasse')} />
          <NumField label={tr('Fraction de N dans la biomasse (% MV)')} value={p.fracNbiomasse} onChange={set('fracNbiomasse')} />
          <NumField label={tr('Part de N précipitable (avec le P)')} value={p.partNprecipitable} onChange={set('partNprecipitable')} />
          <NumField label={tr('Fraction de S précipité')} value={p.fracSprecipite} onChange={set('fracSprecipite')} />
          <NumField label={tr('% CH4 du biogaz')} value={p.pctCH4} onChange={set('pctCH4')} />
          <NumField label={tr('% N2 du biogaz')} value={p.pctN2} onChange={set('pctN2')} />
          <NumField label={tr('H2S désiré')} unit="ppm" value={p.ppmH2S} onChange={set('ppmH2S')} />
          <NumField label={tr('FeCl3 par kg de S')} unit="kg/kg" value={p.kgFeCl3parkgS} onChange={set('kgFeCl3parkgS')} />
          <NumField label={tr('% N non ammoniacal')} value={p.pctNnonAmmoniacal} onChange={set('pctNnonAmmoniacal')} />
          <NumField label={tr('% N soluble dur')} value={p.pctNsolDur} onChange={set('pctNsolDur')} />
        </Grid>
      </Card>
      {res && (
        <>
          <KPI items={[
            [tr('Volume digesteur'), res.volDigesteur_m3, 'm³'], [tr('Biogaz'), b.volume_Nm3_j, 'Nm³/j'], [tr('Méthane'), b.methane_Nm3_j, 'Nm³/j'],
            [tr('DCO méthanisée'), b.DCOmethanisee_kg_j, 'kg/j'], [tr('Réduction MV'), b.reducMV * 100, '%'], [tr('Réduction MS'), res.reducMS * 100, '%'],
            ['H2S biogaz', b.H2S_ppm, 'ppm'], ['FeCl3', b.FeCl3_kg_j, 'kg/j'], [tr('Solubilisation MVp'), res.solMV * 100, '%'],
            [tr('Eau de dilution'), res.dilutionWater_m3_j, 'm³/j'],
          ]} />
          {res.convergence.ratioDCOMVsolu !== p.ratioDCOMVsolu && (
            <Warn>{tr('La boucle de convergence a ramené DCO/MV solubilisé à {0} (MV soluble ou DCO particulaire négatifs sinon).', fmt(res.convergence.ratioDCOMVsolu, 2))}</Warn>
          )}
          <Card title={tr('Bilan matière')}>
            <StreamsTable streams={[{ name: tr('Entrée digesteur'), state: res.in }, { name: tr('Après solubilisation'), state: res.sol }, { name: tr('Après précipitation'), state: res.psp }, { name: tr('Boue digérée'), state: res.out }]} />
          </Card>
        </>
      )}
    </NodeShell>
  );
};

export default DigesterPage;
