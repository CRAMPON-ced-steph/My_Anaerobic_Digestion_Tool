/* eslint-disable react/prop-types */
// Node ÉPAISSISSEMENT — Epaississement.cls (epaissir) + centrat.cls.
import React, { useMemo } from 'react';
import { NodeShell, Card, Grid, NumField, KPI, StreamsTable, Warn, buildResult, getUpstream, useParams } from '../../C_Components/SludgeCommon';
import { thicken } from '../../A_Transverse_fonction/digbil/thickening';

const DEFAULTS = { rendMES: 100, concSortie: 230, polyKgParT: 1, polyConc: 1.5, selsPoly: 0.4 };

const EPAISSISSEMENTMainPage = ({ title, nodeData, nodeId, onSendData, onGoBack }) => {
  const up = getUpstream(nodeData, nodeId);
  const [p, set] = useParams(nodeData, DEFAULTS);
  const res = useMemo(() => (up?.state ? thicken(up.state, { ...p, rendMES: p.rendMES / 100 }) : null), [up, p]);

  const send = () => onSendData({
    result: buildResult({ nodeId, label: 'EPAISSISSEMENT', upstream: up, state: res.thick, extra: { streams: { centrat: res.centrate }, details: res.aux } }),
    inputData: p,
  });

  return (
    <NodeShell title={`${title} — Épaississement`} subtitle="Épaississeur + retour centrat" onSend={send} onGoBack={onGoBack} canSend={!!res}>
      {!up?.state && <Warn>Aucune boue en entrée : connecter ce node à un node « Boue » (ou autre node amont) puis le recalculer.</Warn>}
      <Card title="Paramètres">
        <Grid>
          <NumField label="Taux de capture des MES" unit="%" value={p.rendMES} onChange={set('rendMES')} />
          <NumField label="Concentration de la boue épaissie" unit="g/L MES" value={p.concSortie} onChange={set('concSortie')} />
          <NumField label="Consommation de polymère" unit="kg/t MS" value={p.polyKgParT} onChange={set('polyKgParT')} />
          <NumField label="Concentration d'injection du polymère" unit="g/L" value={p.polyConc} onChange={set('polyConc')} />
          <NumField label="Sels dissous apportés par l'eau de dilution" unit="g/L MMs" value={p.selsPoly} onChange={set('selsPoly')} />
        </Grid>
      </Card>
      {res && (
        <>
          <KPI items={[['Boue épaissie', res.thick.V, 'm³/j'], ['Centrat', res.centrate.V, 'm³/j'], ['Polymère', res.aux.polyMass_kg_j, 'kg/j'], ['Siccité', res.aux.siccite_g_L, 'g MS/L']]} />
          <Card title="Bilan matière">
            <StreamsTable streams={[{ name: 'Entrée', state: up.state }, { name: 'Boue épaissie', state: res.thick }, { name: 'Centrat', state: res.centrate }]} />
          </Card>
        </>
      )}
    </NodeShell>
  );
};

export default EPAISSISSEMENTMainPage;
