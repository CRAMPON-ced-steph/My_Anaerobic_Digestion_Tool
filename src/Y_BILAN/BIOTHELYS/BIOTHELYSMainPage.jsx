/* eslint-disable react/prop-types */
// Node BIOTHELYS — hydrolyse thermique batch (BilanReacteurBioThelys + Hydrolyse.cls).
import React, { useMemo } from 'react';
import { NodeShell, Card, Grid, NumField, CheckField, KPI, StreamsTable, Warn, getUpstream, useParams } from '../../C_Components/SludgeCommon';
import { computeNode, NODE_DEFAULTS } from '../../A_Transverse_fonction/digbil/nodeModels';
import { makeTabs } from '../../C_Components/nodeTabs';
import { tr } from '../../A_Transverse_fonction/digbil/i18n';

const PHASES = ['Remplissage', 'Flash donneur', 'Vapeur vive', 'Réaction', 'Flash receveur', 'Vidange', 'Attente'];
const DEFAULTS = NODE_DEFAULTS.BIOTHELYS;

const BIOTHELYSMainPage = ({ title, nodeData, nodeId, onSendData, onGoBack }) => {
  const up = getUpstream(nodeData, nodeId);
  const [p, set, setP] = useParams(nodeData, DEFAULTS);

  const out = useMemo(() => computeNode('BIOTHELYS', nodeId, p, up ? [up] : []), [up, p, nodeId]);
  const calc = out.view.h ? out.view : null;
  const send = () => onSendData({ result: out.result, inputData: p });
  const r = out.ok ? out.view.reactor : null;
  const setPhase = (i) => (v) => setP((prev) => ({ ...prev, phases: prev.phases.map((x, k) => (k === i ? v : x)) }));

  return (
    <NodeShell title={title} subtitle={tr('Hydrolyse thermique, réacteurs batch')} onSend={send} onGoBack={onGoBack} canSend={!!r} extraTabs={r ? makeTabs('BIOTHELYS', out.result, p, setP) : undefined}>
      {!up?.state && <Warn>{tr('Aucune boue en entrée : connecter ce node à un node amont (épaississement) puis le recalculer.')}</Warn>}
      <Card title={tr('Paramètres')}>
        <Grid>
          <CheckField label={tr('Dimensionnement automatique (H/D entre 5 et 6)')} value={p.autoSize} onChange={set('autoSize')} />
          <CheckField label={tr('Dépressurisation en fin de vidange')} value={p.depressurisation} onChange={set('depressurisation')} />
          <NumField label={tr('Nombre de lignes')} value={p.NbLigne} onChange={set('NbLigne')} />
          <NumField label={tr('Réacteurs par ligne')} value={p.NbReacteur} onChange={set('NbReacteur')} />
          <NumField label={tr('Diamètre intérieur')} unit="mm" value={p.DiamInt} onChange={set('DiamInt')} />
          <NumField label={tr('Temps de fonctionnement')} unit="h/j" value={p.DureeCycle} onChange={set('DureeCycle')} />
          <NumField label={tr('Température boue entrée')} unit="°C" value={p.TboueInit} onChange={set('TboueInit')} />
          <NumField label={tr("Température de l'hydrolyse")} unit="°C" value={p.TboueFinal} onChange={set('TboueFinal')} />
          <NumField label={tr('Température vapeur')} unit="°C" value={p.Tvapeur} onChange={set('Tvapeur')} />
          <NumField label={tr('Pertes thermiques')} unit="%" value={p.pertes} onChange={set('pertes')} />
          <NumField label={tr('Talon de boue')} unit="%" value={p.talon} onChange={set('talon')} />
        </Grid>
        <h5 style={{ margin: '12px 0 6px' }}>{tr('Durée des phases du cycle [min]')}</h5>
        <Grid>{PHASES.map((n, i) => <NumField key={n} label={tr(n)} value={p.phases[i]} onChange={setPhase(i)} />)}</Grid>
      </Card>
      {up?.state && !r && <Warn>{tr('Le bilan du réacteur ne converge pas avec ces paramètres.')}</Warn>}
      {r && (
        <>
          <KPI items={[
            [tr('Vapeur vive'),r.Masse_vapeur_t_j, 't/j'], [tr('Débit chaudière'),r.Q_design_chaudiere_kg_h, 'kg/h'], [tr('Cycles/j'),r.Nb_cycle_par_jour, ''],
            [tr('Lignes × réacteurs'),`${p.NbLigne} × ${r.NbReacteur}`, ''], [tr('Diamètre'),r.DiamInt, 'mm'], [tr('H/D'),r.Ratio_H_D, ''],
            [tr('Volume réacteur'),r.Volume_total_reacteur_m3, 'm³'], [tr('MS après flash'),r.ConcMS_apres_flash, 'g/L'],
          ]} />
          <Card title={tr("Bilan matière (la condensation vapeur est ajoutée à l'entrée du digesteur)")}>
            <StreamsTable streams={[{ name: tr('Entrée'), state: up.state }, { name: tr('Boue hydrolysée'), state: calc.h }]} />
          </Card>
        </>
      )}
    </NodeShell>
  );
};

export default BIOTHELYSMainPage;
