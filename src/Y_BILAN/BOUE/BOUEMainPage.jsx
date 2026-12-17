/* eslint-disable react/prop-types */
// Node BOUE — saisie et mélange de 1 à 4 boues (Melange.cls / Mixture.cls de 131002_My_DigBil).
import React, { useMemo } from 'react';
import { NodeShell, Card, KPI, StreamsTable, useParams, styles, Warn } from '../../C_Components/SludgeCommon';
import { SLUDGE_PRESETS, SLUDGE_TYPE_NAMES } from '../../A_Transverse_fonction/digbil/sludgeTypes';
import { computeNode, NODE_DEFAULTS } from '../../A_Transverse_fonction/digbil/nodeModels';
import { makeTabs } from '../../C_Components/nodeTabs';
import { useUnit } from '../../context/UnitContext';
import { toDisplay, fromDisplay, unitLabelFor } from '../../utils/unitsConv';
import { tr, trUnit } from '../../A_Transverse_fonction/digbil/i18n';

const FIELDS = [
  ['MEST', 'Flux de MES [kg/j]'],
  ['conc', 'Concentration MES [g/L]'],
  ['MVpsurMES', 'MVp / MES [-]'],
  ['DCOs', 'DCO soluble [g/L]'],
  ['DCOsd', 'DCO soluble dure [g/L]'],
  ['DCOssurMVs', 'DCOs / MVs [gDCO/gMV]'],
  ['DCOpsurMVp', 'DCOp / MVp [gDCO/gMV]'],
  ['NsurMVp', 'N particulaire / MVp [-]'],
  ['NTKs', 'NTK soluble [g/L]'],
  ['NO3', 'NO3-/NO2- [g/L]'],
  ['PsurMVp', 'P particulaire / MVp [-]'],
  ['Ps', 'P soluble [g/L]'],
  ['fracPbio', 'Part du Pp bio-surassimilé [-]'],
  ['fracPphysico', 'Part du Pp physico-chimique [-]'],
  ['SsurMVp', 'S particulaire / MVp [-]'],
  ['Ss', 'S soluble [g/L]'],
  ['MMs', 'Sels dissous MMs [g/L]'],
];

const DEFAULTS = NODE_DEFAULTS.BOUE;

const BOUEMainPage = ({ title, nodeData, nodeId, onSendData, onGoBack }) => {
  const [p, , setP] = useParams(nodeData, DEFAULTS);
  const { unitSystem } = useUnit();

  const setS = (i, patch) => setP((prev) => ({ ...prev, sludges: prev.sludges.map((s, k) => (k === i ? { ...s, ...patch } : s)) }));
  const applyPreset = (i, name) => setS(i, { preset: name, ...SLUDGE_PRESETS[name] });

  const out = useMemo(() => computeNode('BOUE', nodeId, p, []), [p, nodeId]);
  const { mix, perSludge } = out.view;
  const send = () => onSendData({ result: out.result, inputData: p });

  const streams = [
    ...perSludge.map((s, i) => (s ? { name: tr('Boue {0}', i + 1), state: s } : null)).filter(Boolean),
    { name: tr('Mélange'), state: mix.state },
  ];

  return (
    <NodeShell title={`${title} — ${tr("Boues d'entrée")}`} subtitle={tr('Mélange de 1 à 4 boues (valeurs par défaut : feuille P-Input)')} onSend={send} onGoBack={onGoBack} canSend={mix.state.V > 0} extraTabs={out.ok ? makeTabs('BOUE', out.result, p, setP) : undefined}>
      {mix.state.V <= 0 && <Warn>{tr('Renseigner au moins une boue active avec un flux de MES et une concentration > 0.')}</Warn>}
      <KPI items={[[tr('Débit mélange'), mix.state.V, 'm³/j'], [tr('MES'), mix.state.MES, 'kg/j'], [tr('MS'), mix.state.MS, 'kg/j'], [tr('MV / MS'), (mix.state.MS ? (mix.state.MV / mix.state.MS) * 100 : 0), '%']]} />
      <Card title={tr('Caractéristiques des boues')}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', fontSize: 12 }}>{tr('Paramètre')}</th>
                {p.sludges.map((s, i) => (
                  <th key={i} style={{ fontSize: 12 }}>
                    <label><input type="checkbox" checked={s.active} onChange={(e) => setS(i, { active: e.target.checked })} /> {tr('Boue {0}', i + 1)}</label>
                  </th>
                ))}
              </tr>
              <tr>
                <td style={{ fontSize: 12 }}>{tr('Préréglage')}</td>
                {p.sludges.map((s, i) => (
                  <td key={i}>
                    <select style={styles.inp} value={s.preset} disabled={!s.active} onChange={(e) => applyPreset(i, e.target.value)}>
                      {Object.keys(SLUDGE_PRESETS).map((n) => <option key={n} value={n}>{tr(n)}</option>)}
                    </select>
                  </td>
                ))}
              </tr>
              <tr>
                <td style={{ fontSize: 12 }}>{tr('Type (hydrolyse / solubilisation)')}</td>
                {p.sludges.map((s, i) => (
                  <td key={i}>
                    <select style={styles.inp} value={s.type} disabled={!s.active} onChange={(e) => setS(i, { type: e.target.value })}>
                      {SLUDGE_TYPE_NAMES.map((n) => <option key={n} value={n}>{tr(n)}</option>)}
                    </select>
                  </td>
                ))}
              </tr>
            </thead>
            <tbody>
              {FIELDS.map(([k, lab]) => {
                const um = /^(.*) \[([^\]]+)\]$/.exec(lab);
                const unit = um ? um[2] : '';
                const name = um ? tr(lab).replace(/ \[[^\]]*\]$/, '') : tr(lab);
                const uLab = unit ? ` [${trUnit(unitLabelFor(unit, unitSystem))}]` : '';
                return (
                <tr key={k}>
                  <td style={{ fontSize: 12, padding: '2px 8px 2px 0' }}>{name}{uLab}</td>
                  {p.sludges.map((s, i) => (
                    <td key={i}>
                      <input
                        type="number" step="any" style={{ ...styles.inp, width: 120 }} disabled={!s.active}
                        value={toDisplay(s[k], unit, unitSystem) ?? ''} onChange={(e) => setS(i, { [k]: e.target.value === '' ? '' : fromDisplay(Number(e.target.value), unit, unitSystem) })}
                      />
                    </td>
                  ))}
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title={tr('Bilan matière')}><StreamsTable streams={streams} /></Card>
    </NodeShell>
  );
};

export default BOUEMainPage;
