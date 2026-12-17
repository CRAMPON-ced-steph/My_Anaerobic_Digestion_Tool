/* eslint-disable react/prop-types */
// Composants UI partagés par les nodes de digestion anaérobie.
import React from 'react';
import { DISPLAY_ROWS, withRatios } from '../A_Transverse_fonction/digbil/sludgeState';
import { useUnit } from '../context/UnitContext';
import { toDisplay, fromDisplay, unitLabelFor } from '../utils/unitsConv';
import { tr, trUnit, locale } from '../A_Transverse_fonction/digbil/i18n';

export const fmt = (v, d = 1) => {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  if (typeof v !== 'number') return String(v);
  if (Math.abs(v) < 1e-9) return '0';
  const a = Math.abs(v);
  const dec = a >= 1000 ? 0 : a >= 100 ? 1 : a >= 10 ? d : Math.max(d, 2);
  return v.toLocaleString(locale(), { maximumFractionDigits: dec, minimumFractionDigits: 0 });
};

export { getUpstream, getUpstreams, buildResult } from '../A_Transverse_fonction/digbil/result';

const S = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1500, display: 'flex', justifyContent: 'center', alignItems: 'stretch', padding: 16 },
  modal: { background: '#fff', borderRadius: 8, width: '100%', maxWidth: 1150, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.35)' },
  head: { background: '#1b5e20', color: '#fff', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  body: { padding: 20, overflowY: 'auto', flex: 1, background: '#fafafa' },
  foot: { padding: '12px 20px', borderTop: '1px solid #ddd', display: 'flex', gap: 10, justifyContent: 'flex-end', background: '#fff' },
  btn: { padding: '8px 16px', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 'bold', fontSize: 13 },
  card: { background: '#fff', border: '1px solid #dde3dd', borderRadius: 6, padding: '12px 16px', marginBottom: 16 },
  h: { margin: '0 0 10px 0', fontSize: 14, color: '#1b5e20' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '8px 24px' },
  lab: { fontSize: 12, color: '#444', display: 'flex', flexDirection: 'column', gap: 2 },
  inp: { padding: '5px 8px', border: '1px solid #bbb', borderRadius: 4, fontSize: 13 },
  warn: { background: '#fff3e0', border: '1px solid #ffb74d', padding: 10, borderRadius: 6, color: '#8a4b00', fontSize: 13, marginBottom: 14 },
};
export const styles = S;

export const NodeShell = ({ title, subtitle, onSend, onGoBack, canSend = true, extraTabs, children }) => {
  const [tab, setTab] = React.useState('Design');
  const names = ['Design', ...Object.keys(extraTabs || {})];
  const tabBtn = (n) => ({
    ...S.btn, borderRadius: '4px 4px 0 0', background: tab === n ? '#fafafa' : 'rgba(255,255,255,0.18)',
    color: tab === n ? '#1b5e20' : '#fff', padding: '6px 16px',
  });
  return (
    <div style={S.overlay}>
      <div style={S.modal}>
        <div style={{ ...S.head, paddingBottom: names.length > 1 ? 0 : 12, flexWrap: 'wrap' }}>
          <div style={{ paddingBottom: names.length > 1 ? 8 : 0 }}>
            <div style={{ fontSize: 18, fontWeight: 'bold' }}>{title}</div>
            {subtitle && <div style={{ fontSize: 12, opacity: 0.85 }}>{subtitle}</div>}
          </div>
          <button style={{ ...S.btn, background: '#c62828', color: '#fff', marginBottom: names.length > 1 ? 8 : 0 }} onClick={onGoBack}>✕</button>
          {names.length > 1 && (
            <div style={{ display: 'flex', gap: 4, width: '100%' }}>
              {names.map((n) => <button key={n} style={tabBtn(n)} onClick={() => setTab(n)}>{tr(n)}</button>)}
            </div>
          )}
        </div>
        <div style={S.body}>{tab === 'Design' ? children : extraTabs?.[tab]}</div>
        <div style={S.foot}>
          <button style={{ ...S.btn, background: '#eee' }} onClick={onGoBack}>{tr('Annuler')}</button>
          <button
            style={{ ...S.btn, background: canSend ? '#2e7d32' : '#9e9e9e', color: '#fff' }}
            disabled={!canSend}
            onClick={() => { onSend(); onGoBack(); }}
          >
            ✔ {tr('Valider et retourner au flow')}
          </button>
        </div>
      </div>
    </div>
  );
};

export const Card = ({ title, children }) => (
  <div style={S.card}>
    {title && <h4 style={S.h}>{title}</h4>}
    {children}
  </div>
);

export const Warn = ({ children }) => <div style={S.warn}>{children}</div>;

