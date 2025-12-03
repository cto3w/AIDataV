import { ComponentType, DataSourceType, DataSource, ComponentData } from '../types';
import { COMPONENT_CONFIG } from '../constants.tsx';

const getAiClient = () => {
  const modelName = import.meta.env.AIMEM_MODEL_NAME || 'qwen3-coder:480b-cloud';
  const apiUrl = import.meta.env.AIMEM_API_URL || '/api/ollama';
  const apiKey = import.meta.env.AIMEM_API_KEY || 'fbf15780b447495b9dfe85d76cfe6835.CklJ55EeWnknXOyiS6bTRshZ';

  console.log('AI Client Configuration:', { modelName, apiUrl, apiKey: apiKey ? '[SET]' : '[NOT SET]' });

  return {
    modelName,
    apiUrl,
    apiKey
  };
};

// --- New Ollama API Call Function ---
const callOllamaApi = async (prompt: string, systemInstruction?: string) => {
  const { modelName, apiUrl, apiKey } = getAiClient();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // 如果有 API 密钥，则添加到请求头
  if (apiKey) {
    // 根据实际 API 要求设置认证头
    headers['Authorization'] = `Bearer ${apiKey}`;
    // 同时也尝试 Ollama 的标准认证方式
    headers['x-api-key'] = apiKey;
  }

  const requestBody = {
    model: modelName,
    prompt: `${systemInstruction ? systemInstruction + '\n\n' : ''}${prompt}`,
    stream: false,
    format: 'json'
  };

  try {
    console.log("Calling Ollama API with model:", modelName);
    console.log("API URL:", apiUrl);
    console.log("Request body:", JSON.stringify(requestBody, null, 2));
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(requestBody)
    });

    console.log("Response status:", response.status);
    console.log("Response headers:", [...(response.headers as any).entries()]);

    if (!response.ok) {
      const errorMessage = `HTTP error! status: ${response.status}`;
      console.error(errorMessage);
      
      // 尝试获取错误详情
      try {
        const errorText = await response.text();
        console.error("Error details:", errorText);
        
        // 如果是认证错误，提供更具体的提示
        if (response.status === 401) {
          console.error("Authentication failed. Please check your API key configuration.");
          throw new Error(`Authentication failed. Please check your API key configuration. Details: ${errorText}`);
        } else if (response.status === 403) {
          console.error("Access forbidden. Your API key may not have permission to access this model.");
          throw new Error(`Access forbidden. Your API key may not have permission to access this model. Details: ${errorText}`);
        }
      } catch (e) {
        console.error("Could not read error details:", e);
      }
      
      throw new Error(errorMessage);
    }

    const data = await response.json();
    console.log("Ollama API response:", JSON.stringify(data, null, 2));
    
    // 处理不同的响应格式 - Ollama 可能直接返回字符串或包含在 response 字段中
    if (typeof data === 'string') {
      return data;
    } else if (data && typeof data === 'object' && 'response' in data) {
      return data.response;
    } else if (data && typeof data === 'object' && 'content' in data) {
      // 兼容其他可能的字段名
      return data.content;
    } else {
      // 尝试将整个对象转换为字符串
      return JSON.stringify(data);
    }
  } catch (error) {
    console.error('Error calling Ollama API:', error);
    throw error;
  }
};

