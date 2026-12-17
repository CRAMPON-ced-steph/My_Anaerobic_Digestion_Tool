/* eslint-disable react/prop-types */
// Node MÉLANGE — réunit plusieurs flux de boue arrivant en parallèle dans une même ligne.
import React, { useMemo } from 'react';
import { NodeShell, Card, KPI, StreamsTable, Warn, getUpstreams, useParams } from '../../C_Components/SludgeCommon';
import { computeNode } from '../../A_Transverse_fonction/digbil/nodeModels';
import { makeTabs } from '../../C_Components/nodeTabs';
import { tr } from '../../A_Transverse_fonction/digbil/i18n';
import { nodeName } from '../../C_Components/nodeNames';

const fluxName = (k) => {
  const m = /^Flux (\d+) \((.*)\)$/.exec(k);
  return m ? `${tr('Flux {0}', m[1])} (${nodeName(m[2])})` : k;
};

const MELANGEMainPage = ({ title, nodeData, nodeId, onSendData, onGoBack }) => {
  const [p, , setP] = useParams(nodeData, {});
  const out = useMemo(() => computeNode('MELANGE', nodeId, p, getUpstreams(nodeData, nodeId)), [nodeData, p, nodeId]);
  const send = () => onSendData({ result: out.result, inputData: p });
  const st = out.ok ? out.result.state : null;
  const streams = out.ok
    ? [...Object.entries(out.result.streams).map(([name, state]) => ({ name: fluxName(name), state })), { name: tr('Mélange'), state: st }]
    : [];

  return (
    <NodeShell title={title} subtitle={tr('Réunion des flux de boue en parallèle (somme des flux extensifs)')} onSend={send} onGoBack={onGoBack} canSend={out.ok} extraTabs={out.ok ? makeTabs('MELANGE', out.result, p, setP) : undefined}>
      {!out.ok && <Warn>{tr('Aucun flux amont calculé : relier au moins un node amont, puis le calculer (ou lancer « ⚙ Calc. All »).')}</Warn>}
      {out.view.mixedHydrolysis && <Warn>{tr('Attention : des flux hydrolysés et non hydrolysés sont réunis ; la boue mélangée est traitée comme non hydrolysée (la vapeur condensée reste comptée).')}</Warn>}
      {out.ok && (
        <>
          <KPI items={[[tr('Flux réunis'), out.result.details.nbFlux, ''], [tr('Débit'), st.V, 'm³/j'], [tr('MS'), st.MS, 'kg/j'], [tr('MV / MS'), st.MS ? (st.MV / st.MS) * 100 : 0, '%']]} />
          <Card title={tr('Bilan matière')}><StreamsTable streams={streams} /></Card>
        </>
      )}
    </NodeShell>
  );
};

export default MELANGEMainPage;
