import { generateChartData, generateQueryFromPrompt, generateDashboardDesign } from '../services/ollamaService';
import { ComponentType, DataSourceType } from '../types';

// Mock the fetch API
const mockFetch = jest.fn();

beforeEach(() => {
  // Clear all mocks before each test
  jest.clearAllMocks();
  global.fetch = mockFetch;
});

describe('Ollama Service Tests', () => {
  describe('generateChartData', () => {
    it('should generate chart data successfully', async () => {
      // Mock the fetch response
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          response: '[{"name": "A", "value": 100}, {"name": "B", "value": 200}]'
        }),
        headers: new Map()
      });

      const result = await generateChartData(ComponentType.BAR_CHART, 'Generate sales data');
      
      expect(result).toEqual([{ name: 'A', value: 100 }, { name: 'B', value: 200 }]);
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should return empty array when API call fails', async () => {
      // Mock a failed fetch response
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await generateChartData(ComponentType.BAR_CHART, 'Generate sales data');
      
      expect(result).toEqual([]);
    });
  });

  describe('generateQueryFromPrompt', () => {
    it('should generate SQL query for MySQL data source', async () => {
      // Mock the fetch response
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          response: '{"query": "SELECT * FROM sales WHERE region=\'US\'", "explanation": "Get sales data for US region"}'
        }),
        headers: new Map()
      });

      const dataSource = {
        id: '1',
        name: 'Test DB',
        type: DataSourceType.MYSQL,
        config: { url: 'localhost:3306' }
      };

      const result = await generateQueryFromPrompt(dataSource, ComponentType.BAR_CHART, 'Show US sales');
      
      expect(result).toEqual({
        query: "SELECT * FROM sales WHERE region='US'",
        explanation: "Get sales data for US region"
      });
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should handle API errors gracefully', async () => {
      // Mock a failed fetch response
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const dataSource = {
        id: '1',
        name: 'Test DB',
        type: DataSourceType.MYSQL,
        config: { url: 'localhost:3306' }
      };

      const result = await generateQueryFromPrompt(dataSource, ComponentType.BAR_CHART, 'Show US sales');
      
      expect(result).toEqual({
        query: "",
        explanation: "Error generating query"
      });
    });
  });

  describe('generateDashboardDesign', () => {
    it('should generate dashboard components successfully', async () => {
      // Mock the fetch response
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          response: '[{"type": "TEXT_TITLE", "name": "Dashboard Title", "x": 0, "y": 0, "w": 1920, "h": 80, "props": {"text": "My Dashboard"}}]'
        }),
        headers: new Map()
      });

      const result = await generateDashboardDesign('Create a sales dashboard');
      
      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('zIndex');
      expect(result[0].type).toBe("TEXT_TITLE");
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should return empty array when API returns invalid JSON', async () => {
      // Mock the fetch response with invalid JSON
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          response: "This is not JSON"
        }),
        headers: new Map()
      });

      const result = await generateDashboardDesign('Create a sales dashboard');
      
      expect(result).toEqual([]);
    });
  });
});