// --- Chart Data Generator ---
export const generateChartData = async (
  componentType: ComponentType, 
  userPrompt: string
): Promise<any> => {
  const systemInstruction = `
    You are a data visualization assistant. 
    Generate realistic JSON data for a ${componentType}.
    The output must be strictly a JSON array or object compatible with Recharts.
    Response should contain ONLY valid JSON, no extra text.
  `;

  const prompt = `Generate data for a ${componentType}. Context: ${userPrompt}`;

  try {
    const response = await callOllamaApi(prompt, systemInstruction);
    if (response) {
      try {
        // Clean up the response to extract only JSON
        let cleanResponse = response.trim();
        
        // Remove markdown code block markers if present
        if (cleanResponse.startsWith('```json')) {
          cleanResponse = cleanResponse.substring(7);
        } else if (cleanResponse.startsWith('```')) {
          cleanResponse = cleanResponse.substring(3);
        }
        
        if (cleanResponse.endsWith('```')) {
          cleanResponse = cleanResponse.substring(0, cleanResponse.length - 3);
        }
        
        // Trim again after cleaning
        cleanResponse = cleanResponse.trim();
        
        // 尝试解析 JSON
        const parsedResponse = JSON.parse(cleanResponse);
        return parsedResponse;
      } catch (parseError) {
        console.error('Failed to parse chart data response as JSON:', response);
        return [];
      }
    }
    return [];
  } catch (error) {
    console.error('Error generating chart data:', error);
    return []; // 返回空数组作为后备
  }
};

// --- NL to Query Generator ---

export const generateQueryFromPrompt = async (
  dataSource: DataSource,
  componentType: ComponentType,
  userPrompt: string
): Promise<{ query: string; explanation: string }> => {
  let context = "";
  let desiredOutput = "";

  // 1. Context Building based on Source Type
  if (dataSource.type === DataSourceType.MYSQL || dataSource.type === DataSourceType.POSTGRES) {
    context = `
      Source is a SQL Database (${dataSource.type}).
      Assume a generic e-commerce schema: 
      - orders (id, date, amount, customer_id, status)
      - customers (id, name, region, segment)
      - products (id, name, category, price)
      - order_items (order_id, product_id, quantity)
    `;
    desiredOutput = "A valid SQL SELECT statement. Aliases 'name' and 'value' are preferred for chart labels and data.";
  } else if (dataSource.type === DataSourceType.API) {
    context = `
      Source is a REST API at ${dataSource.config.url}.
      Common endpoints: /users, /sales, /products, /metrics.
    `;
    desiredOutput = "The specific URL path and query parameters (e.g., '/sales?region=us&year=2024').";
  } else if (dataSource.type === DataSourceType.EXCEL) {
    context = `Source is an Excel/CSV file containing business data.`;
    desiredOutput = "A description of the filter/aggregation logic to apply to the rows.";
  }

  // 2. Prompting
  const prompt = `
    User Request: "${userPrompt}"
    Component Type: ${componentType}
    Context: ${context}
    
    Task: Write the query/code to fetch this data.
    Constraint: ${desiredOutput}
    
    Response format should be a JSON object with two fields:
    1. "query": The SQL, API path, or Logic string
    2. "explanation": Brief explanation of what this query does
    
    Respond ONLY with the JSON object. No extra text, no markdown formatting.
  `;

  const systemInstruction = `
    You are a data analysis expert that converts natural language requests into structured queries.
    Always respond with valid JSON format.
    Make sure the response contains ONLY the JSON object, with no markdown formatting or extra text.
  `;

  try {
    const response = await callOllamaApi(prompt, systemInstruction);
    if (response) {
      try {
        // Clean up the response to extract only JSON
        let cleanResponse = response.trim();
        
        // Remove markdown code block markers if present
        if (cleanResponse.startsWith('```json')) {
          cleanResponse = cleanResponse.substring(7);
        } else if (cleanResponse.startsWith('```')) {
          cleanResponse = cleanResponse.substring(3);
        }
        
        if (cleanResponse.endsWith('```')) {
          cleanResponse = cleanResponse.substring(0, cleanResponse.length - 3);
        }
        
        // Trim again after cleaning
        cleanResponse = cleanResponse.trim();
        
        const parsedResponse = JSON.parse(cleanResponse);
        return {
          query: parsedResponse.query || "",
          explanation: parsedResponse.explanation || "No explanation provided"
        };
      } catch (parseError) {
        console.error("Failed to parse query generation response:", response);
        return { query: "", explanation: "Error parsing AI response" };
      }
    }
    return { query: "", explanation: "No response from AI" };
  } catch (error) {
    console.error("Error in generateQueryFromPrompt:", error);
    return { query: "", explanation: "Error generating query" };
  }
};

