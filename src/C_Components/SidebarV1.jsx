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

  const sections = [
    {
      key: 'Sludge_line',
      title: t.anaerobicDigestion,
      nodeColor: '#2e7d32',
      nodeHoverColor: '#1b5e20',
      nodeTextColor: '#fff',
      items: [
        { id: 'BOUE', label: t.addBoue },
        { id: 'EPAISSISSEMENT', label: t.addEpaississement },
        { id: 'MELANGE', label: t.addMelange },
        { id: 'BIOTHELYS', label: t.addBiothelys },
        { id: 'EXELYS', label: t.addExelys },
        { id: 'DIGESTION_MESO', label: t.addDigestionMeso },
        { id: 'DIGESTION_THERMO', label: t.addDigestionThermo },
        { id: 'DESHYDRATATION', label: t.addDeshydratation },
      ],
    },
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