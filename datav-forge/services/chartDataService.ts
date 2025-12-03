import { ComponentType } from '../types';
import { generateChartData as ollamaGenerateChartData } from './ollamaService';

// --- Chart Data Generator ---
export const generateChartData = async (
  componentType: ComponentType, 
  userPrompt: string
): Promise<any> => {
  try {
    // Try to generate data using Ollama service
    const data = await ollamaGenerateChartData(componentType, userPrompt);
    return data;
  } catch (error) {
    console.error('Error generating chart data with Ollama, using fallback:', error);
    
    // Fallback to mock data if AI fails
    return generateMockData(componentType);
  }
};

// --- Fallback Mock Data Generator ---
const generateMockData = (componentType: ComponentType): any => {
  switch (componentType) {
    case ComponentType.BAR_CHART:
    case ComponentType.LINE_CHART:
    case ComponentType.AREA_CHART:
      return [
        { name: 'Jan', value: Math.floor(Math.random() * 1000) },
        { name: 'Feb', value: Math.floor(Math.random() * 1000) },
        { name: 'Mar', value: Math.floor(Math.random() * 1000) },
        { name: 'Apr', value: Math.floor(Math.random() * 1000) },
        { name: 'May', value: Math.floor(Math.random() * 1000) },
      ];
      
    case ComponentType.PIE_CHART:
    case ComponentType.DONUT_CHART:
      return [
        { name: 'Category A', value: Math.floor(Math.random() * 1000) },
        { name: 'Category B', value: Math.floor(Math.random() * 1000) },
        { name: 'Category C', value: Math.floor(Math.random() * 1000) },
        { name: 'Category D', value: Math.floor(Math.random() * 1000) },
      ];
      
    case ComponentType.RADAR_CHART:
      return [
        { subject: 'Math', A: 120, B: 110, fullMark: 150 },
        { subject: 'Chinese', A: 98, B: 130, fullMark: 150 },
        { subject: 'English', A: 86, B: 130, fullMark: 150 },
        { subject: 'Geography', A: 99, B: 100, fullMark: 150 },
        { subject: 'Physics', A: 85, B: 90, fullMark: 150 },
        { subject: 'History', A: 65, B: 85, fullMark: 150 },
      ];
      
    case ComponentType.SCATTER_CHART:
      return Array.from({length: 20}, (_) => ({
        x: Math.random() * 100,
        y: Math.random() * 100,
        z: Math.random() * 1000
      }));
      
    default:
      return [
        { name: 'Item 1', value: Math.floor(Math.random() * 1000) },
        { name: 'Item 2', value: Math.floor(Math.random() * 1000) },
        { name: 'Item 3', value: Math.floor(Math.random() * 1000) },
      ];
  }
};