/* eslint-disable react/prop-types */
// Feuille OPEX d'un node (paramètres propres + tableau des coûts) et bloc OPEX réutilisé dans les rapports.
import React from 'react';
import { Card, Grid, NumField, KPI, fmt } from './SludgeCommon';
import { useUnit } from '../context/UnitContext';
import { toDisplay, unitLabelFor } from '../utils/unitsConv';
import { tr, trUnit } from '../A_Transverse_fonction/digbil/i18n';
import { OPEX_PARAMS, PUMPS, pumpFields, opexDefaults, opexNode, getPrices } from '../A_Transverse_fonction/digbil/opex';

const th = { textAlign: 'right', padding: '4px 10px', background: '#e8f5e9', fontSize: 12, borderBottom: '1px solid #c8e6c9' };
const td = { textAlign: 'right', padding: '3px 10px', fontSize: 12, borderBottom: '1px solid #eee' };

export const OpexTable = ({ opex }) => {
  const { unitSystem } = useUnit();
  const q = (l) => `${fmt(toDisplay(l.q, l.unit, unitSystem))} ${trUnit(unitLabelFor(l.unit, unitSystem))}`;
  const pu = (l) => `${fmt(toDisplay(l.pu, l.puUnit, unitSystem), 2)} ${unitLabelFor(l.puUnit, unitSystem)}`;
  return (
  <table style={{ borderCollapse: 'collapse', width: '100%' }}>
    <thead>
      <tr>
        <th style={{ ...th, textAlign: 'left' }}>{tr('Poste')}</th><th style={th}>{tr('Quantité')}</th><th style={th}>{tr('Prix unitaire')}</th><th style={th}>{unitLabelFor('€', unitSystem)}/{trUnit('j')}</th>
      </tr>
    </thead>
    <tbody>
      {opex.lignes.map((l, i) => (
        <tr key={i}>
          <td style={{ ...td, textAlign: 'left' }}>{l.lib}</td>
          <td style={td}>{q(l)}</td>
          <td style={td}>{pu(l)}</td>
          <td style={td}>{fmt(l.eur)}</td>
        </tr>
      ))}
      <tr>
        <td style={{ ...td, textAlign: 'left', fontWeight: 'bold' }} colSpan={3}>{tr("Coût d'exploitation")}</td>
        <td style={{ ...td, fontWeight: 'bold' }}>{fmt(opex.cout)}</td>
      </tr>
      {opex.recette > 0 && (
        <>
          {opex.recetteLignes.map((l, i) => (
            <tr key={`r${i}`}>
              <td style={{ ...td, textAlign: 'left' }}>{tr('Recette — {0}', l.lib)}</td>
              <td style={td}>{q(l)}</td>
              <td style={td}>{pu(l)}</td>
              <td style={{ ...td, color: '#2e7d32' }}>− {fmt(l.eur)}</td>
            </tr>
          ))}
          <tr>
            <td style={{ ...td, textAlign: 'left', fontWeight: 'bold' }} colSpan={3}>{tr('Coût net')}</td>
            <td style={{ ...td, fontWeight: 'bold' }}>{fmt(opex.net)}</td>
          </tr>
        </>
      )}
    </tbody>
  </table>
  );
};

/** Bloc OPEX en lecture seule (rapports). */
export const OpexBlock = ({ label, result, userParams }) => {
  const opex = opexNode(label, result, userParams, getPrices());
  if (!opex.lignes.length) return <div style={{ fontSize: 12, color: '#666' }}>{tr('Pas de poste de coût pour ce node.')}</div>;
  return (
    <div>
      <KPI items={[[tr('Coût'), opex.cout, '€/j'], [tr('Recette'), opex.recette, '€/j'], [tr('Net'), opex.net, '€/j'], [tr('Net annuel'), (opex.net * 365) / 1000, 'k€/an']]} />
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
      <span>{tr(lab)}</span>
      <select style={selStyle} value={cur[k]} onChange={(e) => set(k)(e.target.value)}>
        {opts.map(([v, l]) => <option key={v} value={v}>{tr(l)}</option>)}
      </select>
    </label>
  ) : <NumField key={k} label={tr(lab)} unit={unit} value={cur[k]} onChange={set(k)} />);
  if (!fields.length && !pumps.length) return <Card title={tr('Équipements')}><div style={{ fontSize: 13 }}>{tr("Ce node n'a pas d'équipement à paramétrer.")}</div></Card>;
  return (
    <>
      {pumps.length > 0 && (
        <Card title={tr('Pompages')}>
          <Grid>{pumps.map(field)}</Grid>
          <div style={{ fontSize: 11, color: '#666', marginTop: 8 }}>
            {tr('Électricité = volume pompé × hauteur × 9,81 / (3600 × rendement). Nombre de pompes et durée de marche fixent le débit unitaire affiché dans l\'OPEX ({0} groupe(s)).', (PUMPS[label] || []).length)}
          </div>
        </Card>
      )}
      {fields.length > 0 && (
        <Card title={label.startsWith('DIGESTION') ? tr('Digesteur : agitation, thermique, biogaz') : tr('Procédé')}>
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
    <Card title={tr("Estimation des coûts d'exploitation")}>
      {result?.state ? (
        opex.lignes.length ? <OpexBlock label={label} result={result} userParams={params} /> : <div style={{ fontSize: 13 }}>{tr('Ce node ne génère pas de coût propre.')}</div>
      ) : <div style={{ fontSize: 13 }}>{tr('Calculer le node pour estimer son OPEX.')}</div>}
      <div style={{ fontSize: 11, color: '#666', marginTop: 8 }}>{tr('Prix unitaires : menu « Open OPEX » (onglet Digestion anaérobie). Pompes, thermique et biogaz : onglet Équipements.')}</div>
    </Card>
  );
};
