/* eslint-disable react/prop-types */
// Node BIOTHELYS — hydrolyse thermique batch (BilanReacteurBioThelys + Hydrolyse.cls).
import React, { useMemo } from 'react';
import { NodeShell, Card, Grid, NumField, CheckField, KPI, StreamsTable, Warn, buildResult, getUpstream, useParams } from '../../C_Components/SludgeCommon';
import { runBioThelys } from '../../A_Transverse_fonction/digbil/reactors';
import { hydrolyse, weightedVeri } from '../../A_Transverse_fonction/digbil/hydrolysis';

const PHASES = ['Remplissage', 'Flash donneur', 'Vapeur vive', 'Réaction', 'Flash receveur', 'Vidange', 'Attente'];
const DEFAULTS = {
  autoSize: true, NbLigne: 3, NbReacteur: 3, DureeCycle: 22, DiamInt: 1350, TboueInit: 12, TboueFinal: 165,
  Tvapeur: 190, pertes: 5, talon: 10, depressurisation: false, phases: [15, 20, 55, 35, 20, 15, 5],
};

const BIOTHELYSMainPage = ({ title, nodeData, nodeId, onSendData, onGoBack }) => {
  const up = getUpstream(nodeData, nodeId);
  const [p, set, setP] = useParams(nodeData, DEFAULTS);

  const calc = useMemo(() => {
    if (!up?.state) return null;
    let reactor = null;
    try {
      reactor = runBioThelys(up.state, { ...p, pertes: p.pertes / 100, talon: p.talon / 100 });
    } catch { reactor = null; }
    return { reactor, h: hydrolyse(up.state, weightedVeri(up.typeWeights)) };
  }, [up, p]);

  const send = () => onSendData({
    result: buildResult({
      nodeId, label: 'BIOTHELYS', upstream: up, state: calc.h,
      extra: { hydrolysed: true, steam_m3_j: calc.reactor.Masse_vapeur_t_j, details: calc.reactor },
    }),
    inputData: p,
  });
  const r = calc?.reactor;
  const setPhase = (i) => (v) => setP((prev) => ({ ...prev, phases: prev.phases.map((x, k) => (k === i ? v : x)) }));

  return (
    <NodeShell title={`${title} — Biothelys`} subtitle="Hydrolyse thermique, réacteurs batch" onSend={send} onGoBack={onGoBack} canSend={!!r}>
      {!up?.state && <Warn>Aucune boue en entrée : connecter ce node à un node amont (épaississement) puis le recalculer.</Warn>}
      <Card title="Paramètres">
        <Grid>
          <CheckField label="Dimensionnement automatique (H/D entre 5 et 6)" value={p.autoSize} onChange={set('autoSize')} />
          <CheckField label="Dépressurisation en fin de vidange" value={p.depressurisation} onChange={set('depressurisation')} />
          <NumField label="Nombre de lignes" value={p.NbLigne} onChange={set('NbLigne')} />
          <NumField label="Réacteurs par ligne" value={p.NbReacteur} onChange={set('NbReacteur')} />
          <NumField label="Diamètre intérieur" unit="mm" value={p.DiamInt} onChange={set('DiamInt')} />
          <NumField label="Temps de fonctionnement" unit="h/j" value={p.DureeCycle} onChange={set('DureeCycle')} />
          <NumField label="Température boue entrée" unit="°C" value={p.TboueInit} onChange={set('TboueInit')} />
          <NumField label="Température de l'hydrolyse" unit="°C" value={p.TboueFinal} onChange={set('TboueFinal')} />
          <NumField label="Température vapeur" unit="°C" value={p.Tvapeur} onChange={set('Tvapeur')} />
          <NumField label="Pertes thermiques" unit="%" value={p.pertes} onChange={set('pertes')} />
          <NumField label="Talon de boue" unit="%" value={p.talon} onChange={set('talon')} />
        </Grid>
        <h5 style={{ margin: '12px 0 6px' }}>Durée des phases du cycle [min]</h5>
        <Grid>{PHASES.map((n, i) => <NumField key={n} label={n} value={p.phases[i]} onChange={setPhase(i)} />)}</Grid>
      </Card>
      {up?.state && !r && <Warn>Le bilan du réacteur ne converge pas avec ces paramètres.</Warn>}
      {r && (
        <>
          <KPI items={[
            ['Vapeur vive', r.Masse_vapeur_t_j, 't/j'], ['Débit chaudière', r.Q_design_chaudiere_kg_h, 'kg/h'], ['Cycles/j', r.Nb_cycle_par_jour, ''],
            ['Lignes × réacteurs', `${p.NbLigne} × ${r.NbReacteur}`, ''], ['Diamètre', r.DiamInt, 'mm'], ['H/D', r.Ratio_H_D, ''],
            ['Volume réacteur', r.Volume_total_reacteur_m3, 'm³'], ['MS après flash', r.ConcMS_apres_flash, 'g/L'],
          ]} />
          <Card title="Bilan matière (la condensation vapeur est ajoutée à l'entrée du digesteur)">
            <StreamsTable streams={[{ name: 'Entrée', state: up.state }, { name: 'Boue hydrolysée', state: calc.h }]} />
          </Card>
        </>
      )}
    </NodeShell>
  );
};

export default BIOTHELYSMainPage;