export const Grid = ({ children }) => <div style={S.grid}>{children}</div>;

export const NumField = ({ label, value, onChange, unit, step = 'any', min }) => {
  const { unitSystem } = useUnit();
  const shown = toDisplay(value, unit, unitSystem);
  return (
    <label style={S.lab}>
      <span>{label}{unit ? ` [${trUnit(unitLabelFor(unit, unitSystem))}]` : ''}</span>
      <input
        type="number" step={step} min={min} style={S.inp}
        value={shown === '' || shown === null || shown === undefined ? '' : shown}
        onChange={(e) => onChange(e.target.value === '' ? '' : fromDisplay(Number(e.target.value), unit, unitSystem))}
      />
    </label>
  );
};

export const SelectField = ({ label, value, onChange, options }) => (
  <label style={S.lab}>
    <span>{label}</span>
    <select style={S.inp} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => (typeof o === 'string'
        ? <option key={o} value={o}>{o}</option>
        : <option key={o.value} value={o.value}>{o.label}</option>))}
    </select>
  </label>
);

export const CheckField = ({ label, value, onChange }) => (
  <label style={{ ...S.lab, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
    <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
    <span>{label}</span>
  </label>
);

export const KPI = ({ items }) => {
  const { unitSystem } = useUnit();
  return (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
    {items.map(([k, v, u]) => (
      <div key={k} style={{ background: '#e8f5e9', borderRadius: 6, padding: '8px 14px', minWidth: 140 }}>
        <div style={{ fontSize: 11, color: '#2e7d32' }}>{k}</div>
        <div style={{ fontSize: 17, fontWeight: 'bold', color: '#1b5e20' }}>{typeof v === 'number' ? fmt(toDisplay(v, u, unitSystem)) : v}{u ? <span style={{ fontSize: 11, fontWeight: 'normal' }}> {trUnit(unitLabelFor(u, unitSystem))}</span> : null}</div>
      </div>
    ))}
  </div>
  );
};

const th = { textAlign: 'right', padding: '4px 10px', background: '#e8f5e9', fontSize: 12, borderBottom: '1px solid #c8e6c9' };
const td = { textAlign: 'right', padding: '3px 10px', fontSize: 12, borderBottom: '1px solid #eee' };

/** Tableau de bilan : une colonne par flux (kg/j + g/L). */
export const StreamsTable = ({ streams }) => {
  const { unitSystem } = useUnit();
  const cols = streams.map((s) => ({ ...s, st: withRatios(s.state) }));
  const dv = (v, u) => toDisplay(v, u, unitSystem);
  const ul = (u) => trUnit(unitLabelFor(u, unitSystem));
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            <th style={{ ...th, textAlign: 'left' }}>{tr('Paramètre')}</th>
            {cols.map((c) => (
              <th key={c.name} colSpan={2} style={{ ...th, textAlign: 'center' }}>{c.name}</th>
            ))}
          </tr>
          <tr>
            <th style={{ ...th, textAlign: 'left' }} />
            {cols.map((c) => (
              <React.Fragment key={c.name}>
                <th style={th}>{ul('kg/j')}</th>
                <th style={th}>{ul('g/L')}</th>
              </React.Fragment>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ ...td, textAlign: 'left', fontWeight: 'bold' }}>{tr('Débit')} [{ul('m³/j')}]</td>
            {cols.map((c) => (
              <td key={c.name} colSpan={2} style={{ ...td, fontWeight: 'bold', textAlign: 'center' }}>{fmt(dv(c.st.V, 'm³/j'))}</td>
            ))}
          </tr>
          {DISPLAY_ROWS.map(([k, fr]) => (
            <tr key={k}>
              <td style={{ ...td, textAlign: 'left' }}>{tr(fr)}</td>
              {cols.map((c) => (
                <React.Fragment key={c.name}>
                  <td style={td}>{fmt(dv(c.st[k], 'kg/j'))}</td>
                  <td style={{ ...td, color: '#666' }}>{fmt(dv(c.st[`c_${k}`], 'g/L'))}</td>
                </React.Fragment>
              ))}
            </tr>
          ))}
          <tr>
            <td style={{ ...td, textAlign: 'left' }}>{tr('MV / MS')} [%]</td>
            {cols.map((c) => (
              <td key={c.name} colSpan={2} style={{ ...td, textAlign: 'center' }}>{fmt(c.st.MVsurMS * 100)}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
};

/** Hook minimal d'état de paramètres initialisé depuis nodeData.inputData. */
export function useParams(nodeData, defaults) {
  const [p, setP] = React.useState({ ...defaults, ...(nodeData?.inputData || {}) });
  const set = (k) => (v) => setP((prev) => ({ ...prev, [k]: v }));
  return [p, set, setP];
}
