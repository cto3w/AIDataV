import React, { useEffect, useState } from 'react';
import { ComponentType, ComponentData } from '../types';
import { ChartRenderer } from './ChartRenderers';
import { Bot, Brain, Send, Sparkles } from 'lucide-react';
import { generateChartData } from '../services/chartDataService';

interface Props {
  component: ComponentData;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onUpdate: (id: string, updates: Partial<ComponentData>) => void;
  scale: number;
  isPreview?: boolean;
}

export const ComponentWrapper = ({ component, isSelected, onSelect, onUpdate, scale, isPreview }: Props) => {
  const { type, x, y, w, h, props } = component;
  const [timeStr, setTimeStr] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (type === ComponentType.DIGITAL_CLOCK) {
      const timer = setInterval(() => {
        const now = new Date();
        setTimeStr(now.toLocaleTimeString('en-US', { hour12: false }));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [type]);

  const handleMouseDown = (e: any) => {
    if (isPreview) return;
    
    e.stopPropagation();
    onSelect(component.id);
    
    const startX = e.clientX;
    const startY = e.clientY;
    const initialX = x;
    const initialY = y;

    const handleMouseMove = (moveEvent: any) => {
      const dx = (moveEvent.clientX - startX) / scale;
      const dy = (moveEvent.clientY - startY) / scale;
      
      // Snap to grid (10px)
      const newX = Math.round((initialX + dx) / 10) * 10;
      const newY = Math.round((initialY + dy) / 10) * 10;
      
      onUpdate(component.id, { x: newX, y: newY });
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const renderContent = () => {
    switch (type) {
      // Charts
      case ComponentType.BAR_CHART:
      case ComponentType.LINE_CHART:
      case ComponentType.AREA_CHART:
      case ComponentType.PIE_CHART:
      case ComponentType.DONUT_CHART:
      case ComponentType.RADAR_CHART:
      case ComponentType.RADIAL_BAR:
      case ComponentType.SCATTER_CHART:
      case ComponentType.FUNNEL_CHART:
        return (
          <div className="w-full h-full flex flex-col p-4 bg-slate-800/50 backdrop-blur-sm rounded border border-slate-700/50">
            {props.title && <div className="mb-2 text-sm font-semibold text-slate-300 uppercase tracking-wider">{props.title}</div>}
            <div className="flex-1 min-h-0">
               <ChartRenderer type={type} data={props.data || []} {...props} />
            </div>
            {!isPreview && (
              <div className="mt-2 flex justify-end">
                <button 
                  onClick={handleAiDataGeneration}
                  className="p-1 bg-indigo-600 hover:bg-indigo-700 rounded text-white"
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Sparkles size={14} />
                  )}
                </button>
              </div>
            )}
          </div>
        );

      // Stat Cards
      case ComponentType.STAT_CARD_SIMPLE:
        return (
          <div 
            className="w-full h-full flex flex-col justify-center items-center rounded border shadow-lg"
            style={{ backgroundColor: props.bgColor || '#1e293b', borderColor: props.color || '#3b82f6' }}
          >
            <div className="text-slate-400 text-sm font-medium uppercase">{props.label}</div>
            <div className="text-3xl font-bold mt-1" style={{ color: props.color || '#fff' }}>{props.value}</div>
          </div>
        );
      
      case ComponentType.STAT_CARD_TREND:
        return (
          <div className="w-full h-full flex flex-col p-4 bg-slate-800 rounded border border-slate-700">
            <div className="text-slate-400 text-sm">{props.label}</div>
            <div className="text-3xl font-bold text-white mt-1">{props.value}</div>
             <div className={`text-sm mt-2 font-mono ${props.isUp === false ? 'text-red-400' : 'text-green-400'}`}>
               {props.trend} {props.isUp === false ? '▼' : '▲'}
             </div>
          </div>
        );

      // Text
      case ComponentType.TEXT_TITLE:
        return (
          <div 
            className="w-full h-full flex items-center justify-center font-bold tracking-widest uppercase"
            style={{ 
              fontSize: props.fontSize || 24, 
              color: props.color || '#fff', 
              textAlign: props.align || 'center',
              textShadow: `0 0 10px ${props.color || '#fff'}`
            }}
          >
            {props.text}
          </div>
        );

      case ComponentType.TEXT_PARAGRAPH:
        return (
           <div 
            className="w-full h-full p-2"
            style={{ 
              fontSize: props.fontSize || 14, 
              color: props.color || '#ccc', 
              textAlign: props.align || 'left' 
            }}
          >
            {props.text}
          </div>
        );

      case ComponentType.DIGITAL_CLOCK:
        return (
          <div 
            className="w-full h-full flex items-center justify-center font-mono font-bold bg-slate-900/50 rounded border border-slate-700"
            style={{ fontSize: props.fontSize || 24, color: props.color || '#00f3ff' }}
          >
            {timeStr || '00:00:00'}
          </div>
        );

      case ComponentType.PROGRESS_BAR:
         return (
          <div className="w-full h-full flex flex-col justify-center p-4 bg-slate-800/50 rounded">
             <div className="flex justify-between mb-2 text-sm text-slate-300">
                <span>{props.label}</span>
                <span>{props.value}%</span>
             </div>
             <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full transition-all duration-1000 ease-out" 
                  style={{ width: `${props.value}%`, backgroundColor: props.color || '#3b82f6' }} 
                />
             </div>
          </div>
         );

      case ComponentType.DATA_TABLE:
        return (
          <div className="w-full h-full overflow-hidden bg-slate-900 border border-slate-700 rounded text-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-800 text-slate-300">
                  {props.headers?.map((h: string, i: number) => <th key={i} className="p-2 border-b border-slate-700">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {props.rows?.map((row: any[], i: number) => (
                  <tr key={i} className="border-b border-slate-800 hover:bg-slate-800/50 text-slate-400">
                    {row.map((cell, j) => <td key={j} className="p-2">{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case ComponentType.IMAGE_PLACEHOLDER:
         return (
          <img 
            src={props.src} 
            alt="Placeholder" 
            className="w-full h-full object-cover rounded border border-slate-600"
            style={{ opacity: props.opacity }}
          />
         );

      case ComponentType.IFRAME:
         return (
            <div className="w-full h-full relative bg-slate-950 border border-slate-700">
               {!isPreview && <div className="absolute inset-0 z-10 bg-transparent" />}
               <iframe 
                  src={props.url} 
                  className="w-full h-full"
                  style={{ border: 'none' }}
                  scrolling={props.scrolling || 'auto'}
                  title="Embed"
               />
            </div>
         );

      case ComponentType.BORDER_BOX_NEON:
        return (
          <div 
            className="w-full h-full relative border-2"
            style={{ 
              borderColor: props.color || '#00f3ff', 
              boxShadow: `inset 0 0 20px ${props.color}40, 0 0 10px ${props.color}60`
            }}
          >
            <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4" style={{ borderColor: props.color }} />
            <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4" style={{ borderColor: props.color }} />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4" style={{ borderColor: props.color }} />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4" style={{ borderColor: props.color }} />
          </div>
        );

      case ComponentType.DECORATION_GLOW:
        return (
           <div 
            className="w-full h-full rounded-full"
            style={{ 
              background: `radial-gradient(circle, ${props.color || '#fff'} 0%, transparent 70%)`,
              opacity: props.opacity || 0.5,
              filter: `blur(${props.blur || 20}px)`
            }}
           />
        );

      case ComponentType.MAP_PLACEHOLDER:
        return (
           <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 border border-slate-700 rounded relative overflow-hidden group">
              <div className="absolute inset-0 opacity-20 bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/ec/World_map_blank_without_borders.svg')] bg-cover bg-center" style={{ filter: `drop-shadow(0 0 5px ${props.color})` }}></div>
              <div className="z-10 text-center">
                 <div className="text-2xl font-bold tracking-widest uppercase mb-2" style={{ color: props.color }}>{props.region}</div>
                 <div className="flex gap-2 justify-center">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"/>
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping delay-75"/>
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-ping delay-150"/>
                 </div>
              </div>
           </div>
        );

      // --- AI COMPONENTS ---

      case ComponentType.AI_CHAT:
        return (
          <div className="w-full h-full flex flex-col bg-slate-900 border border-slate-700 rounded overflow-hidden">
            <div className="p-3 bg-slate-800 border-b border-slate-700 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-200">{props.title}</span>
              <Bot size={16} className="text-neon-blue" />
            </div>
            <div className="flex-1 p-3 space-y-3 overflow-y-auto">
              {props.messages?.map((m: any, i: number) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-2 rounded text-xs ${m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-2 bg-slate-800 border-t border-slate-700 flex gap-2">
              <input disabled className="flex-1 bg-slate-900 border border-slate-600 rounded px-2 text-xs" placeholder="Type..." />
              <button disabled className="p-1.5 bg-neon-blue text-black rounded"><Send size={14}/></button>
            </div>
          </div>
        );

      case ComponentType.AI_CONFIDENCE_METER:
        return (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900/80 border border-slate-800 rounded p-4 relative overflow-hidden">
            <div className="absolute inset-0 opacity-10" style={{ background: `conic-gradient(from 0deg, transparent 0%, ${props.color} 50%, transparent 100%)`, animation: 'spin 4s linear infinite' }} />
            <div className="relative z-10 flex flex-col items-center">
              <div className="text-4xl font-bold" style={{ color: props.color }}>{props.value}%</div>
              <div className="text-xs text-slate-400 uppercase tracking-widest mt-1">{props.label}</div>
            </div>
             <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
          </div>
        );

      case ComponentType.AI_TERMINAL:
        return (
          <div className="w-full h-full bg-black border border-slate-700 rounded p-4 font-mono text-xs flex flex-col">
            <div className="text-green-500 mb-2 border-b border-slate-800 pb-1">AI_SYSTEM_LOG :: ROOT</div>
            <div className="flex-1 overflow-hidden space-y-1">
              {props.lines?.map((line: string, i: number) => (
                <div key={i} className="text-slate-300 opacity-80 animate-pulse">{line}</div>
              ))}
            </div>
          </div>
        );

      case ComponentType.AI_VOICE_WAVE:
        return (
          <div className="w-full h-full bg-slate-900 border border-slate-700 rounded flex items-center justify-center gap-1 p-4">
            {[...Array(10)].map((_, i) => (
              <div 
                key={i} 
                className="w-1.5 bg-current rounded-full"
                style={{ 
                  color: props.color, 
                  height: '20%', 
                  animation: props.active ? `wave 1s ease-in-out infinite ${i * 0.1}s` : 'none' 
                }}
              />
            ))}
            <style>{`@keyframes wave { 0%, 100% { height: 20%; } 50% { height: 80%; } }`}</style>
          </div>
        );

      case ComponentType.AI_OBJECT_DETECT:
        return (
           <div className="w-full h-full relative overflow-hidden bg-black border border-slate-600 rounded">
             <img src={props.src} className="w-full h-full object-cover opacity-60" alt="Detect" />
             <div className="absolute top-1/4 left-1/4 w-1/3 h-1/3 border-2 border-red-500 rounded">
               <div className="absolute -top-6 left-0 bg-red-500 text-white text-[10px] px-1 py-0.5">{props.objects?.[0] || 'Object'}</div>
             </div>
             <div className="absolute bottom-1/4 right-1/4 w-1/4 h-1/4 border-2 border-blue-500 rounded">
               <div className="absolute -bottom-6 right-0 bg-blue-500 text-white text-[10px] px-1 py-0.5">{props.objects?.[1] || 'Object'}</div>
             </div>
             <div className="absolute inset-0 pointer-events-none grid grid-cols-4 grid-rows-4">
               {[...Array(16)].map((_, i) => <div key={i} className="border border-white/5" />)}
             </div>
           </div>
        );
      
      case ComponentType.AI_NEURAL_NET:
        return (
           <div className="w-full h-full bg-slate-900 border border-slate-800 rounded relative overflow-hidden flex items-center justify-center">
              <svg width="100%" height="100%" className="absolute inset-0">
                <line x1="20%" y1="50%" x2="50%" y2="20%" stroke={props.color} strokeWidth="1" opacity="0.5" />
                <line x1="20%" y1="50%" x2="50%" y2="80%" stroke={props.color} strokeWidth="1" opacity="0.5" />
                <line x1="50%" y1="20%" x2="80%" y2="50%" stroke={props.color} strokeWidth="1" opacity="0.5" />
                <line x1="50%" y1="80%" x2="80%" y2="50%" stroke={props.color} strokeWidth="1" opacity="0.5" />
                <circle cx="20%" cy="50%" r="4" fill={props.color} />
                <circle cx="50%" cy="20%" r="4" fill={props.color} />
                <circle cx="50%" cy="80%" r="4" fill={props.color} />
                <circle cx="80%" cy="50%" r="4" fill={props.color} />
              </svg>
              <div className="z-10 text-xs font-mono text-white bg-black/50 px-2 rounded backdrop-blur-sm">NEURAL LINK ACTIVE</div>
           </div>
        );

      case ComponentType.AI_SENTIMENT:
        return (
          <div className="w-full h-full p-4 bg-slate-900 border border-slate-700 rounded flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-xs">SENTIMENT</span>
              <Brain size={16} className="text-slate-500" />
            </div>
            <div className="flex items-end gap-1 h-12">
               <div className="flex-1 bg-green-500/20 h-full relative rounded-sm overflow-hidden">
                 <div className="absolute bottom-0 w-full bg-green-500 transition-all" style={{ height: props.positive }} />
               </div>
               <div className="flex-1 bg-red-500/20 h-full relative rounded-sm overflow-hidden">
                  <div className="absolute bottom-0 w-full bg-red-500 transition-all" style={{ height: props.negative }} />
               </div>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
               <span>POS {props.positive}</span>
               <span>NEG {props.negative}</span>
            </div>
          </div>
        );

      case ComponentType.AI_WORD_CLOUD:
        return (
          <div className="w-full h-full p-4 bg-slate-900/50 border border-slate-700 rounded flex flex-wrap content-center justify-center gap-2 overflow-hidden">
             {props.words?.map((w: string, i: number) => (
                <span key={i} className="text-slate-300" style={{ fontSize: 10 + (i % 3) * 6, opacity: 0.5 + (i % 5) * 0.1, color: i % 2 === 0 ? props.color : undefined }}>{w}</span>
             ))}
          </div>
        );

      case ComponentType.AI_PREDICTION_STATS:
        return (
           <div className="w-full h-full bg-slate-800 border-l-4 border-neon-purple p-4 flex flex-col justify-center rounded-r shadow-lg">
              <div className="text-xs text-neon-purple uppercase font-bold mb-1 flex items-center gap-2">
                 <Brain size={12} /> AI Forecast
              </div>
              <div className="text-2xl font-bold text-white">{props.value}</div>
              <div className="text-[10px] text-slate-400 mt-1">Confidence: <span className="text-green-400">{props.confidence}</span></div>
           </div>
        );
      
      case ComponentType.AI_MODEL_ARCH:
         return (
            <div className="w-full h-full bg-black border border-slate-800 rounded p-2 flex items-center justify-center gap-1">
               {props.layers?.map((l: string, i: number) => [
                  <div key={`${i}-layer`} className="h-16 w-12 bg-slate-900 border border-slate-600 rounded flex items-center justify-center text-[8px] text-center text-slate-400 p-1 writing-mode-vertical">
                     {l}
                  </div>,
                  ...(i < props.layers.length - 1 ? [<div key={`${i}-connector`} className="w-4 h-0.5 bg-slate-700" />] : [])
               ])}
            </div>
         );

      // --- 3D / SVG VISUALS ---

      case ComponentType.D3_GLOBE_WIRE:
         return (
            <div className="w-full h-full flex items-center justify-center perspective-1000 bg-slate-950 rounded border border-slate-800">
               <div className="relative w-3/4 h-3/4 rounded-full border border-slate-700 animate-[spin_10s_linear_infinite]" style={{ boxShadow: `0 0 20px ${props.color}20` }}>
                  <div className="absolute inset-0 rounded-full border border-slate-600 opacity-30" style={{ transform: 'rotateX(60deg)' }}></div>
                  <div className="absolute inset-0 rounded-full border border-slate-600 opacity-30" style={{ transform: 'rotateY(60deg)' }}></div>
                  <div className="absolute inset-0 rounded-full border-2 border-dotted" style={{ borderColor: props.color }}></div>
               </div>
            </div>
         );

      case ComponentType.D3_ISOMETRIC_BAR:
         return (
            <div className="w-full h-full bg-slate-900 flex items-end justify-center gap-2 p-4 pb-8 perspective-500">
               {props.data?.map((h: number, i: number) => (
                  <div 
                     key={i} 
                     className="w-8 bg-current transition-all hover:-translate-y-2 duration-300 relative group"
                     style={{ height: `${h}%`, color: props.color, transform: 'rotateX(45deg) rotateZ(-10deg)', transformStyle: 'preserve-3d', boxShadow: '-4px 4px 0px rgba(0,0,0,0.5)' }}
                  >
                     <div className="absolute top-0 left-0 w-full h-full bg-white/10 group-hover:bg-white/20" />
                     <div className="absolute -top-2 left-2 w-full h-2 bg-white/30 skew-x-[45deg] origin-bottom-left" />
                     <div className="absolute top-0 -right-2 w-2 h-full bg-black/30 skew-y-[45deg] origin-top-left" />
                  </div>
               ))}
            </div>
         );

      case ComponentType.D3_ROTATING_CUBE:
         return (
            <div className="w-full h-full flex items-center justify-center bg-slate-950 perspective-1000 overflow-hidden">
               <div className="relative w-16 h-16 transform-style-3d animate-[spin3d_5s_linear_infinite]">
                  <div className="absolute inset-0 border-2 bg-white/5 opacity-80" style={{ borderColor: props.color, transform: 'translateZ(32px)' }}></div>
                  <div className="absolute inset-0 border-2 bg-white/5 opacity-80" style={{ borderColor: props.color, transform: 'rotateY(90deg) translateZ(32px)' }}></div>
                  <div className="absolute inset-0 border-2 bg-white/5 opacity-80" style={{ borderColor: props.color, transform: 'rotateY(180deg) translateZ(32px)' }}></div>
                  <div className="absolute inset-0 border-2 bg-white/5 opacity-80" style={{ borderColor: props.color, transform: 'rotateY(-90deg) translateZ(32px)' }}></div>
                  <div className="absolute inset-0 border-2 bg-white/5 opacity-80" style={{ borderColor: props.color, transform: 'rotateX(90deg) translateZ(32px)' }}></div>
                  <div className="absolute inset-0 border-2 bg-white/5 opacity-80" style={{ borderColor: props.color, transform: 'rotateX(-90deg) translateZ(32px)' }}></div>
               </div>
               <style>{`
                  .transform-style-3d { transform-style: preserve-3d; }
                  @keyframes spin3d { 0% { transform: rotateX(0) rotateY(0); } 100% { transform: rotateX(360deg) rotateY(360deg); } }
               `}</style>
            </div>
         );
      
      case ComponentType.D3_RADAR_SCAN:
         return (
            <div className="w-full h-full bg-slate-900 rounded-full border-4 border-slate-800 relative overflow-hidden flex items-center justify-center">
               <div className="absolute inset-0 rounded-full border border-slate-700 opacity-50 m-4"></div>
               <div className="absolute inset-0 rounded-full border border-slate-700 opacity-50 m-12"></div>
               <div className="absolute w-full h-full bg-gradient-to-r from-transparent via-transparent to-current opacity-20 animate-spin" style={{ color: props.color, clipPath: 'polygon(50% 50%, 100% 0, 100% 50%)' }}></div>
               <div className="w-2 h-2 bg-red-500 rounded-full absolute top-1/3 left-1/3 animate-ping"></div>
            </div>
         );

      case ComponentType.D3_CITY_BLOCKS:
         return (
            <div className="w-full h-full bg-slate-900 flex items-center justify-center overflow-hidden">
               <div className="relative w-full h-full" style={{ transform: 'rotateX(60deg) rotateZ(45deg) scale(0.6)' }}>
                  {[...Array(9)].map((_, i) => (
                     <div 
                        key={i} 
                        className="absolute w-16 bg-slate-700 shadow-xl transition-all duration-1000"
                        style={{ 
                           height: 40 + Math.random() * 60, 
                           left: (i % 3) * 80, 
                           top: Math.floor(i / 3) * 80,
                           backgroundColor: i === 4 ? props.color : undefined,
                           opacity: 0.8,
                           boxShadow: '-10px 10px 20px rgba(0,0,0,0.5)'
                        }}
                     />
                  ))}
               </div>
            </div>
         );

      case ComponentType.D3_PARTICLE_WAVE:
         return (
            <div className="w-full h-full bg-slate-950 overflow-hidden relative">
               {[...Array(props.density || 20)].map((_, i) => (
                  <div 
                     key={i} 
                     className="absolute w-1 h-1 rounded-full bg-white animate-pulse"
                     style={{ 
                        left: `${Math.random() * 100}%`, 
                        top: `${Math.random() * 100}%`, 
                        animationDuration: `${1 + Math.random() * 2}s`,
                        boxShadow: `0 0 4px ${props.color}`
                     }} 
                  />
               ))}
               <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent"></div>
            </div>
         );

      case ComponentType.D3_HEX_GRID:
         return (
            <div className="w-full h-full bg-slate-900 overflow-hidden perspective-500 relative">
               <div className="absolute inset-[-50%] w-[200%] h-[200%] grid grid-cols-12 gap-1 rotate-x-60" style={{ transform: 'rotateX(60deg)' }}>
                  {[...Array(48)].map((_, i) => (
                     <div key={i} className="bg-slate-800/30 border border-slate-700/50 clip-path-hex hover:bg-current transition-colors duration-500" style={{ color: props.color }}></div>
                  ))}
               </div>
               <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
            </div>
         );

      case ComponentType.D3_DNA_HELIX:
         return (
            <div className="w-full h-full bg-slate-900 flex items-center justify-center overflow-hidden">
               <div className="relative w-8 h-full flex flex-col justify-between py-4">
                  {[...Array(10)].map((_, i) => (
                     <div key={i} className="relative w-full h-0.5 bg-slate-700 animate-[spin_3s_linear_infinite]" style={{ animationDelay: `${i * 0.2}s` }}>
                        <div className="absolute left-0 w-2 h-2 rounded-full -top-1" style={{ backgroundColor: props.color }}></div>
                        <div className="absolute right-0 w-2 h-2 rounded-full -top-1 bg-white"></div>
                     </div>
                  ))}
               </div>
            </div>
         );

      case ComponentType.D3_HOLOGRAPHIC_HUD:
         return (
            <div className="w-full h-full relative bg-transparent border border-white/10 rounded flex items-center justify-center overflow-hidden">
               <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,255,255,0.05)_50%)] bg-[length:100%_4px]"></div>
               <div className="w-3/4 h-3/4 border-2 border-dashed rounded-full animate-[spin_20s_linear_infinite]" style={{ borderColor: props.color }}></div>
               <div className="absolute w-1/2 h-1/2 border border-white/30 rounded-full flex items-center justify-center">
                  <div className="text-[10px] text-white font-mono animate-pulse">TARGET_LOCKED</div>
               </div>
               <div className="absolute bottom-2 w-full text-center text-[8px] text-white/50">SYS.DIAGNOSTIC.V1</div>
            </div>
         );
      
      case ComponentType.D3_FLOATING_RING:
         return (
            <div className="w-full h-full flex items-center justify-center bg-slate-950 perspective-1000">
               <div className="relative w-32 h-32 transform-style-3d animate-[spin3d_8s_linear_infinite]">
                  <div className="absolute inset-0 border-4 rounded-full" style={{ borderColor: props.color, transform: 'rotateX(70deg)' }}></div>
                  <div className="absolute inset-2 border-2 rounded-full opacity-50" style={{ borderColor: props.color, transform: 'rotateY(70deg)' }}></div>
                  <div className="absolute inset-8 border rounded-full bg-white/10" style={{ borderColor: props.color }}></div>
               </div>
            </div>
         );

      default:
        return <div className="w-full h-full bg-red-900/20 border border-red-500 flex items-center justify-center">Unknown</div>;
    }
  };

  const handleAiDataGeneration = async () => {
    // Only works for chart components
    if (!Object.values(ComponentType).some(chartType => chartType === type)) return;
    
    setIsGenerating(true);
    try {
      const newData = await generateChartData(type, `Generate realistic data for a ${type} showing business metrics`);
      console.log("Generated chart data:", newData);
      if (newData && newData.length > 0) {
        onUpdate(component.id, {
          props: { ...props, data: newData }
        });
      } else {
        console.warn("No data generated for chart");
      }
    } catch (error) {
      console.error("Failed to generate data:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      onMouseDown={handleMouseDown}
      onClick={(e) => e.stopPropagation()}
      className={`absolute select-none group ${isSelected ? 'z-50' : ''}`}
      style={{
        transform: `translate(${x}px, ${y}px)`,
        width: w,
        height: h,
        zIndex: component.zIndex || 10,
        cursor: isSelected ? 'move' : 'pointer'
      }}
    >
      {/* Selection Border */}
      {isSelected && (
        <div className="absolute -inset-1 border-2 border-neon-blue pointer-events-none z-50">
          {/* Resize Handles (Visual Only for this demo, keeping it simple) */}
          <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-neon-blue" />
        </div>
      )}
      
      {/* Content */}
      <div className="w-full h-full overflow-hidden relative">
        {renderContent()}
      </div>
    </div>
  );
};