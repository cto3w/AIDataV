import React from 'react';
import { Eye, LayoutTemplate, Settings, Wand2 } from 'lucide-react';
import { TEMPLATES } from '../constants';
import { DashboardTemplate } from '../types';
import { Language, t } from '../utils/i18n';

interface Props {
  onPreview: () => void;
  onOpenTemplates: () => void; // Changed from onLoadTemplate
  onOpenSettings: () => void;
  onAiCreate: () => void;
  lang: Language;
}

export const AppHeader: React.FC<Props> = ({ onPreview, onOpenTemplates, onOpenSettings, onAiCreate, lang }) => {
  return (
    <header className="h-14 bg-gray-950 border-b border-gray-800 flex items-center justify-between px-4 z-50 sticky top-0">
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 bg-gradient-to-br from-neon-blue to-neon-purple rounded flex items-center justify-center font-bold text-black">
          DV
        </div>
        <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
          {t('app.title', lang)}
        </h1>
      </div>

      <div className="flex items-center space-x-4">
        {/* Template Button - Triggers Modal now */}
         <button 
           onClick={onOpenTemplates}
           className="flex items-center space-x-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded text-sm transition-colors border border-gray-700 hover:border-gray-500"
         >
            <LayoutTemplate size={16} />
            <span>{t('header.templates', lang)}</span>
          </button>

        <button 
          onClick={onAiCreate}
          className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-neon-purple/20 to-neon-blue/20 border border-neon-purple/50 text-white hover:border-neon-blue hover:shadow-[0_0_10px_rgba(188,19,254,0.3)] rounded text-sm transition-all"
        >
          <Wand2 size={16} className="text-neon-purple" />
          <span>{t('header.aiCreate', lang)}</span>
        </button>

        <button 
          onClick={onOpenSettings}
          className="flex items-center space-x-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded text-sm transition-colors"
        >
          <Settings size={16} />
          <span>{t('header.settings', lang)}</span>
        </button>

        <button 
          onClick={onPreview}
          className="flex items-center space-x-2 px-3 py-1.5 bg-neon-blue/10 text-neon-blue border border-neon-blue/50 hover:bg-neon-blue/20 rounded text-sm transition-colors"
        >
          <Eye size={16} />
          <span>{t('header.preview', lang)}</span>
        </button>
      </div>
    </header>
  );
};