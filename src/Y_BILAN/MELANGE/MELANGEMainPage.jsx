/* eslint-disable react/prop-types */
// Node MÉLANGE — réunit plusieurs flux de boue arrivant en parallèle dans une même ligne.
import React, { useMemo } from 'react';
import { NodeShell, Card, KPI, StreamsTable, Warn, getUpstreams, useParams } from '../../C_Components/SludgeCommon';
import { computeNode } from '../../A_Transverse_fonction/digbil/nodeModels';
import { makeTabs } from '../../C_Components/nodeTabs';

const MELANGEMainPage = ({ title, nodeData, nodeId, onSendData, onGoBack }) => {
  const [p, , setP] = useParams(nodeData, {});
  const out = useMemo(() => computeNode('MELANGE', nodeId, p, getUpstreams(nodeData, nodeId)), [nodeData, p, nodeId]);
  const send = () => onSendData({ result: out.result, inputData: p });
  const st = out.ok ? out.result.state : null;
  const streams = out.ok
    ? [...Object.entries(out.result.streams).map(([name, state]) => ({ name, state })), { name: 'Mélange', state: st }]
    : [];

  return (
    <NodeShell title={`${title} — Mélange de flux`} subtitle="Réunion des flux de boue en parallèle (somme des flux extensifs)" onSend={send} onGoBack={onGoBack} canSend={out.ok} extraTabs={out.ok ? makeTabs('MELANGE', out.result, p, setP) : undefined}>
      {!out.ok && <Warn>Aucun flux amont calculé : relier au moins un node amont, puis le calculer (ou lancer « ⚙ Calc. All »).</Warn>}
      {out.view.mixedHydrolysis && <Warn>Attention : des flux hydrolysés et non hydrolysés sont réunis ; la boue mélangée est traitée comme non hydrolysée (la vapeur condensée reste comptée).</Warn>}
      {out.ok && (
        <>
          <KPI items={[['Flux réunis', out.result.details.nbFlux, ''], ['Débit', st.V, 'm³/j'], ['MS', st.MS, 'kg/j'], ['MV / MS', st.MS ? (st.MV / st.MS) * 100 : 0, '%']]} />
          <Card title="Bilan matière"><StreamsTable streams={streams} /></Card>
        </>
      )}
    </NodeShell>
  );
};

export default MELANGEMainPage;
