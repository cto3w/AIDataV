import { DataSource, DataSourceType } from '../types';

/**
 * Simulates executing a query against a data source.
 * In a real app, this would call a backend proxy.
 */
export const executeDataQuery = async (
  dataSource: DataSource,
  query: string
): Promise<any> => {
  console.log(`Executing [${dataSource.type}] query: ${query}`);

  // Artificial delay to simulate network
  await new Promise(resolve => setTimeout(resolve, 800));

  switch (dataSource.type) {
    case DataSourceType.API:
      return executeApiRequest(dataSource, query);
    case DataSourceType.MYSQL:
    case DataSourceType.POSTGRES:
      return mockSqlExecution(query);
    case DataSourceType.EXCEL:
      return mockExcelParsing(dataSource.config.content || '', query);
    default:
      return [];
  }
};

const executeApiRequest = async (source: DataSource, path: string) => {
  try {
    const baseUrl = source.config.url?.replace(/\/$/, '') || '';
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const fullUrl = `${baseUrl}${cleanPath}`;
    
    // Note: This relies on the API supporting CORS or being proxied.
    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...source.config.headers
      }
    });
    
    if (!response.ok) throw new Error(`API Error: ${response.statusText}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("API execution failed", error);
    // Return mock data on failure for demo purposes
    return [
      { name: 'API Error', value: 0 }, 
      { name: 'Check Console', value: 100 }
    ];
  }
};

const mockSqlExecution = (query: string) => {
  // In a real app, send `query` to backend.
  // Here, we generate realistic data based on the query string content.
  
  const isSeries = query.toLowerCase().includes('date') || query.toLowerCase().includes('month');
  const count = 7;
  
  const results = [];
  const categories = ['Electronics', 'Fashion', 'Home', 'Beauty', 'Sports', 'Automotive', 'Books'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];

  for (let i = 0; i < count; i++) {
    results.push({
      name: isSeries ? months[i] : categories[i],
      value: Math.floor(Math.random() * 1000) + 200,
      sales: Math.floor(Math.random() * 800) + 100,
      profit: Math.floor(Math.random() * 300) + 50,
      status: Math.random() > 0.8 ? 'Pending' : 'Active'
    });
  }
  return results;
};

const mockExcelParsing = (_csvContent: string, _filterQuery: string) => {
  // filterQuery is just a description here since we don't have a real SQL-on-CSV engine
  // returning mock data
  return [
    { name: 'Row 1', value: 500, category: 'A' },
    { name: 'Row 2', value: 300, category: 'B' },
    { name: 'Row 3', value: 800, category: 'A' },
    { name: 'Row 4', value: 150, category: 'C' },
  ];
};