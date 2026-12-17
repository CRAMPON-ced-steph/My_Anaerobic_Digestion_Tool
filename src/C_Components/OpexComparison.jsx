/* eslint-disable react/prop-types */
// Tableau comparatif des OPEX, une colonne par ligne de process (+ total).
import React, { useMemo, useState } from 'react';
import { buildLines } from '../A_Transverse_fonction/digbil/lines';
import { CATS, getPrices, opexLine, sumOpex } from '../A_Transverse_fonction/digbil/opex';
import { fmt, styles as S } from './SludgeCommon';

const th = { textAlign: 'right', padding: '5px 10px', background: '#e8f5e9', fontSize: 12, borderBottom: '1px solid #c8e6c9' };
const td = { textAlign: 'right', padding: '3px 10px', fontSize: 12, borderBottom: '1px solid #eee' };
const NAMES_KEY = 'dig_line_names';
const loadNames = () => { try { return JSON.parse(localStorage.getItem(NAMES_KEY) || '{}'); } catch { return {}; } };

export const lineChain = (line) => line.nodes.map((n) => n.data?.label).join(' → ');

/** Noms de ligne saisis, clés = id du premier nœud de la ligne. */
export const useLineNames = () => {
  const [names, setNames] = useState(loadNames);
  const rename = (key, v) => {
    const next = { ...names, [key]: v };
    setNames(next);
    try { localStorage.setItem(NAMES_KEY, JSON.stringify(next)); } catch { /* stockage indisponible */ }
  };
  return [names, rename];
};

export const OpexComparisonTable = ({ nodes, edges, names = {}, onRename }) => {
  const prices = getPrices();
  const lines = useMemo(() => buildLines(nodes, edges), [nodes, edges]);
  const res = lines.map((l) => opexLine(l, prices));
  const tot = sumOpex(res);
  const cols = [...lines.map((l, i) => ({ key: l.key, name: names[l.key] || `Ligne ${l.index}`, o: res[i], line: l })), ...(lines.length > 1 ? [{ key: 'tot', name: 'Total', o: tot }] : [])];
  const rows = [
    ...CATS.map(([k, lab]) => [lab, (o) => o.parCat[k] || 0, 0]),
    ['Coût d\'exploitation', (o) => o.cout, 1],
    ['Recette biogaz', (o) => -o.recette, 0],
    ['Coût net', (o) => o.net, 1],
    ['Coût net annuel [k€/an]', (o) => o.kEurAn, 1],
    ['MS entrante [t/j]', (o) => o.msIn_t_j, 2],
    ['Coût net / t MS entrante [€/t MS]', (o) => o.eurParTMS, 1],
    ['Électricité [kWh/j]', (o) => o.kWh, 2],
    ['Méthane produit [Nm³/j]', (o) => o.methane, 2],
    ['Gâteau évacué [t/j]', (o) => o.gateau_t_j, 2],
  ];
  if (!lines.length) return <div style={{ padding: 16 }}>Aucune ligne : ajouter des nodes au schéma.</div>;
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            <th style={{ ...th, textAlign: 'left' }}>€/j sauf indication</th>
            {cols.map((c) => (
              <th key={c.key} style={{ ...th, minWidth: 150 }}>
                {onRename && c.line ? <input style={{ ...S.inp, width: 130, textAlign: 'right', fontWeight: 'bold' }} value={c.name} onChange={(e) => onRename(c.key, e.target.value)} /> : c.name}
              </th>
            ))}
          </tr>
          <tr>
            <td style={{ ...td, textAlign: 'left', fontSize: 11, color: '#666' }}>Chaîne</td>
            {cols.map((c) => <td key={c.key} style={{ ...td, fontSize: 10, color: '#666' }}>{c.line ? lineChain(c.line) : ''}</td>)}
          </tr>
          <tr>
            <td style={{ ...td, textAlign: 'left', fontSize: 11, color: '#666' }}>Nodes calculés</td>
            {cols.map((c) => <td key={c.key} style={{ ...td, fontSize: 11, color: c.o.nbCalcules < c.o.nbNodes ? '#c62828' : '#666' }}>{c.o.nbCalcules} / {c.o.nbNodes}</td>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(([lab, f, bold]) => (
            <tr key={lab} style={bold === 1 ? { background: '#f1f8f1' } : undefined}>
              <td style={{ ...td, textAlign: 'left', fontWeight: bold === 1 ? 'bold' : 'normal' }}>{lab}</td>
              {cols.map((c) => {
                const v = f(c.o);
                return <td key={c.key} style={{ ...td, fontWeight: bold === 1 ? 'bold' : 'normal' }}>{v === null || v === undefined ? '—' : fmt(v)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const OpexComparison = ({ nodes, edges, onClose }) => {
  const [names, rename] = useLineNames();
  return (
    <div style={{ ...S.overlay, zIndex: 2100 }}>
      <div style={{ ...S.modal, maxWidth: 1200 }}>
        <div style={S.head}><b>📊 OPEX comparé par ligne</b><button style={{ ...S.btn, background: '#c62828', color: '#fff' }} onClick={onClose}>✕</button></div>
        <div style={S.body}>
          <OpexComparisonTable nodes={nodes} edges={edges} names={names} onRename={rename} />
          <div style={{ fontSize: 11, color: '#666', marginTop: 10 }}>
            Une ligne = un ensemble de nodes reliés. Lancer « ⚙ Calc. All » pour recalculer toutes les lignes avant de comparer ; les prix se règlent dans « 💶 Prix OPEX ».
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpexComparison;
