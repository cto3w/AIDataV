import React from 'react';
import { COMPONENT_CONFIG } from '../constants';
import { ComponentType } from '../types';
import { Language, t } from '../utils/i18n';

interface Props {
  onAddComponent: (type: ComponentType) => void;
  lang: Language;
}

export const Sidebar: React.FC<Props> = ({ onAddComponent, lang }) => {
  const groups = [
    { name: 'Charts', types: [ComponentType.BAR_CHART, ComponentType.LINE_CHART, ComponentType.AREA_CHART, ComponentType.PIE_CHART, ComponentType.DONUT_CHART, ComponentType.RADAR_CHART, ComponentType.RADIAL_BAR, ComponentType.SCATTER_CHART, ComponentType.FUNNEL_CHART] },
    { name: 'Metrics & Text', types: [ComponentType.STAT_CARD_SIMPLE, ComponentType.STAT_CARD_TREND, ComponentType.TEXT_TITLE, ComponentType.TEXT_PARAGRAPH, ComponentType.DIGITAL_CLOCK] },
    { name: 'UI & Deco', types: [ComponentType.DATA_TABLE, ComponentType.PROGRESS_BAR, ComponentType.MAP_PLACEHOLDER, ComponentType.IMAGE_PLACEHOLDER, ComponentType.IFRAME, ComponentType.BORDER_BOX_NEON, ComponentType.DECORATION_GLOW] },
    { name: 'AI Analytics', types: [ComponentType.AI_CHAT, ComponentType.AI_CONFIDENCE_METER, ComponentType.AI_NEURAL_NET, ComponentType.AI_SENTIMENT, ComponentType.AI_PREDICTION_STATS, ComponentType.AI_VOICE_WAVE, ComponentType.AI_TERMINAL, ComponentType.AI_OBJECT_DETECT, ComponentType.AI_WORD_CLOUD, ComponentType.AI_MODEL_ARCH] },
    { name: '3D Visuals', types: [ComponentType.D3_GLOBE_WIRE, ComponentType.D3_CITY_BLOCKS, ComponentType.D3_ISOMETRIC_BAR, ComponentType.D3_ROTATING_CUBE, ComponentType.D3_RADAR_SCAN, ComponentType.D3_PARTICLE_WAVE, ComponentType.D3_HEX_GRID, ComponentType.D3_DNA_HELIX, ComponentType.D3_HOLOGRAPHIC_HUD, ComponentType.D3_FLOATING_RING] }
  ];

  return (
    <div className="w-64 bg-gray-950 border-r border-gray-800 flex flex-col h-[calc(100vh-3.5rem)] overflow-y-auto custom-scrollbar">
      <div className="p-4">
        {groups.map(group => (
          <div key={group.name} className="mb-6">
            <h3 className="text-xs font-semibold text-gray-400 mb-3 px-2 border-l-2 border-neon-blue">
              {t(`group.${group.name}`, lang)}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {group.types.map(type => {
                const config = COMPONENT_CONFIG[type];
                const Icon = config.icon;
                return (
                  <button
                    key={type}
                    onClick={() => onAddComponent(type)}
                    className="flex flex-col items-center justify-center p-3 bg-gray-900 border border-gray-800 rounded hover:border-neon-blue/50 hover:bg-gray-800 transition-all group"
                  >
                    <Icon size={20} className="text-gray-400 group-hover:text-neon-blue mb-2" />
                    <span className="text-[10px] text-gray-400 text-center leading-tight">
                      {t(type, lang)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
