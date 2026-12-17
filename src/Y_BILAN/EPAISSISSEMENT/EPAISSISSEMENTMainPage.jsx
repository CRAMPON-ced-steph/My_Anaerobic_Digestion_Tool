/* eslint-disable react/prop-types */
// Node ÉPAISSISSEMENT — Epaississement.cls (epaissir) + centrat.cls.
import React, { useMemo } from 'react';
import { NodeShell, Card, Grid, NumField, KPI, StreamsTable, Warn, getUpstream, useParams } from '../../C_Components/SludgeCommon';
import { computeNode, NODE_DEFAULTS } from '../../A_Transverse_fonction/digbil/nodeModels';
import { makeTabs } from '../../C_Components/nodeTabs';

const DEFAULTS = NODE_DEFAULTS.EPAISSISSEMENT;

const EPAISSISSEMENTMainPage = ({ title, nodeData, nodeId, onSendData, onGoBack }) => {
  const up = getUpstream(nodeData, nodeId);
  const [p, set, setP] = useParams(nodeData, DEFAULTS);
  const out = useMemo(() => computeNode('EPAISSISSEMENT', nodeId, p, up ? [up] : []), [up, p, nodeId]);
  const res = out.view.res;

  const send = () => onSendData({ result: out.result, inputData: p });

  return (
    <NodeShell title={`${title} — Épaississement`} subtitle="Épaississeur + retour centrat" onSend={send} onGoBack={onGoBack} canSend={!!res} extraTabs={res ? makeTabs('EPAISSISSEMENT', out.result, p, setP) : undefined}>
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
