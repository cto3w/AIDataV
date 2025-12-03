import React, { useState } from 'react';
import { generateDashboardDesign } from '../services/ollamaService';
import { ComponentType, ComponentData } from '../types';

const AiTestPanel = () => {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<ComponentData[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const testGenerateDashboard = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      console.log('Sending prompt:', prompt);
      const components = await generateDashboardDesign(prompt);
      console.log('Received components:', components);
      setResult(components);
    } catch (err: any) {
      console.error('Error:', err);
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 bg-gray-800 text-white">
      <h2 className="text-xl font-bold mb-4">AI Test Panel</h2>
      
      <div className="mb-4">
        <label className="block mb-2">Enter prompt:</label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="w-full p-2 text-black"
          rows={3}
          placeholder="Describe the dashboard you want to create..."
        />
      </div>
      
      <button
        onClick={testGenerateDashboard}
        disabled={loading}
        className="px-4 py-2 bg-blue-500 disabled:bg-blue-300 rounded"
      >
        {loading ? 'Generating...' : 'Generate Dashboard'}
      </button>
      
      {error && (
        <div className="mt-4 p-2 bg-red-500 text-white">
          Error: {error}
        </div>
      )}
      
      {result && (
        <div className="mt-4">
          <h3 className="text-lg font-bold">Result:</h3>
          <pre className="bg-gray-900 p-4 overflow-auto max-h-96 text-sm">
            {JSON.stringify(result, null, 2)}
          </pre>
          
          <h4 className="text-md font-bold mt-4">Validation:</h4>
          <ul className="list-disc pl-5">
            <li>Is Array: {Array.isArray(result) ? 'Yes' : 'No'}</li>
            {Array.isArray(result) && (
              <>
                <li>Component Count: {result.length}</li>
                {result.map((comp, index) => (
                  <li key={index} className="ml-4">
                    Component {index + 1}:
                    <ul className="list-circle ml-4">
                      <li>Type: {comp.type} {Object.values(ComponentType).includes(comp.type) ? '✓' : '✗'}</li>
                      <li>Position: ({comp.x}, {comp.y})</li>
                      <li>Size: {comp.w}x{comp.h}</li>
                      <li>Has Props: {comp.props ? '✓' : '✗'}</li>
                    </ul>
                  </li>
                ))}
              </>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AiTestPanel;