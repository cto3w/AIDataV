import { ComponentType, ComponentData, DashboardTemplate } from './types';
import { 
  BarChart, LineChart, PieChart, Activity, Type, 
  Image, Box, Table, Clock, Map, Zap, Layers, Globe,
  Bot, Brain, Cpu, MessageSquare, Mic, Terminal, Scan, Cloud, Network,
  Cuboid, Hexagon, CircleDashed, Radar, Dna, Disc
} from 'lucide-react';
import React from 'react';

// --- Default Data Generators ---
const genChartData = () => [
  { name: 'Jan', value: 400, sales: 240 },
  { name: 'Feb', value: 300, sales: 139 },
  { name: 'Mar', value: 200, sales: 980 },
  { name: 'Apr', value: 278, sales: 390 },
  { name: 'May', value: 189, sales: 480 },
];

export const COMPONENT_CONFIG: Record<ComponentType, { 
  icon: React.ElementType, 
  label: string, 
  defaultW: number, 
  defaultH: number, 
  defaultProps: any 
}> = {
  // Existing
  [ComponentType.BAR_CHART]: { icon: BarChart, label: 'Bar Chart', defaultW: 400, defaultH: 300, defaultProps: { data: genChartData(), color: '#3b82f6', title: 'Monthly Revenue' } },
  [ComponentType.LINE_CHART]: { icon: LineChart, label: 'Line Chart', defaultW: 400, defaultH: 300, defaultProps: { data: genChartData(), color: '#10b981', title: 'Traffic Trend' } },
  [ComponentType.AREA_CHART]: { icon: Layers, label: 'Area Chart', defaultW: 400, defaultH: 300, defaultProps: { data: genChartData(), color: '#8b5cf6', title: 'Growth Area' } },
  [ComponentType.PIE_CHART]: { icon: PieChart, label: 'Pie Chart', defaultW: 300, defaultH: 300, defaultProps: { data: genChartData().slice(0, 4), colors: ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'], title: 'Distribution' } },
  [ComponentType.DONUT_CHART]: { icon: PieChart, label: 'Donut Chart', defaultW: 300, defaultH: 300, defaultProps: { data: genChartData().slice(0, 4), colors: ['#ef4444', '#f97316', '#eab308', '#22c55e'], innerRadius: 60, title: 'Segments' } },
  [ComponentType.RADAR_CHART]: { icon: Activity, label: 'Radar Chart', defaultW: 350, defaultH: 350, defaultProps: { data: genChartData(), color: '#ec4899', title: 'Metrics Radar' } },
  [ComponentType.RADIAL_BAR]: { icon: Activity, label: 'Radial Bar', defaultW: 300, defaultH: 300, defaultProps: { data: [{name: 'L1', value: 30}, {name: 'L2', value: 50}, {name: 'L3', value: 80}], colors: ['#8884d8', '#83a6ed', '#8dd1e1'], title: 'Goals' } },
  [ComponentType.SCATTER_CHART]: { icon: Activity, label: 'Scatter Plot', defaultW: 400, defaultH: 300, defaultProps: { data: Array.from({length: 20}, () => ({x: Math.random() * 100, y: Math.random() * 100, z: Math.random() * 500})), color: '#f43f5e', title: 'Distribution' } },
  [ComponentType.FUNNEL_CHART]: { icon: Layers, label: 'Funnel', defaultW: 400, defaultH: 300, defaultProps: { data: [{name: 'Step 1', value: 100}, {name: 'Step 2', value: 80}, {name: 'Step 3', value: 50}, {name: 'Step 4', value: 20}], color: '#0ea5e9', title: 'Conversion' } },
  [ComponentType.STAT_CARD_SIMPLE]: { icon: Type, label: 'Metric Card', defaultW: 200, defaultH: 120, defaultProps: { label: 'Total Sales', value: '$124,500', color: '#ffffff', bgColor: '#1e293b' } },
  [ComponentType.STAT_CARD_TREND]: { icon: Activity, label: 'Trend Card', defaultW: 200, defaultH: 120, defaultProps: { label: 'Active Users', value: '1,234', trend: '+12%', isUp: true, color: '#10b981' } },
  [ComponentType.TEXT_TITLE]: { icon: Type, label: 'Big Title', defaultW: 400, defaultH: 80, defaultProps: { text: 'DASHBOARD TITLE', fontSize: 32, color: '#00f3ff', align: 'center' } },
  [ComponentType.TEXT_PARAGRAPH]: { icon: Type, label: 'Paragraph', defaultW: 300, defaultH: 100, defaultProps: { text: 'Add your descriptive text here used for annotations.', fontSize: 14, color: '#94a3b8', align: 'left' } },
  [ComponentType.DIGITAL_CLOCK]: { icon: Clock, label: 'Digital Clock', defaultW: 250, defaultH: 80, defaultProps: { format: 'HH:mm:ss', color: '#fbbf24', fontSize: 24 } },
  [ComponentType.PROGRESS_BAR]: { icon: Activity, label: 'Progress Bar', defaultW: 300, defaultH: 60, defaultProps: { label: 'Server Load', value: 75, color: '#f43f5e' } },
  [ComponentType.DATA_TABLE]: { icon: Table, label: 'Data Table', defaultW: 500, defaultH: 300, defaultProps: { headers: ['ID', 'User', 'Status', 'Value'], rows: [[1, 'Alice', 'Active', 100], [2, 'Bob', 'Offline', 50], [3, 'Charlie', 'Active', 80]] } },
  [ComponentType.IMAGE_PLACEHOLDER]: { icon: Image, label: 'Image', defaultW: 300, defaultH: 200, defaultProps: { src: 'https://picsum.photos/300/200', opacity: 1 } },
  [ComponentType.IFRAME]: { icon: Globe, label: 'Iframe Embed', defaultW: 500, defaultH: 400, defaultProps: { url: 'https://en.wikipedia.org/wiki/Data_visualization', scrolling: 'yes' } },
  [ComponentType.BORDER_BOX_NEON]: { icon: Box, label: 'Neon Border', defaultW: 300, defaultH: 200, defaultProps: { color: '#00f3ff' } },
  [ComponentType.DECORATION_GLOW]: { icon: Zap, label: 'Glow Effect', defaultW: 200, defaultH: 200, defaultProps: { color: '#bc13fe', blur: 40 } },
  [ComponentType.MAP_PLACEHOLDER]: { icon: Map, label: 'Map Region', defaultW: 500, defaultH: 400, defaultProps: { region: 'World', color: '#3b82f6' } },

  // AI Components
  [ComponentType.AI_CHAT]: { icon: MessageSquare, label: 'AI Chat', defaultW: 350, defaultH: 450, defaultProps: { title: 'AI Assistant', messages: [{role: 'ai', text: 'System Online. Analysis complete.'}] } },
  [ComponentType.AI_CONFIDENCE_METER]: { icon: CircleDashed, label: 'Confidence', defaultW: 200, defaultH: 200, defaultProps: { value: 92, label: 'Accuracy', color: '#0aff60' } },
  [ComponentType.AI_NEURAL_NET]: { icon: Network, label: 'Neural Net', defaultW: 300, defaultH: 200, defaultProps: { color: '#bc13fe', nodes: 8 } },
  [ComponentType.AI_SENTIMENT]: { icon: Brain, label: 'Sentiment', defaultW: 300, defaultH: 150, defaultProps: { score: 0.8, positive: '85%', negative: '15%' } },
  [ComponentType.AI_PREDICTION_STATS]: { icon: Activity, label: 'Prediction', defaultW: 250, defaultH: 140, defaultProps: { label: 'Next Month', value: '$45K', confidence: 'High' } },
  [ComponentType.AI_VOICE_WAVE]: { icon: Mic, label: 'Voice Wave', defaultW: 300, defaultH: 100, defaultProps: { color: '#00f3ff', active: true } },
  [ComponentType.AI_TERMINAL]: { icon: Terminal, label: 'AI Terminal', defaultW: 400, defaultH: 250, defaultProps: { lines: ['> init_model_v2', '> loading weights...', '> optimization: done'] } },
  [ComponentType.AI_OBJECT_DETECT]: { icon: Scan, label: 'Obj Detect', defaultW: 300, defaultH: 200, defaultProps: { src: 'https://picsum.photos/300/200', objects: ['Person: 99%', 'Car: 85%'] } },
  [ComponentType.AI_WORD_CLOUD]: { icon: Cloud, label: 'Word Cloud', defaultW: 300, defaultH: 200, defaultProps: { words: ['AI', 'Data', 'Future', 'Neural', 'Cyber', 'Tech', 'Cloud'] } },
  [ComponentType.AI_MODEL_ARCH]: { icon: Cpu, label: 'Model Arch', defaultW: 400, defaultH: 300, defaultProps: { layers: ['Input', 'Hidden 1', 'Hidden 2', 'Output'] } },

  // 3D Visuals
  [ComponentType.D3_GLOBE_WIRE]: { icon: Globe, label: '3D Globe', defaultW: 300, defaultH: 300, defaultProps: { color: '#00f3ff' } },
  [ComponentType.D3_CITY_BLOCKS]: { icon: Cuboid, label: 'Iso City', defaultW: 400, defaultH: 300, defaultProps: { color: '#3b82f6' } },
  [ComponentType.D3_ISOMETRIC_BAR]: { icon: BarChart, label: 'Iso Bar', defaultW: 300, defaultH: 300, defaultProps: { data: [50, 80, 40, 90], color: '#f97316' } },
  [ComponentType.D3_ROTATING_CUBE]: { icon: Box, label: 'Hyper Cube', defaultW: 200, defaultH: 200, defaultProps: { color: '#bc13fe' } },
  [ComponentType.D3_RADAR_SCAN]: { icon: Radar, label: 'Radar Scan', defaultW: 300, defaultH: 300, defaultProps: { color: '#0aff60' } },
  [ComponentType.D3_PARTICLE_WAVE]: { icon: Activity, label: 'Particles', defaultW: 400, defaultH: 200, defaultProps: { color: '#ffffff', density: 50 } },
  [ComponentType.D3_HEX_GRID]: { icon: Hexagon, label: 'Hex Floor', defaultW: 400, defaultH: 200, defaultProps: { color: '#3b82f6' } },
  [ComponentType.D3_DNA_HELIX]: { icon: Dna, label: 'DNA Helix', defaultW: 100, defaultH: 300, defaultProps: { color: '#f43f5e' } },
  [ComponentType.D3_HOLOGRAPHIC_HUD]: { icon: Scan, label: 'Holo HUD', defaultW: 400, defaultH: 300, defaultProps: { color: '#00f3ff' } },
  [ComponentType.D3_FLOATING_RING]: { icon: Disc, label: 'Gyro Ring', defaultW: 250, defaultH: 250, defaultProps: { color: '#eab308' } },
};

// --- Templates ---

const createComponent = (type: ComponentType, x: number, y: number, w?: number, h?: number, propsOverride?: any): ComponentData => {
  const defaults = COMPONENT_CONFIG[type];
  return {
    id: Math.random().toString(36).substr(2, 9),
    type,
    name: defaults.label,
    x, y,
    w: w || defaults.defaultW,
    h: h || defaults.defaultH,
    zIndex: 1,
    props: { ...defaults.defaultProps, ...propsOverride }
  };
};

export const TEMPLATES: DashboardTemplate[] = [
  {
    id: 'edu_1',
    name: '智慧校园大脑 (Smart Campus)',
    thumbnail: '#1e3a8a',
    description: '综合监控校园安全、能源消耗与教学活动状态。',
    usageCount: 2340,
    components: [
      createComponent(ComponentType.TEXT_TITLE, 0, 0, 1920, 80, { text: '智慧校园综合指挥中心', fontSize: 36, color: '#00f3ff', align: 'center' }),
      createComponent(ComponentType.DIGITAL_CLOCK, 1500, 20),
      
      // Center
      createComponent(ComponentType.D3_CITY_BLOCKS, 660, 200, 600, 500, { color: '#3b82f6' }),
      createComponent(ComponentType.DECORATION_GLOW, 560, 200, 800, 500, { color: '#3b82f6', blur: 80, opacity: 0.3 }),
      createComponent(ComponentType.D3_HOLOGRAPHIC_HUD, 760, 250, 400, 400, { color: '#00f3ff' }),
      
      // Left Panel
      createComponent(ComponentType.BORDER_BOX_NEON, 40, 100, 400, 900, { color: '#3b82f6' }),
      createComponent(ComponentType.STAT_CARD_TREND, 60, 120, 360, 120, { label: '今日在校人数', value: '12,450', trend: '+1.2%', color: '#0aff60' }),
      createComponent(ComponentType.PIE_CHART, 60, 260, 360, 250, { title: '师生比例分析' }),
      createComponent(ComponentType.BAR_CHART, 60, 540, 360, 250, { title: '图书馆进馆人次', color: '#f97316' }),
      createComponent(ComponentType.AI_WORD_CLOUD, 60, 810, 360, 160, { words: ['Python', 'AI', 'Literature', 'Physics', 'History', 'Sports'], color: '#3b82f6' }),

      // Right Panel
      createComponent(ComponentType.BORDER_BOX_NEON, 1480, 100, 400, 900, { color: '#3b82f6' }),
      createComponent(ComponentType.STAT_CARD_SIMPLE, 1500, 120, 360, 120, { label: '今日能耗 (kWh)', value: '8,902', color: '#f43f5e', bgColor: '#1e293b' }),
      createComponent(ComponentType.LINE_CHART, 1500, 260, 360, 250, { title: '24小时用电趋势', color: '#f43f5e' }),
      createComponent(ComponentType.RADAR_CHART, 1500, 540, 360, 250, { title: '校园安全指数', color: '#0aff60' }),
      createComponent(ComponentType.DATA_TABLE, 1500, 810, 360, 160, { headers: ['地点', '告警', '状态'], rows: [['北门', '人脸识别', '正常'], ['实验室', '温度高', '处理中']] }),
      
      // Bottom
      createComponent(ComponentType.TEXT_PARAGRAPH, 660, 800, 600, 100, { text: '实时监控系统正常运行中... 所有子系统在线。', align: 'center', color: '#64748b' }),
    ]
  },
  {
    id: 'edu_2',
    name: '教师画像大屏 (Teacher Profile)',
    thumbnail: '#134e4a',
    description: '多维度展示教师教学能力、科研成果与学生评价。',
    usageCount: 1560,
    components: [
      createComponent(ComponentType.TEXT_TITLE, 0, 0, 1920, 80, { text: '高校教师综合能力画像', color: '#2dd4bf' }),
      createComponent(ComponentType.D3_HEX_GRID, 0, 0, 1920, 1080, { color: '#0f766e' }), // Background effect
      
      // Teacher Info
      createComponent(ComponentType.IMAGE_PLACEHOLDER, 100, 150, 250, 300, { src: 'https://picsum.photos/id/1/250/300' }),
      createComponent(ComponentType.STAT_CARD_SIMPLE, 380, 150, 200, 140, { label: '教龄', value: '12 年', color: '#2dd4bf' }),
      createComponent(ComponentType.STAT_CARD_SIMPLE, 600, 150, 200, 140, { label: '职称', value: '副教授', color: '#fbbf24' }),
      
      // Skills
      createComponent(ComponentType.RADAR_CHART, 100, 500, 400, 400, { title: '五维教学能力模型', color: '#2dd4bf', data: [{name:'教学', value:90}, {name:'科研', value:85}, {name:'育人', value:95}, {name:'服务', value:70}, {name:'创新', value:80}] }),
      
      // Center Stats
      createComponent(ComponentType.BAR_CHART, 600, 350, 700, 300, { title: '近五年授课课时统计', color: '#2dd4bf' }),
      createComponent(ComponentType.LINE_CHART, 600, 700, 700, 300, { title: '科研经费增长趋势', color: '#f43f5e' }),

      // Right Side - Achievements
      createComponent(ComponentType.TEXT_TITLE, 1400, 120, 400, 50, { text: '主要科研成果', fontSize: 24, align: 'left', color: '#fbbf24' }),
      createComponent(ComponentType.DATA_TABLE, 1400, 180, 450, 400, { headers: ['年份', '成果类型', '级别'], rows: [['2023', 'SCI论文', 'Q1'], ['2022', '发明专利', '国家级'], ['2021', '教学竞赛', '一等奖']] }),
      createComponent(ComponentType.AI_WORD_CLOUD, 1400, 620, 450, 300, { words: ['Deep Learning', 'Neural Networks', 'Education', 'Algorithms', 'Big Data'], color: '#2dd4bf' }),
    ]
  },
  {
    id: 'edu_3',
    name: '学生画像大屏 (Student Profile)',
    thumbnail: '#4c1d95',
    description: '学生学业预警、兴趣分析与成长轨迹可视化。',
    usageCount: 1890,
    components: [
      createComponent(ComponentType.TEXT_TITLE, 0, 0, 1920, 80, { text: '学生全息成长档案', color: '#a78bfa' }),
      
      // Left - Academic
      createComponent(ComponentType.RADIAL_BAR, 100, 150, 400, 400, { title: '核心课程成绩分布', colors: ['#8b5cf6', '#ec4899', '#f43f5e'] }),
      createComponent(ComponentType.STAT_CARD_TREND, 100, 600, 400, 150, { label: '平均绩点 (GPA)', value: '3.85', trend: 'Top 5%', color: '#8b5cf6' }),
      
      // Center - Growth
      createComponent(ComponentType.D3_DNA_HELIX, 900, 150, 120, 400, { color: '#ec4899' }),
      createComponent(ComponentType.TEXT_PARAGRAPH, 760, 550, 400, 100, { text: '综合素质评价模型分析中...', align: 'center', color: '#a78bfa' }),
      createComponent(ComponentType.LINE_CHART, 600, 650, 720, 350, { title: '学期成绩波动轨迹', color: '#a78bfa' }),

      // Right - Life & Interest
      createComponent(ComponentType.AI_SENTIMENT, 1400, 150, 400, 200, { score: 0.9, positive: '92%', negative: '8%' }),
      createComponent(ComponentType.AI_WORD_CLOUD, 1400, 400, 400, 250, { words: ['Basketball', 'Music', 'Coding', 'Volunteer', 'Reading', 'Chess'], color: '#ec4899' }),
      createComponent(ComponentType.BAR_CHART, 1400, 700, 400, 300, { title: '第二课堂活动时长', color: '#f43f5e' }),
    ]
  },
  {
    id: 'edu_4',
    name: '资产画像大屏 (Asset Management)',
    thumbnail: '#7c2d12',
    description: '学校固定资产分布、折旧与维护状态管理。',
    usageCount: 890,
    components: [
      createComponent(ComponentType.TEXT_TITLE, 0, 0, 1920, 80, { text: '国有资产全生命周期管理', color: '#fdba74' }),
      
      // Top Stats
      createComponent(ComponentType.STAT_CARD_SIMPLE, 100, 120, 300, 120, { label: '资产总值', value: '¥12.8亿', color: '#fdba74', bgColor: '#431407' }),
      createComponent(ComponentType.STAT_CARD_SIMPLE, 450, 120, 300, 120, { label: '设备总数', value: '45,200 台', color: '#fbbf24', bgColor: '#431407' }),
      createComponent(ComponentType.STAT_CARD_SIMPLE, 800, 120, 300, 120, { label: '借用中', value: '3,102', color: '#3b82f6', bgColor: '#431407' }),
      createComponent(ComponentType.STAT_CARD_SIMPLE, 1150, 120, 300, 120, { label: '待报废', value: '158', color: '#ef4444', bgColor: '#431407' }),

      // Main Charts
      createComponent(ComponentType.PIE_CHART, 100, 300, 500, 400, { title: '资产分类占比' }),
      createComponent(ComponentType.DATA_TABLE, 700, 300, 700, 400, { headers: ['资产编号', '名称', '使用部门', '状态'], rows: [['ZC001', '高性能服务器', '计科院', '正常'], ['ZC002', '显微镜', '生科院', '维修'], ['ZC003', '投影仪', '教务处', '正常']] }),
      createComponent(ComponentType.FUNNEL_CHART, 1500, 300, 350, 400, { title: '采购审批流程', color: '#f97316' }),

      // Bottom Analysis
      createComponent(ComponentType.BAR_CHART, 100, 750, 800, 250, { title: '各学院资产总值排名', color: '#fdba74' }),
      createComponent(ComponentType.PROGRESS_BAR, 1000, 780, 800, 60, { label: '年度采购预算执行率', value: 68, color: '#f97316' }),
      createComponent(ComponentType.PROGRESS_BAR, 1000, 880, 800, 60, { label: '设备完好率', value: 96, color: '#22c55e' }),
    ]
  },
  {
    id: 'edu_5',
    name: '数字孪生校园 (Digital Twin)',
    thumbnail: '#020617',
    description: '超写实3D数字孪生，实时感知校园物理环境。',
    usageCount: 3100,
    components: [
      // Background & Environment
      createComponent(ComponentType.TEXT_TITLE, 0, 20, 1920, 80, { text: 'DIGITAL TWIN CAMPUS', fontSize: 48, color: '#ffffff', align: 'center' }),
      createComponent(ComponentType.D3_HEX_GRID, 0, 0, 1920, 1080, { color: '#1e293b' }),
      
      // Central 3D Elements
      createComponent(ComponentType.D3_CITY_BLOCKS, 560, 150, 800, 600, { color: '#00f3ff' }),
      createComponent(ComponentType.D3_ROTATING_CUBE, 900, 50, 120, 120, { color: '#bc13fe' }),
      createComponent(ComponentType.D3_RADAR_SCAN, 860, 650, 200, 200, { color: '#ef4444' }), // Security Scan

      // Left HUD
      createComponent(ComponentType.D3_HOLOGRAPHIC_HUD, 50, 150, 400, 400, { color: '#00f3ff' }),
      createComponent(ComponentType.AI_TERMINAL, 50, 600, 400, 300, { lines: ['> connecting to IoT sensors...', '> zone_A: temp normal', '> zone_B: humidity high', '> sync complete'] }),

      // Right HUD
      createComponent(ComponentType.AI_VOICE_WAVE, 1450, 200, 400, 150, { color: '#bc13fe', active: true }),
      createComponent(ComponentType.TEXT_PARAGRAPH, 1450, 150, 200, 40, { text: '环境噪声监测', color: '#bc13fe' }),
      createComponent(ComponentType.AREA_CHART, 1450, 400, 420, 250, { title: '网络流量实时负载', color: '#00f3ff' }),
      createComponent(ComponentType.D3_ISOMETRIC_BAR, 1450, 700, 400, 300, { color: '#0aff60' }),
      createComponent(ComponentType.TEXT_PARAGRAPH, 1450, 670, 300, 30, { text: '服务器集群负载', color: '#0aff60' }),
    ]
  }
];