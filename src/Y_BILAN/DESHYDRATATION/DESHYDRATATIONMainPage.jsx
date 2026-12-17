/* eslint-disable react/prop-types */
// Node DÉSHYDRATATION — même modèle que l'épaississement (Epaississement.cls / centrat.cls) avec les défauts « déshydratation ».
import React, { useMemo } from 'react';
import { NodeShell, Card, Grid, NumField, KPI, StreamsTable, Warn, getUpstream, useParams } from '../../C_Components/SludgeCommon';
import { computeNode, NODE_DEFAULTS } from '../../A_Transverse_fonction/digbil/nodeModels';
import { makeTabs } from '../../C_Components/nodeTabs';
import { tr } from '../../A_Transverse_fonction/digbil/i18n';

const DEFAULTS = NODE_DEFAULTS.DESHYDRATATION;

const DESHYDRATATIONMainPage = ({ title, nodeData, nodeId, onSendData, onGoBack }) => {
  const up = getUpstream(nodeData, nodeId);
  const [p, set, setP] = useParams(nodeData, DEFAULTS);
  const out = useMemo(() => computeNode('DESHYDRATATION', nodeId, p, up ? [up] : []), [up, p, nodeId]);
  const res = out.view.res;

  const send = () => onSendData({ result: out.result, inputData: p });

  return (
    <NodeShell title={title} subtitle={tr('Gâteau + centrat')} onSend={send} onGoBack={onGoBack} canSend={!!res} extraTabs={res ? makeTabs('DESHYDRATATION', out.result, p, setP) : undefined}>
      {!up?.state && <Warn>{tr('Aucune boue en entrée : connecter ce node à un node amont (digesteur ou épaississement) puis le recalculer.')}</Warn>}
      <Card title={tr('Paramètres')}>
        <Grid>
          <NumField label={tr('Taux de capture des MES')} unit="%" value={p.rendMES} onChange={set('rendMES')} />
          <NumField label={tr('Concentration du gâteau')} unit="g/L MES" value={p.concSortie} onChange={set('concSortie')} />
          <NumField label={tr('Consommation de polymère')} unit="kg/t MS" value={p.polyKgParT} onChange={set('polyKgParT')} />
          <NumField label={tr("Concentration d'injection du polymère")} unit="g/L" value={p.polyConc} onChange={set('polyConc')} />
          <NumField label={tr("Sels dissous apportés par l'eau de dilution")} unit="g/L MMs" value={p.selsPoly} onChange={set('selsPoly')} />
        </Grid>
      </Card>
      {res && (
        <>
          <KPI items={[[tr('Gâteau'), res.thick.V, 'm³/j'], [tr('Centrat'), res.centrate.V, 'm³/j'], [tr('Polymère'), res.aux.polyMass_kg_j, 'kg/j'], [tr('Siccité'), res.aux.siccite_g_L / 10, '% MS']]} />
          <Card title={tr('Bilan matière')}>
            <StreamsTable streams={[{ name: tr('Entrée'), state: up.state }, { name: tr('Gâteau'), state: res.thick }, { name: tr('Centrat'), state: res.centrate }]} />
          </Card>
        </>
      )}
    </NodeShell>
  );
};

export default DESHYDRATATIONMainPage;
