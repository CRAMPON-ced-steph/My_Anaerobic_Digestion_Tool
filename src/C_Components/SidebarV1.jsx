import React, { useState } from 'react';
import { getSidebarTranslations } from './SidebarV1_traduction';
import { getLanguageCode } from '../F_Gestion_Langues/Fonction_Traduction';

const Sidebar = ({ onAddNode, currentLanguage = 'fr' }) => {
  const [openSection, setOpenSection] = useState(null);

  const toggleSection = (section) => {
    setOpenSection(openSection === section ? null : section);
  };

  const languageCode = getLanguageCode(currentLanguage);
  const t = getSidebarTranslations(languageCode);

  const sidebarStyle = {
    container: {
      width: '180px',
      borderRight: '1px solid #ddd',
      padding: '10px',
      overflowY: 'auto',
      maxHeight: '100vh',
    },
    section: {
      marginBottom: '15px',
    },
    title: {
      cursor: 'pointer',
      margin: '10px 0 5px 0',
      fontSize: '14px',
      fontWeight: 'bold',
      userSelect: 'none',
      padding: '5px',
      borderRadius: '4px',
      transition: 'background-color 0.2s',
    },
    buttonContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      paddingLeft: '5px',
    },
    button: {
      padding: '6px 8px',
      fontSize: '12px',
      border: '1px solid #ccc',
      borderRadius: '4px',
      cursor: 'pointer',
      backgroundColor: '#f5f5f5',
      transition: 'all 0.2s',
    },
  };

  const SectionComponent = ({ sectionKey, title, items, nodeColor = '#f5f5f5', nodeHoverColor = '#e8e8e8', nodeTextColor = '#000' }) => (
    <div style={sidebarStyle.section}>
      <h3
        onClick={() => toggleSection(sectionKey)}
        style={{
          ...sidebarStyle.title,
          backgroundColor: openSection === sectionKey ? '#e8f4f8' : 'transparent',
        }}
      >
        {title}
      </h3>
      {openSection === sectionKey && (
        <div style={sidebarStyle.buttonContainer}>
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => onAddNode(item.id)}
              style={{ ...sidebarStyle.button, backgroundColor: nodeColor, color: nodeTextColor }}
              onMouseEnter={(e) => { e.target.style.backgroundColor = nodeHoverColor; }}
              onMouseLeave={(e) => { e.target.style.backgroundColor = nodeColor; }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const green = { nodeColor: '#2e7d32', nodeHoverColor: '#1b5e20', nodeTextColor: '#fff' };
  const sections = [
    { key: 'Input', title: t.sectionInput, nodeColor: '#6d4c41', nodeHoverColor: '#4e342e', nodeTextColor: '#fff',
      items: [{ id: 'BOUE', label: t.addBoue }] },
    { key: 'Thickening_dewatering', title: t.sectionSludgeTreatment, ...green,
      items: [
        { id: 'EPAISSISSEMENT', label: t.addEpaississement },
        { id: 'MELANGE', label: t.addMelange },
        { id: 'DESHYDRATATION', label: t.addDeshydratation },
      ] },
    { key: 'Anaerobic_digestion', title: t.anaerobicDigestion, nodeColor: '#1e88e5', nodeHoverColor: '#1565c0', nodeTextColor: '#fff',
      items: [
        { id: 'DIGESTION_MESO', label: t.addDigestionMeso },
        { id: 'DIGESTION_THERMO', label: t.addDigestionThermo },
      ] },
    { key: 'THP', title: t.sectionTHP, nodeColor: '#e53935', nodeHoverColor: '#b71c1c', nodeTextColor: '#fff',
      items: [
        { id: 'BIOTHELYS', label: t.addBiothelys },
        { id: 'EXELYS', label: t.addExelys },
      ] },
  ];

  return (
    <div style={sidebarStyle.container}>
      {sections.map((section) => (
        <SectionComponent
          key={section.key}
          sectionKey={section.key}
          title={section.title}
          items={section.items}
          nodeColor={section.nodeColor}
          nodeHoverColor={section.nodeHoverColor}
          nodeTextColor={section.nodeTextColor}
        />
      ))}
    </div>
  );
};

export default Sidebar;