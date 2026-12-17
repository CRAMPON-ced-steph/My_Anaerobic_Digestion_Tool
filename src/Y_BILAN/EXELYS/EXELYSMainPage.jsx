/* eslint-disable react/prop-types */
// Node EXELYS — hydrolyse thermique en réacteur tubulaire (BilanReacteurExelys + Hydrolyse.cls).
import React, { useMemo } from 'react';
import { NodeShell, Card, Grid, NumField, CheckField, KPI, StreamsTable, Warn, getUpstream, useParams } from '../../C_Components/SludgeCommon';
import { computeNode, NODE_DEFAULTS } from '../../A_Transverse_fonction/digbil/nodeModels';
import { makeTabs } from '../../C_Components/nodeTabs';

const DEFAULTS = NODE_DEFAULTS.EXELYS;

const EXELYSMainPage = ({ title, nodeData, nodeId, onSendData, onGoBack }) => {
  const up = getUpstream(nodeData, nodeId);
  const [p, set, setP] = useParams(nodeData, DEFAULTS);

  const out = useMemo(() => computeNode('EXELYS', nodeId, p, up ? [up] : []), [up, p, nodeId]);
  const calc = out.ok ? out.view : null;
  const send = () => onSendData({ result: out.result, inputData: p });
  const r = calc?.reactor;

  return (
    <NodeShell title={`${title} — Exelys`} subtitle="Hydrolyse thermique, réacteur tubulaire" onSend={send} onGoBack={onGoBack} canSend={!!calc} extraTabs={calc ? makeTabs('EXELYS', out.result, p, setP) : undefined}>
      {!up?.state && <Warn>Aucune boue en entrée : connecter ce node à un node amont (épaississement) puis le recalculer.</Warn>}
      <Card title="Paramètres du réacteur">
        <Grid>
          <CheckField label="Dimensionnement automatique (mode novice)" value={p.autoSize} onChange={set('autoSize')} />
          <NumField label="Nombre de réacteurs" value={p.NbReacteur} onChange={set('NbReacteur')} />
          <NumField label="Diamètre intérieur" unit="mm" value={p.DiamInt} onChange={set('DiamInt')} />
          <NumField label="Longueur" unit="m" value={p.Longueur} onChange={set('Longueur')} />
          <NumField label="Temps de fonctionnement" unit="h/j" value={p.DureeCycle} onChange={set('DureeCycle')} />
          <NumField label="Température boue entrée" unit="°C" value={p.TboueInit} onChange={set('TboueInit')} />
          <NumField label="Température de l'hydrolyse" unit="°C" value={p.TboueFinal} onChange={set('TboueFinal')} />
          <NumField label="Pertes thermiques" unit="% de l'entrée" value={p.pertes} onChange={set('pertes')} />
          <NumField label="Pression vapeur" unit="bar" value={p.PressionVap} onChange={set('PressionVap')} />
        </Grid>
      </Card>
      {r && (
        <>
          <KPI items={[
            ['Vapeur', r.Masse_vapeur_t_j, 't/j'], ['Débit chaudière', r.Q_design_chaudiere_t_h, 't/h'], ['T vapeur', r.Tvapeur, '°C'],
            ['Réacteurs', r.NbReacteur, ''], ['Diamètre', r.DiamInt, 'mm'], ['Vitesse', r.Vitesse_fluide_mm_s, 'mm/s'], ['Séjour', r.Temps_sejour_min, 'min'],
          ]} />
          <Card title="Bilan matière (la condensation vapeur est ajoutée à l'entrée du digesteur)">
            <StreamsTable streams={[{ name: 'Entrée', state: up.state }, { name: 'Boue hydrolysée', state: calc.h }]} />
          </Card>
        </>
      )}
    </NodeShell>
  );
};

export default EXELYSMainPage;
