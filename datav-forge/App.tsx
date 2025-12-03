import React, { useState, useEffect } from 'react';
import { AppHeader } from './components/AppHeader';
import { Sidebar } from './components/Sidebar';
import { PropertyPanel } from './components/PropertyPanel';
import { ComponentWrapper } from './components/ComponentWrapper';
import { ComponentData, ComponentType, DashboardTemplate, DataSource, DataSourceType } from './types';
import { COMPONENT_CONFIG, TEMPLATES } from './constants';
import { executeDataQuery } from './services/dataSourceService';
import { generateDashboardDesign } from './services/ollamaService';
import { X, Languages, Sparkles, Loader2, User, Users } from 'lucide-react';
import { Language, t } from './utils/i18n';
import AiTestPanel from './components/AiTestPanel';

export default function App() {
  // Use a function initializer for state to ensure deep copy from constant on first load
  const [components, setComponents] = useState<ComponentData[]>(() => {
    return JSON.parse(JSON.stringify(TEMPLATES[0].components)).map((c: ComponentData) => ({
      ...c,
      id: Math.random().toString(36).substr(2, 9) // Regenerate IDs on load to ensure uniqueness
    }));
  }); 
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isPreview, setIsPreview] = useState(false);
  const [scale, setScale] = useState(1);
  const [screenSize, setScreenSize] = useState({ w: 1920, h: 1080 });
  
  // Modals
  const [showSettings, setShowSettings] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [showTemplateGallery, setShowTemplateGallery] = useState(false);
  const [showAiTestPanel, setShowAiTestPanel] = useState(false);

  // AI State
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  
  // Language State with Persistence
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('dv_lang') as Language) || 'zh';
  });

  useEffect(() => {
    localStorage.setItem('dv_lang', lang);
  }, [lang]);

  // Default Mock Data Sources
  const [dataSources, setDataSources] = useState<DataSource[]>([
    { id: 'ds_1', name: 'Production DB', type: DataSourceType.MYSQL, config: { url: 'db-prod.internal:3306' } },
    { id: 'ds_2', name: 'Public API', type: DataSourceType.API, config: { url: 'https://api.publicapis.org' } },
    { id: 'ds_3', name: 'Sales Sheet', type: DataSourceType.EXCEL, config: { content: 'Date,Sales\n2023-01,100' } }
  ]);

  // Auto-fit screen logic for preview
  useEffect(() => {
    const handleResize = () => {
      if (isPreview) {
        const xScale = window.innerWidth / screenSize.w;
        const yScale = window.innerHeight / screenSize.h;
        setScale(Math.min(xScale, yScale));
      } else {
        setScale(1); 
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, [isPreview, screenSize]);

  // --- Auto-Refresh Logic for Data Sources ---
  useEffect(() => {
    const intervalIds: any[] = [];

    components.forEach(comp => {
      if (comp.dataConfig && comp.dataConfig.refreshInterval > 0) {
        const id = setInterval(async () => {
          const source = dataSources.find(s => s.id === comp.dataConfig?.sourceId);
          if (source && comp.dataConfig) {
            try {
               const newData = await executeDataQuery(source, comp.dataConfig.query || '');
               updateComponent(comp.id, { 
                 props: { ...comp.props, data: newData },
                 dataConfig: { ...comp.dataConfig, lastUpdated: Date.now() }
               });
            } catch (e) {
              console.error(`Auto-refresh failed for ${comp.id}`, e);
            }
          }
        }, comp.dataConfig.refreshInterval * 1000);
        intervalIds.push(id);
      }
    });

    return () => intervalIds.forEach(clearInterval);
  }, [components, dataSources]); 

  const addComponent = (type: ComponentType) => {
    const defaults = COMPONENT_CONFIG[type];
    const newComp: ComponentData = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      name: defaults.label,
      x: 100 + (components.length * 20),
      y: 100 + (components.length * 20),
      w: defaults.defaultW,
      h: defaults.defaultH,
      zIndex: components.length + 1,
      props: { ...defaults.defaultProps }
    };
    setComponents([...components, newComp]);
    setSelectedId(newComp.id);
  };

  const updateComponent = (id: string, updates: Partial<ComponentData>) => {
    setComponents(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteComponent = (id: string) => {
    setComponents(prev => prev.filter(c => c.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const loadTemplate = (tpl: DashboardTemplate) => {
    // Deep copy and regenerate IDs to force React to remount components
    const freshComponents = JSON.parse(JSON.stringify(tpl.components)).map((c: ComponentData) => ({
      ...c,
      id: Math.random().toString(36).substr(2, 9)
    }));
    setComponents(freshComponents);
    setSelectedId(null);
    setShowTemplateGallery(false);
  };

  const handleAiCreate = async () => {
    if (!aiPrompt) return;
    setIsAiGenerating(true);
    try {
      console.log("Sending prompt to AI:", aiPrompt);
      const generatedComponents = await generateDashboardDesign(aiPrompt);
      console.log("Received response from AI:", generatedComponents);
      
      // 更详细的验证
      if (generatedComponents && Array.isArray(generatedComponents)) {
        console.log("Generated components count:", generatedComponents.length);
        
        if (generatedComponents.length > 0) {
          // 验证每个组件是否有必要字段
          const validComponents = generatedComponents.filter((component: any) => {
            const isValid = component.type && 
                          typeof component.x === 'number' && 
                          typeof component.y === 'number' && 
                          typeof component.w === 'number' && 
                          typeof component.h === 'number';
            
            if (!isValid) {
              console.warn("Invalid component:", component);
            }
            
            return isValid;
          });
          
          console.log("Valid components count:", validComponents.length);
          
          if (validComponents.length > 0) {
            setComponents(validComponents);
            setSelectedId(null);
            setShowAiModal(false);
            setAiPrompt('');
            return;
          }
        }
      }
      
      alert("AI could not generate a valid layout. Please try again with a different prompt.");
    } catch (e) {
      console.error("Error generating dashboard:", e);
      alert("Error generating dashboard. Please check the console for more details.");
    } finally {
      setIsAiGenerating(false);
    }
  };

  const selectedComponent = components.find(c => c.id === selectedId) || null;

  return (
    <div className="min-h-screen flex flex-col bg-gray-900 text-white font-sans selection:bg-neon-blue/30">
      
      {!isPreview && (
        <AppHeader 
          onPreview={() => setIsPreview(true)} 
          onOpenTemplates={() => setShowTemplateGallery(true)} 
          onOpenSettings={() => setShowSettings(true)}
          onAiCreate={() => setShowAiModal(true)}
          lang={lang}
        />
      )}

      <div className={`flex flex-1 overflow-hidden relative ${isPreview ? 'bg-black' : ''}`}>
        
        {!isPreview && <Sidebar onAddComponent={addComponent} lang={lang} />}

        <div className="flex-1 overflow-auto relative bg-gray-900 flex items-center justify-center p-8">
           <div 
             className={`relative shadow-2xl transition-transform origin-top-left ${!isPreview ? 'grid-bg border border-gray-700' : ''}`}
             style={{ 
               width: screenSize.w, 
               height: screenSize.h, 
               backgroundColor: '#0f172a',
               transform: isPreview ? `scale(${scale}) translate(-50%, -50%)` : 'scale(1)',
               position: isPreview ? 'absolute' : 'relative',
               left: isPreview ? '50%' : 'auto',
               top: isPreview ? '50%' : 'auto',
             }}
             onClick={() => !isPreview && setSelectedId(null)}
           >
             {components.map(comp => (
               <ComponentWrapper
                 key={comp.id}
                 component={comp}
                 isSelected={selectedId === comp.id && !isPreview}
                 onSelect={!isPreview ? setSelectedId : () => {}}
                 onUpdate={updateComponent}
                 scale={isPreview ? scale : 1}
                 isPreview={isPreview}
               />
             ))}
           </div>
        </div>

        {!isPreview && (
          <PropertyPanel 
            component={selectedComponent} 
            onUpdate={updateComponent}
            onDelete={deleteComponent}
            dataSources={dataSources}
            onUpdateDataSources={setDataSources}
            lang={lang}
          />
        )}

        {isPreview && (
          <button 
            onClick={() => setIsPreview(false)}
            className="fixed top-4 right-4 z-50 p-2 bg-gray-800/80 hover:bg-red-500/80 rounded-full text-white backdrop-blur-md transition-colors"
          >
            <X size={24} />
          </button>
        )}

        {/* --- MODALS --- */}

        {/* Template Gallery Modal */}
        {showTemplateGallery && (
           <div className="fixed inset-0 z-[80] bg-black/90 backdrop-blur-sm flex items-center justify-center p-8">
             <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-5xl h-[80vh] flex flex-col overflow-hidden">
                <div className="flex justify-between items-center p-6 border-b border-gray-800">
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <span className="w-8 h-8 rounded bg-neon-blue flex items-center justify-center text-black text-sm">DV</span>
                    {t('gallery.title', lang)}
                  </h2>
                  <button onClick={() => setShowTemplateGallery(false)} className="text-gray-400 hover:text-white p-2 hover:bg-gray-800 rounded-full transition-colors">
                    <X size={24} />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {TEMPLATES.map(tpl => (
                      <div 
                        key={tpl.id} 
                        className="group bg-gray-950 border border-gray-800 rounded-xl overflow-hidden hover:border-neon-blue transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,243,255,0.1)] flex flex-col"
                      >
                        {/* Thumbnail */}
                        <div className="h-40 w-full relative overflow-hidden">
                           <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-110" style={{ backgroundColor: tpl.thumbnail }}></div>
                           {/* Simulated UI Content */}
                           <div className="absolute inset-4 border border-white/10 rounded opacity-50 flex flex-col gap-2 p-2">
                              <div className="h-4 w-1/3 bg-white/20 rounded"></div>
                              <div className="flex gap-2 h-full">
                                <div className="flex-1 bg-white/10 rounded"></div>
                                <div className="flex-1 bg-white/10 rounded"></div>
                              </div>
                           </div>
                           <div className="absolute inset-0 bg-gradient-to-t from-gray-950 to-transparent opacity-80"></div>
                        </div>

                        {/* Content */}
                        <div className="p-4 flex-1 flex flex-col">
                           <div className="flex justify-between items-start mb-2">
                             <h3 className="text-lg font-bold text-white group-hover:text-neon-blue transition-colors">{tpl.name}</h3>
                             <div className="flex items-center text-xs text-gray-500 bg-gray-900 px-2 py-1 rounded-full border border-gray-800">
                                <Users size={10} className="mr-1" />
                                {tpl.usageCount.toLocaleString()}
                             </div>
                           </div>
                           <p className="text-sm text-gray-400 mb-4 line-clamp-2 flex-1">{tpl.description}</p>
                           <button 
                             onClick={() => loadTemplate(tpl)}
                             className="w-full py-2 bg-gray-800 hover:bg-neon-blue hover:text-black border border-gray-700 hover:border-neon-blue rounded text-sm font-medium transition-all"
                           >
                             {t('gallery.use', lang)}
                           </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
             </div>
           </div>
        )}

        {/* Settings Modal */}
        {showSettings && (
          <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center">
            <div className="bg-gray-900 border border-gray-700 rounded-lg shadow-2xl w-96 p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Languages size={20} className="text-neon-blue" />
                  {t('settings.title', lang)}
                </h2>
                <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <div className="mb-6">
                <label className="block text-sm text-gray-400 mb-2">{t('settings.language', lang)}</label>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setLang('zh')}
                    className={`p-3 rounded border text-sm font-medium transition-all ${lang === 'zh' ? 'bg-neon-blue/20 border-neon-blue text-neon-blue' : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'}`}
                  >
                    中文 (Chinese)
                  </button>
                  <button 
                     onClick={() => setLang('en')}
                     className={`p-3 rounded border text-sm font-medium transition-all ${lang === 'en' ? 'bg-neon-blue/20 border-neon-blue text-neon-blue' : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'}`}
                  >
                    English
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button 
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 bg-neon-blue text-black font-bold rounded hover:bg-neon-blue/80 transition-colors"
                >
                  {t('settings.close', lang)}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Test Panel for debugging AI issues */}
        {showAiTestPanel && (
          <div className="fixed inset-0 z-[100] bg-gray-900">
            <div className="flex justify-between items-center p-2 bg-gray-700">
              <h2 className="text-lg font-bold">AI Test Panel</h2>
              <button 
                onClick={() => setShowAiTestPanel(false)}
                className="px-3 py-1 bg-red-500 rounded"
              >
                Close
              </button>
            </div>
            <AiTestPanel />
          </div>
        )}

        {/* AI Create Modal */}
        {showAiModal && (
           <div className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
             <div className="w-full max-w-2xl bg-gray-900 border border-neon-purple/50 rounded-xl shadow-[0_0_50px_rgba(188,19,254,0.1)] p-8 relative overflow-hidden">
               {/* Background decoration */}
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-blue via-neon-purple to-neon-blue"></div>
               <div className="absolute -top-20 -right-20 w-40 h-40 bg-neon-purple/20 blur-[50px] rounded-full"></div>

               <div className="flex justify-between items-center mb-6 relative z-10">
                 <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                   <Sparkles className="text-neon-purple animate-pulse" />
                   {t('ai.createTitle', lang)}
                 </h2>
                 <button onClick={() => setShowAiModal(false)} className="text-gray-400 hover:text-white transition-colors">
                   <X size={24} />
                 </button>
               </div>

               <div className="space-y-4 relative z-10">
                 <textarea
                   value={aiPrompt}
                   onChange={(e) => setAiPrompt(e.target.value)}
                   placeholder={t('ai.placeholder', lang)}
                   className="w-full h-40 bg-black/50 border border-gray-700 rounded-lg p-4 text-white text-lg focus:border-neon-purple focus:ring-1 focus:ring-neon-purple outline-none resize-none transition-all"
                 />
                 
                 <div className="flex justify-between items-center">
                   <button
                     onClick={() => setShowAiTestPanel(true)}
                     className="px-3 py-1 bg-purple-600 rounded text-sm"
                   >
                     Debug AI
                   </button>
                   
                   <button
                     onClick={handleAiCreate}
                     disabled={isAiGenerating || !aiPrompt.trim()}
                     className="px-8 py-3 bg-gradient-to-r from-neon-purple to-neon-blue hover:from-neon-purple/80 hover:to-neon-blue/80 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg shadow-lg flex items-center gap-2 transition-all transform hover:scale-105"
                   >
                     {isAiGenerating ? (
                       <>
                         <Loader2 className="animate-spin" />
                         {t('ai.generating', lang)}
                       </>
                     ) : (
                       <>
                         <Sparkles size={18} />
                         {t('ai.generate', lang)}
                       </>
                     )}
                   </button>
                 </div>
               </div>
             </div>
           </div>
        )}
      </div>
    </div>
  );
}