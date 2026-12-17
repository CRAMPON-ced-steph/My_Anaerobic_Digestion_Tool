/* eslint-disable react/prop-types */
// Fenêtre de réglage des prix unitaires de l'OPEX (équivalent du panneau OPEX de l'outil d'incinération).
import React, { useState } from 'react';
import { PRICE_DEFAULTS, PRICE_LABELS, getPrices, setPrices } from '../A_Transverse_fonction/digbil/opex';
import { styles as S } from './SludgeCommon';

const OpexPrices = ({ onClose, onChange }) => {
  const [p, setP] = useState(getPrices());
  const save = () => { setPrices(p); onChange?.(); onClose(); };
  return (
    <div style={{ ...S.overlay, zIndex: 2100 }}>
      <div style={{ ...S.modal, maxWidth: 520, maxHeight: '80vh', alignSelf: 'center' }}>
        <div style={S.head}><b>💶 Prix unitaires de l&apos;OPEX</b><button style={{ ...S.btn, background: '#c62828', color: '#fff' }} onClick={onClose}>✕</button></div>
        <div style={S.body}>
          {Object.entries(PRICE_LABELS).map(([k, [lab, unit]]) => (
            <label key={k} style={{ ...S.lab, marginBottom: 8 }}>
              <span>{lab} [{unit}]</span>
              <input type="number" step="any" style={S.inp} value={p[k]} onChange={(e) => setP({ ...p, [k]: e.target.value === '' ? '' : Number(e.target.value) })} />
            </label>
          ))}
        </div>
        <div style={S.foot}>
          <button style={{ ...S.btn, background: '#eee' }} onClick={() => setP({ ...PRICE_DEFAULTS })}>Valeurs par défaut</button>
          <button style={{ ...S.btn, background: '#2e7d32', color: '#fff' }} onClick={save}>Enregistrer</button>
        </div>
      </div>
    </div>
  );
};

export default OpexPrices;
