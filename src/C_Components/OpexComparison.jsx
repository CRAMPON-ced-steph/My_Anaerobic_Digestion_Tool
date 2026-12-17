/* eslint-disable react/prop-types */
// Tableau comparatif des OPEX, une colonne par ligne de process (+ total).
import { nodeName } from './nodeNames';
import React, { useMemo } from 'react';
import { buildLines, lineLabel } from '../A_Transverse_fonction/digbil/lines';
import { CATS, getPrices, opexLine, sumOpex } from '../A_Transverse_fonction/digbil/opex';
import { fmt, styles as S } from './SludgeCommon';
import { useUnit } from '../context/UnitContext';
import { toDisplay, unitLabelFor } from '../utils/unitsConv';

const th = { textAlign: 'right', padding: '5px 10px', background: '#e8f5e9', fontSize: 12, borderBottom: '1px solid #c8e6c9' };
const td = { textAlign: 'right', padding: '3px 10px', fontSize: 12, borderBottom: '1px solid #eee' };
export const lineChain = (line) => line.nodes.map((n) => nodeName(n.data?.label)).join(' → ');

/** Noms de ligne saisis, clés = id du premier nœud de la ligne. */
export const OpexComparisonTable = ({ nodes, edges }) => {
  const { unitSystem } = useUnit();
  const prices = getPrices();
  const lines = useMemo(() => buildLines(nodes, edges), [nodes, edges]);
  const res = lines.map((l) => opexLine(l, prices));
  const tot = sumOpex(res);
  const cols = [...lines.map((l, i) => ({ key: l.key, name: lineLabel(l), o: res[i], line: l })), ...(lines.length > 1 ? [{ key: 'tot', name: 'Total', o: tot }] : [])];
  const rows = [
    ...CATS.map(([k, lab]) => [lab, (o) => o.parCat[k] || 0, 0]),
    ['Coût d\'exploitation', (o) => o.cout, 1],
    ['Recette biogaz', (o) => -o.recette, 0],
    ['Coût net', (o) => o.net, 1],
    [`Coût net annuel [${unitLabelFor('k€/an', unitSystem)}]`, (o) => o.kEurAn, 1],
    [`MS entrante [${unitLabelFor('t/j', unitSystem)}]`, (o) => o.msIn_t_j, 2, 't/j'],
    [`Coût net / ${unitSystem === 'US' ? 'ton' : 't'} MS entrante [${unitLabelFor('€/t', unitSystem)} MS]`, (o) => o.eurParTMS, 1, '€/t'],
    ['Électricité [kWh/j]', (o) => o.kWh, 2],
    [`Méthane produit [${unitLabelFor('Nm³/j', unitSystem)}]`, (o) => o.methane, 2, 'Nm³/j'],
    [`Gâteau évacué [${unitLabelFor('t/j', unitSystem)}]`, (o) => o.gateau_t_j, 2, 't/j'],
  ];
  if (!lines.length) return <div style={{ padding: 16 }}>Aucune ligne : ajouter des nodes au schéma.</div>;
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            <th style={{ ...th, textAlign: 'left' }}>{unitLabelFor('€/j', unitSystem)} sauf indication</th>
            {cols.map((c) => (
              <th key={c.key} style={{ ...th, minWidth: 150 }}>
                {c.name}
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
          {rows.map(([lab, f, bold, u]) => (
            <tr key={lab} style={bold === 1 ? { background: '#f1f8f1' } : undefined}>
              <td style={{ ...td, textAlign: 'left', fontWeight: bold === 1 ? 'bold' : 'normal' }}>{lab}</td>
              {cols.map((c) => {
                const v = f(c.o);
                return <td key={c.key} style={{ ...td, fontWeight: bold === 1 ? 'bold' : 'normal' }}>{v === null || v === undefined ? '—' : fmt(toDisplay(v, u, unitSystem))}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const OpexComparison = ({ nodes, edges, onClose }) => {
  return (
    <div style={{ ...S.overlay, zIndex: 2100 }}>
      <div style={{ ...S.modal, maxWidth: 1200 }}>
        <div style={S.head}><b>📊 OPEX comparé par ligne</b><button style={{ ...S.btn, background: '#c62828', color: '#fff' }} onClick={onClose}>✕</button></div>
        <div style={S.body}>
          <OpexComparisonTable nodes={nodes} edges={edges} />
          <div style={{ fontSize: 11, color: '#666', marginTop: 10 }}>
            Une ligne = un ensemble de nodes reliés ; son nom se règle avec le bouton « 🏷 Line Name ». Lancer « ⚙ Calc. All » pour recalculer toutes les lignes avant de comparer ; les prix se règlent dans « Open OPEX » (onglet Digestion anaérobie).
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpexComparison;
