/* eslint-disable react/prop-types */
// Node EXELYS — hydrolyse thermique en réacteur tubulaire (BilanReacteurExelys + Hydrolyse.cls).
import React, { useMemo } from 'react';
import { NodeShell, Card, Grid, NumField, CheckField, KPI, StreamsTable, Warn, getUpstream, useParams } from '../../C_Components/SludgeCommon';
import { computeNode, NODE_DEFAULTS } from '../../A_Transverse_fonction/digbil/nodeModels';
import { makeTabs } from '../../C_Components/nodeTabs';
import { tr } from '../../A_Transverse_fonction/digbil/i18n';

const DEFAULTS = NODE_DEFAULTS.EXELYS;

const EXELYSMainPage = ({ title, nodeData, nodeId, onSendData, onGoBack }) => {
  const up = getUpstream(nodeData, nodeId);
  const [p, set, setP] = useParams(nodeData, DEFAULTS);

  const out = useMemo(() => computeNode('EXELYS', nodeId, p, up ? [up] : []), [up, p, nodeId]);
  const calc = out.ok ? out.view : null;
  const send = () => onSendData({ result: out.result, inputData: p });
  const r = calc?.reactor;

  return (
    <NodeShell title={title} subtitle={tr('Hydrolyse thermique, réacteur tubulaire')} onSend={send} onGoBack={onGoBack} canSend={!!calc} extraTabs={calc ? makeTabs('EXELYS', out.result, p, setP) : undefined}>
      {!up?.state && <Warn>{tr('Aucune boue en entrée : connecter ce node à un node amont (épaississement) puis le recalculer.')}</Warn>}
      <Card title={tr('Paramètres du réacteur')}>
        <Grid>
          <CheckField label={tr('Dimensionnement automatique (mode novice)')} value={p.autoSize} onChange={set('autoSize')} />
          <NumField label={tr('Nombre de réacteurs')} value={p.NbReacteur} onChange={set('NbReacteur')} />
          <NumField label={tr('Diamètre intérieur')} unit="mm" value={p.DiamInt} onChange={set('DiamInt')} />
          <NumField label={tr('Longueur')} unit="m" value={p.Longueur} onChange={set('Longueur')} />
          <NumField label={tr('Temps de fonctionnement')} unit="h/j" value={p.DureeCycle} onChange={set('DureeCycle')} />
          <NumField label={tr('Température boue entrée')} unit="°C" value={p.TboueInit} onChange={set('TboueInit')} />
          <NumField label={tr("Température de l'hydrolyse")} unit="°C" value={p.TboueFinal} onChange={set('TboueFinal')} />
          <NumField label={tr('Pertes thermiques')} unit="% de l'entrée" value={p.pertes} onChange={set('pertes')} />
          <NumField label={tr('Pression vapeur')} unit="bar" value={p.PressionVap} onChange={set('PressionVap')} />
        </Grid>
      </Card>
      {r && (
        <>
          <KPI items={[
            [tr('Vapeur'),r.Masse_vapeur_t_j, 't/j'], [tr('Débit chaudière'),r.Q_design_chaudiere_t_h, 't/h'], [tr('T vapeur'),r.Tvapeur, '°C'],
            [tr('Réacteurs'),r.NbReacteur, ''], [tr('Diamètre'),r.DiamInt, 'mm'], [tr('Vitesse'),r.Vitesse_fluide_mm_s, 'mm/s'], [tr('Séjour'),r.Temps_sejour_min, 'min'],
          ]} />
          <Card title={tr("Bilan matière (la condensation vapeur est ajoutée à l'entrée du digesteur)")}>
            <StreamsTable streams={[{ name: tr('Entrée'), state: up.state }, { name: tr('Boue hydrolysée'), state: calc.h }]} />
          </Card>
        </>
      )}
    </NodeShell>
  );
};

export default EXELYSMainPage;
