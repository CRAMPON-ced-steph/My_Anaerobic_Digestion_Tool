/* eslint-disable react/prop-types */
// « Show combined data » : matrices du bilan matière (57 lignes du classeur DigBil, numérotation conservée)
// de chaque node calculé, une colonne par node, regroupées par ligne de process.
import React, { useMemo } from 'react';
import { buildLines, lineLabel } from '../A_Transverse_fonction/digbil/lines';
import { nodeName } from './nodeNames';
import { useUnit } from '../context/UnitContext';
import { toDisplay, unitLabelFor } from '../utils/unitsConv';
import { MATRIX_ROWS, matrixColumns } from '../A_Transverse_fonction/digbil/matrix';

const fmtVal = (v) => {
  if (v === null || v === undefined) return '—';
  if (Math.abs(v) < 1e-9) return '0';
  return v.toLocaleString('fr-FR', { maximumSignificantDigits: 5 });
};

const cell = { padding: '4px 8px', border: '1px solid #ddd', fontSize: 12 };
const stickyNo = { ...cell, position: 'sticky', left: 0, background: '#f4f4f4', zIndex: 1, textAlign: 'right', fontWeight: 'bold', minWidth: 30 };
const stickyName = { ...cell, position: 'sticky', left: 40, background: '#f8f8f8', zIndex: 1, whiteSpace: 'nowrap' };

const DataFlowDisplay = ({ nodes, edges = [], onClose, currentLanguage }) => {
  const { unitSystem } = useUnit();
  const groups = useMemo(() => matrixColumns(buildLines(nodes, edges), lineLabel, (l) => nodeName(l, currentLanguage)), [nodes, edges, currentLanguage]);
  const cols = groups.flatMap((g) => g.cols);

  return (
    <div style={{ padding: 20, maxWidth: '100%', overflow: 'auto', position: 'relative', boxSizing: 'border-box' }}>
      {onClose && (
        <button
          onClick={onClose}
          title="Fermer"
          style={{ position: 'absolute', top: 16, right: 16, width: 26, height: 26, lineHeight: '24px', textAlign: 'center', padding: 0, background: 'rgba(0,0,0,0.08)', color: '#555', border: 'none', borderRadius: '50%', cursor: 'pointer', fontSize: 16, fontWeight: 'bold' }}
        >
          ×
        </button>
      )}
      <h2 style={{ marginTop: 0 }}>Données combinées — matrices du bilan matière</h2>
      {cols.length === 0 ? (
        <p style={{ color: '#888' }}>Aucun node calculé. Lancer « ⚙ Calc. All » ou ouvrir un node puis « Retour au schéma ».</p>
      ) : (
        <>
          <table style={{ borderCollapse: 'collapse', backgroundColor: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }}>
            <thead>
              <tr>
                <th style={{ ...stickyNo, top: 0 }} rowSpan={2}>N°</th>
                <th style={{ ...stickyName, top: 0, textAlign: 'left' }} rowSpan={2}>Paramètre (nom dans le classeur)</th>
                <th style={{ ...cell, background: '#f4f4f4' }} rowSpan={2}>Unité</th>
                {groups.map((g) => (
                  <th key={g.name} colSpan={g.cols.length} style={{ ...cell, background: '#c8e6c9', color: '#1b5e20' }}>{g.name}</th>
                ))}
              </tr>
              <tr>
                {cols.map((c) => (
                  <th key={c.id} style={{ ...cell, background: c.secondary ? '#fff8e1' : '#f4f4f4', whiteSpace: 'nowrap' }}>{c.title}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MATRIX_ROWS.map(([n, nom, lab, unit], i) => {
                const vide = cols.every((c) => c.values[i] === null);
                return (
                  <tr key={n} style={vide ? { color: '#aaa' } : undefined}>
                    <td style={stickyNo}>{n}</td>
                    <td style={stickyName}>{lab} <span style={{ color: '#999', fontSize: 10 }}>({nom})</span></td>
                    <td style={{ ...cell, color: '#666', textAlign: 'center' }}>{unitLabelFor(unit, unitSystem)}</td>
                    {cols.map((c) => (
                      <td key={c.id} style={{ ...cell, textAlign: 'right' }}>{fmtVal(toDisplay(c.values[i], unit, unitSystem))}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p style={{ fontSize: 11, color: '#777', maxWidth: 720 }}>
            Numérotation = lignes de la matrice du classeur 131002_My_DigBil. « — » : ligne d&apos;entrée du classeur que le modèle ne porte pas (DBO, fractions de P, fibres/lipides/glucides/protides…).
            Les lignes « _h » (sortie d&apos;hydrolyse dans le classeur) reprennent les valeurs du flux affiché. Colonnes jaunes : flux secondaires du node (centrat, entrée du digesteur).
          </p>
        </>
      )}
    </div>
  );
};

export default DataFlowDisplay;
