/* eslint-disable react/prop-types */
// Feuille OPEX d'un node (paramètres propres + tableau des coûts) et bloc OPEX réutilisé dans les rapports.
import React from 'react';
import { Card, Grid, NumField, KPI, fmt } from './SludgeCommon';
import { OPEX_PARAMS, PUMPS, pumpFields, opexDefaults, opexNode, getPrices } from '../A_Transverse_fonction/digbil/opex';

const th = { textAlign: 'right', padding: '4px 10px', background: '#e8f5e9', fontSize: 12, borderBottom: '1px solid #c8e6c9' };
const td = { textAlign: 'right', padding: '3px 10px', fontSize: 12, borderBottom: '1px solid #eee' };

export const OpexTable = ({ opex }) => (
  <table style={{ borderCollapse: 'collapse', width: '100%' }}>
    <thead>
      <tr>
        <th style={{ ...th, textAlign: 'left' }}>Poste</th><th style={th}>Quantité</th><th style={th}>Prix unitaire</th><th style={th}>€/j</th>
      </tr>
    </thead>
    <tbody>
      {opex.lignes.map((l, i) => (
        <tr key={i}>
          <td style={{ ...td, textAlign: 'left' }}>{l.lib}</td>
          <td style={td}>{fmt(l.q)} {l.unit}</td>
          <td style={td}>{fmt(l.pu, 2)} {l.puUnit}</td>
          <td style={td}>{fmt(l.eur)}</td>
        </tr>
      ))}
      <tr>
        <td style={{ ...td, textAlign: 'left', fontWeight: 'bold' }} colSpan={3}>Coût d&apos;exploitation</td>
        <td style={{ ...td, fontWeight: 'bold' }}>{fmt(opex.cout)}</td>
      </tr>
      {opex.recette > 0 && (
        <>
          {opex.recetteLignes.map((l, i) => (
            <tr key={`r${i}`}>
              <td style={{ ...td, textAlign: 'left' }}>Recette — {l.lib}</td>
              <td style={td}>{fmt(l.q)} {l.unit}</td>
              <td style={td}>{fmt(l.pu, 2)} {l.puUnit}</td>
              <td style={{ ...td, color: '#2e7d32' }}>− {fmt(l.eur)}</td>
            </tr>
          ))}
          <tr>
            <td style={{ ...td, textAlign: 'left', fontWeight: 'bold' }} colSpan={3}>Coût net</td>
            <td style={{ ...td, fontWeight: 'bold' }}>{fmt(opex.net)}</td>
          </tr>
        </>
      )}
    </tbody>
  </table>
);

/** Bloc OPEX en lecture seule (rapports). */
export const OpexBlock = ({ label, result, userParams }) => {
  const opex = opexNode(label, result, userParams, getPrices());
  if (!opex.lignes.length) return <div style={{ fontSize: 12, color: '#666' }}>Pas de poste de coût pour ce node.</div>;
  return (
    <div>
      <KPI items={[['Coût', opex.cout, '€/j'], ['Recette', opex.recette, '€/j'], ['Net', opex.net, '€/j'], ['Net annuel', (opex.net * 365) / 1000, 'k€/an']]} />
      <OpexTable opex={opex} />
    </div>
  );
};

const selStyle = { padding: '4px 6px', border: '1px solid #bbb', borderRadius: 4, fontSize: 13 };

/** Onglet Équipements d'un node : pompages, thermique, agitation, biogaz. Stocké dans p.opex. */
export const EquipTab = ({ label, params, onChange }) => {
  const fields = OPEX_PARAMS[label] || [];
  const pumps = pumpFields(label);
  const cur = { ...opexDefaults(label), ...(params || {}) };
  const set = (k) => (v) => onChange({ ...(params || {}), [k]: v });
  const field = ([k, lab, unit, , opts]) => (opts ? (
    <label key={k} style={{ display: 'flex', flexDirection: 'column', fontSize: 12, gap: 2 }}>
      <span>{lab}</span>
      <select style={selStyle} value={cur[k]} onChange={(e) => set(k)(e.target.value)}>
        {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  ) : <NumField key={k} label={lab} unit={unit} value={cur[k]} onChange={set(k)} />);
  if (!fields.length && !pumps.length) return <Card title="Équipements"><div style={{ fontSize: 13 }}>Ce node n&apos;a pas d&apos;équipement à paramétrer.</div></Card>;
  return (
    <>
      {pumps.length > 0 && (
        <Card title="Pompages">
          <Grid>{pumps.map(field)}</Grid>
          <div style={{ fontSize: 11, color: '#666', marginTop: 8 }}>
            Électricité = volume pompé × hauteur × 9,81 / (3600 × rendement). Nombre de pompes et durée de marche fixent le débit unitaire affiché dans l&apos;OPEX ({(PUMPS[label] || []).length} groupe(s)).
          </div>
        </Card>
      )}
      {fields.length > 0 && (
        <Card title={label.startsWith('DIGESTION') ? 'Digesteur : agitation, thermique, biogaz' : 'Procédé'}>
          <Grid>{fields.map(field)}</Grid>
        </Card>
      )}
    </>
  );
};

/** Onglet OPEX d'un node (tableau des coûts ; les paramètres sont dans l'onglet Équipements). */
export const OpexTab = ({ label, result, params }) => {
  const opex = opexNode(label, result, params, getPrices());
  return (
    <Card title="Estimation des coûts d'exploitation">
      {result?.state ? (
        opex.lignes.length ? <OpexBlock label={label} result={result} userParams={params} /> : <div style={{ fontSize: 13 }}>Ce node ne génère pas de coût propre.</div>
      ) : <div style={{ fontSize: 13 }}>Calculer le node pour estimer son OPEX.</div>}
      <div style={{ fontSize: 11, color: '#666', marginTop: 8 }}>Prix unitaires : menu « Open OPEX » (onglet Digestion anaérobie). Pompes, thermique et biogaz : onglet Équipements.</div>
    </Card>
  );
};