// --- AI Dashboard Generator ---

export const generateDashboardDesign = async (userPrompt: string): Promise<ComponentData[]> => {
  const componentTypes = Object.keys(COMPONENT_CONFIG).join(', ');
  
  const prompt = `
You are an expert UI/UX designer for big data dashboards. The canvas size is 1920x1080.
Available Component Types: ${componentTypes}.

User Request: "${userPrompt}"

Task:
1. Select 5-10 suitable components from the available list to fulfill the request.
2. Arrange them aesthetically on the 1920x1080 canvas.
3. Generate specific 'props' for each component (title, label, color, initial mock data).
4. Ensure layout is balanced (e.g. title at top, main visuals in center).

Response format should be a JSON array of component objects with the following EXACT structure:
[{
  "type": "Component type from the available list (must be one of: ${componentTypes})",
  "name": "Component name",
  "x": X position as number (0-1920),
  "y": Y position as number (0-1080),
  "w": Width as number (should fit within canvas),
  "h": Height as number (should fit within canvas),
  "props": { Key-value pairs for properties like title, color, data, etc. }
}]

Example of a correct response:
[{"type":"TEXT_TITLE","name":"Dashboard Title","x":0,"y":0,"w":1920,"h":80,"props":{"text":"Sales Dashboard","fontSize":32,"color":"#00f3ff","align":"center"}},{"type":"BAR_CHART","name":"Sales Chart","x":100,"y":100,"w":800,"h":400,"props":{"title":"Monthly Sales","color":"#3b82f6"}}]

IMPORTANT GUIDELINES:
1. Respond ONLY with the JSON array. 
2. No extra text, explanations, or markdown formatting.
3. Ensure all component types are from the provided list.
4. Make sure coordinates and dimensions fit within the 1920x1080 canvas.
5. Provide appropriate props for each component type.
`;

  const systemInstruction = `
You are an expert UI/UX designer for big data dashboards.
Always respond with valid JSON format that can be directly parsed with JSON.parse().
Never include markdown code blocks or any other text besides the pure JSON array.
`;

  try {
    const response = await callOllamaApi(prompt, systemInstruction);
    if (response) {
      try {
        // Clean up the response to extract only JSON
        let cleanResponse = response.trim();
        
        // Remove markdown code block markers if present
        if (cleanResponse.startsWith('```json')) {
          cleanResponse = cleanResponse.substring(7);
        } else if (cleanResponse.startsWith('```')) {
          cleanResponse = cleanResponse.substring(3);
        }
        
        if (cleanResponse.endsWith('```')) {
          cleanResponse = cleanResponse.substring(0, cleanResponse.length - 3);
        }
        
        // Trim again after cleaning
        cleanResponse = cleanResponse.trim();
        
        console.log("Raw AI response:", response);
        console.log("Cleaned response:", cleanResponse);
        
        const components = JSON.parse(cleanResponse);
        
        // Validate that the response is an array
        if (!Array.isArray(components)) {
          console.error("Generated dashboard is not an array:", components);
          return [];
        }
        
        // Post-process to ensure IDs and types are valid
        const validComponents = components.map((c: any) => ({
          ...c,
          id: Math.random().toString(36).substr(2, 9),
          zIndex: 1,
        })).filter((c: any) => {
          const isValid = c.type && 
                         typeof c.x === 'number' && 
                         typeof c.y === 'number' &&
                         typeof c.w === 'number' && 
                         typeof c.h === 'number' &&
                         Object.values(ComponentType).includes(c.type);
          
          if (!isValid) {
            console.warn("Filtering out invalid component:", c);
          }
          
          return isValid;
        });
        
        console.log("Processed components:", validComponents);
        return validComponents;
      } catch (parseError) {
        console.error("Failed to parse dashboard design response:", response);
        console.error("Parse error:", parseError);
        return [];
      }
    }
    return [];
  } catch (error) {
    console.error("Error in generateDashboardDesign:", error);
    return [];
  }
};
