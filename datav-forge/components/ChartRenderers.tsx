import React from 'react';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, AreaChart, Area,
  PieChart, Pie, Cell, Tooltip, XAxis, YAxis, CartesianGrid, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  RadialBarChart, RadialBar, ScatterChart, Scatter, FunnelChart, Funnel, LabelList
} from 'recharts';
import { ComponentType } from '../types';

interface ChartProps {
  type: ComponentType;
  data: any[];
  colors?: string[];
  color?: string;
  title?: string;
  innerRadius?: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-600 p-2 rounded shadow-xl text-xs text-white">
        <p className="font-bold mb-1">{label || payload[0].name}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const ChartRenderer: React.FC<ChartProps> = ({ type, data, colors, color, innerRadius }) => {
  const primaryColor = color || '#8884d8';
  const colorList = colors || ['#8884d8', '#82ca9d', '#ffc658', '#ff7300'];

  // Common Axis Style
  const axisStyle = { stroke: '#94a3b8', fontSize: 10 };

  switch (type) {
    case ComponentType.LINE_CHART:
      return (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="name" {...axisStyle} />
            <YAxis {...axisStyle} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="value" stroke={primaryColor} strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            {data.length > 0 && data[0].sales && <Line type="monotone" dataKey="sales" stroke="#82ca9d" />}
          </LineChart>
        </ResponsiveContainer>
      );
    case ComponentType.BAR_CHART:
      return (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis dataKey="name" {...axisStyle} />
            <YAxis {...axisStyle} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" fill={primaryColor} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );
    case ComponentType.AREA_CHART:
      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`color${type}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={primaryColor} stopOpacity={0.8}/>
                <stop offset="95%" stopColor={primaryColor} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="name" {...axisStyle} />
            <YAxis {...axisStyle} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="value" stroke={primaryColor} fillOpacity={1} fill={`url(#color${type})`} />
          </AreaChart>
        </ResponsiveContainer>
      );
    case ComponentType.PIE_CHART:
    case ComponentType.DONUT_CHART:
      return (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={type === ComponentType.DONUT_CHART ? (innerRadius || 60) : 0}
              outerRadius="80%"
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colorList[index % colorList.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      );
    case ComponentType.RADAR_CHART:
      return (
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
            <PolarGrid stroke="#334155" />
            <PolarAngleAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
            <Radar name="Value" dataKey="value" stroke={primaryColor} fill={primaryColor} fillOpacity={0.6} />
            <Tooltip content={<CustomTooltip />} />
          </RadarChart>
        </ResponsiveContainer>
      );
    case ComponentType.RADIAL_BAR:
      return (
         <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart cx="50%" cy="50%" innerRadius="10%" outerRadius="100%" barSize={10} data={data}>
            <RadialBar
              label={{ position: 'insideStart', fill: '#fff' }}
              background
              dataKey="value"
            >
               {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colorList[index % colorList.length]} />
              ))}
            </RadialBar>
            <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
          </RadialBarChart>
        </ResponsiveContainer>
      );
    case ComponentType.SCATTER_CHART:
      return (
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart>
            <CartesianGrid stroke="#334155" />
            <XAxis type="number" dataKey="x" name="stature" {...axisStyle} />
            <YAxis type="number" dataKey="y" name="weight" {...axisStyle} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
            <Scatter name="Data" data={data} fill={primaryColor} />
          </ScatterChart>
        </ResponsiveContainer>
      );
    case ComponentType.FUNNEL_CHART:
       return (
        <ResponsiveContainer width="100%" height="100%">
          <FunnelChart>
            <Tooltip content={<CustomTooltip />} />
            <Funnel
              dataKey="value"
              data={data}
              isAnimationActive
            >
              <LabelList position="right" fill="#fff" stroke="none" dataKey="name" />
               {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colorList[index % colorList.length]} />
              ))}
            </Funnel>
          </FunnelChart>
        </ResponsiveContainer>
      );
    default:
      return <div className="text-red-500">Chart Type Not Supported</div>;
  }
};
