/* eslint-disable react/prop-types */
// Node du schéma : nom traduit, et nom de la ligne au-dessus du premier node de la ligne (comme My_Incineration_Tool).
import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { nodeName } from './nodeNames';

const CustomNode = ({ data }) => (
  <>
    {data.lineName && (
      <div style={{
        position: 'absolute', top: -20, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap',
        fontSize: 11, fontWeight: 600, color: '#1b5e20', background: 'rgba(255,255,255,0.92)',
        borderRadius: 3, padding: '1px 6px', border: '1px solid #c8e6c9', pointerEvents: 'none',
      }}>
        {data.lineName}
      </div>
    )}
    {data.label !== 'BOUE' && <Handle type="target" position={Position.Left} />}
    {nodeName(data.label, data.langue)}
    {data.label !== 'DESHYDRATATION' && <Handle type="source" position={Position.Right} />}
  </>
);

export default React.memo(CustomNode);
