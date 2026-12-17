/* eslint-disable react/prop-types */
// Node DÉSHYDRATATION — même modèle que l'épaississement (Epaississement.cls / centrat.cls) avec les défauts « déshydratation ».
import React, { useMemo } from 'react';
import { NodeShell, Card, Grid, NumField, KPI, StreamsTable, Warn, buildResult, getUpstream, useParams } from '../../C_Components/SludgeCommon';
import { thicken } from '../../A_Transverse_fonction/digbil/thickening';

const DEFAULTS = { rendMES: 95, concSortie: 290, polyKgParT: 5, polyConc: 1.5, selsPoly: 0.4 };

const DESHYDRATATIONMainPage = ({ title, nodeData, nodeId, onSendData, onGoBack }) => {
  const up = getUpstream(nodeData, nodeId);
  const [p, set] = useParams(nodeData, DEFAULTS);
  const res = useMemo(() => (up?.state ? thicken(up.state, { ...p, rendMES: p.rendMES / 100 }) : null), [up, p]);

  const send = () => onSendData({
    result: buildResult({ nodeId, label: 'DESHYDRATATION', upstream: up, state: res.thick, extra: { streams: { centrat: res.centrate }, details: res.aux } }),
    inputData: p,
  });

  return (
    <NodeShell title={`${title} — Déshydratation`} subtitle="Gâteau + centrat" onSend={send} onGoBack={onGoBack} canSend={!!res}>
      {!up?.state && <Warn>Aucune boue en entrée : connecter ce node à un node amont (digesteur ou épaississement) puis le recalculer.</Warn>}
      <Card title="Paramètres">
        <Grid>
          <NumField label="Taux de capture des MES" unit="%" value={p.rendMES} onChange={set('rendMES')} />
          <NumField label="Concentration du gâteau" unit="g/L MES" value={p.concSortie} onChange={set('concSortie')} />
          <NumField label="Consommation de polymère" unit="kg/t MS" value={p.polyKgParT} onChange={set('polyKgParT')} />
          <NumField label="Concentration d'injection du polymère" unit="g/L" value={p.polyConc} onChange={set('polyConc')} />
          <NumField label="Sels dissous apportés par l'eau de dilution" unit="g/L MMs" value={p.selsPoly} onChange={set('selsPoly')} />
        </Grid>
      </Card>
      {res && (
        <>
          <KPI items={[['Gâteau', res.thick.V, 'm³/j'], ['Centrat', res.centrate.V, 'm³/j'], ['Polymère', res.aux.polyMass_kg_j, 'kg/j'], ['Siccité', res.aux.siccite_g_L / 10, '% MS']]} />
          <Card title="Bilan matière">
            <StreamsTable streams={[{ name: 'Entrée', state: up.state }, { name: 'Gâteau', state: res.thick }, { name: 'Centrat', state: res.centrate }]} />
          </Card>
        </>
      )}
    </NodeShell>
  );
};

export default DESHYDRATATIONMainPage;
