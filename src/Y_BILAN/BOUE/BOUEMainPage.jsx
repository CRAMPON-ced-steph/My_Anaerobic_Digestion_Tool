/* eslint-disable react/prop-types */
// Node BOUE — saisie et mélange de 1 à 4 boues (Melange.cls / Mixture.cls de 131002_My_DigBil).
import React, { useMemo } from 'react';
import { NodeShell, Card, KPI, StreamsTable, buildResult, useParams, styles, Warn } from '../../C_Components/SludgeCommon';
import { SLUDGE_PRESETS, SLUDGE_TYPE_NAMES } from '../../A_Transverse_fonction/digbil/sludgeTypes';
import { mixSludges, sludgeFromInputs } from '../../A_Transverse_fonction/digbil/mixture';
import { pureState } from '../../A_Transverse_fonction/digbil/sludgeState';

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

const emptySludge = () => ({ active: false, preset: 'Primaire', ...SLUDGE_PRESETS.Primaire, MEST: 0 });
const DEFAULTS = {
  sludges: [
    { active: true, preset: 'Primaire', ...SLUDGE_PRESETS.Primaire, MEST: 1727 },
    { active: true, preset: 'Primaire', ...SLUDGE_PRESETS.Primaire, MEST: 1727, type: 'faible ch. Dec' },
    emptySludge(), emptySludge(),
  ],
};

const BOUEMainPage = ({ title, nodeData, nodeId, onSendData, onGoBack }) => {
  const [p, , setP] = useParams(nodeData, DEFAULTS);

  const setS = (i, patch) => setP((prev) => ({ ...prev, sludges: prev.sludges.map((s, k) => (k === i ? { ...s, ...patch } : s)) }));
  const applyPreset = (i, name) => setS(i, { preset: name, ...SLUDGE_PRESETS[name] });

  const mix = useMemo(() => mixSludges(p.sludges.filter((s) => s.active)), [p]);
  const perSludge = p.sludges.map((s) => (s.active && s.MEST > 0 ? pureState(sludgeFromInputs(s).state) : null));

  const send = () => onSendData({
    result: buildResult({
      nodeId, label: 'BOUE', upstream: null, state: mix.state,
      extra: { Pfrac: mix.Pfrac, typeWeights: mix.typeWeights, hydrolysed: false, steam_m3_j: 0 },
    }),
    inputData: p,
  });

  const streams = [
    ...perSludge.map((s, i) => (s ? { name: `Boue ${i + 1}`, state: s } : null)).filter(Boolean),
    { name: 'Mélange', state: mix.state },
  ];

  return (
    <NodeShell title={`${title} — Boues d'entrée`} subtitle="Mélange de 1 à 4 boues (valeurs par défaut : feuille P-Input)" onSend={send} onGoBack={onGoBack} canSend={mix.state.V > 0}>
      {mix.state.V <= 0 && <Warn>Renseigner au moins une boue active avec un flux de MES et une concentration &gt; 0.</Warn>}
      <KPI items={[['Débit mélange', mix.state.V, 'm³/j'], ['MES', mix.state.MES, 'kg/j'], ['MS', mix.state.MS, 'kg/j'], ['MV / MS', (mix.state.MS ? (mix.state.MV / mix.state.MS) * 100 : 0), '%']]} />
      <Card title="Caractéristiques des boues">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', fontSize: 12 }}>Paramètre</th>
                {p.sludges.map((s, i) => (
                  <th key={i} style={{ fontSize: 12 }}>
                    <label><input type="checkbox" checked={s.active} onChange={(e) => setS(i, { active: e.target.checked })} /> Boue {i + 1}</label>
                  </th>
                ))}
              </tr>
              <tr>
                <td style={{ fontSize: 12 }}>Préréglage</td>
                {p.sludges.map((s, i) => (
                  <td key={i}>
                    <select style={styles.inp} value={s.preset} disabled={!s.active} onChange={(e) => applyPreset(i, e.target.value)}>
                      {Object.keys(SLUDGE_PRESETS).map((n) => <option key={n}>{n}</option>)}
                    </select>
                  </td>
                ))}
              </tr>
              <tr>
                <td style={{ fontSize: 12 }}>Type (hydrolyse / solubilisation)</td>
                {p.sludges.map((s, i) => (
                  <td key={i}>
                    <select style={styles.inp} value={s.type} disabled={!s.active} onChange={(e) => setS(i, { type: e.target.value })}>
                      {SLUDGE_TYPE_NAMES.map((n) => <option key={n}>{n}</option>)}
                    </select>
                  </td>
                ))}
              </tr>
            </thead>
            <tbody>
              {FIELDS.map(([k, lab]) => (
                <tr key={k}>
                  <td style={{ fontSize: 12, padding: '2px 8px 2px 0' }}>{lab}</td>
                  {p.sludges.map((s, i) => (
                    <td key={i}>
                      <input
                        type="number" step="any" style={{ ...styles.inp, width: 120 }} disabled={!s.active}
                        value={s[k] ?? ''} onChange={(e) => setS(i, { [k]: e.target.value === '' ? '' : Number(e.target.value) })}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title="Bilan matière"><StreamsTable streams={streams} /></Card>
    </NodeShell>
  );
};

export default BOUEMainPage;
