import React, { useState } from 'react';

interface ApiSettingsProps {
  onSave: (keys: { recruitly: string; apollo: string; }) => void;
  onViewVercelSettings: () => void;
}

export const ApiSettings: React.FC<ApiSettingsProps> = ({ onSave, onViewVercelSettings }) => {
  const [recruitlyKey, setRecruitlyKey] = useState('');
  const [apolloKey, setApolloKey] = useState('');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!recruitlyKey.trim() || !apolloKey.trim()) {
      setError('Both API keys are required to proceed.');
      return;
    }
    setError('');
    onSave({ recruitly: recruitlyKey, apollo: apolloKey });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-semibold text-center text-white mb-6">API & Service Configuration</h2>
      <p className="text-center text-slate-400 mb-6">
        Please enter your API keys for Recruitly and Apollo.io to enable data enrichment features.
      </p>
      <div className="space-y-6">
        <div className="text-center text-sm text-slate-400 bg-slate-900/50 p-4 rounded-lg border border-slate-700">
            <h4 className="font-semibold text-slate-200 mb-2">Prerequisite: Search API Setup</h4>
            <p>This application uses SerpApi to perform live Google searches. Please ensure you have set the <code className="bg-slate-700 text-amber-400 font-mono text-xs p-1 rounded">SERPAPI_KEY</code> environment variable in your Vercel project settings.</p>
            <p className="mt-2">
                Having trouble with deployment?{' '}
                <button onClick={onViewVercelSettings} className="text-indigo-400 hover:underline font-semibold">
                    View correct Vercel settings example
                </button>
            </p>
        </div>
        <div>
          <label htmlFor="recruitly-key" className="block text-sm font-medium text-slate-300">
            Recruitly API Key
          </label>
          <input
            type="password"
            id="recruitly-key"
            value={recruitlyKey}
            onChange={(e) => setRecruitlyKey(e.target.value)}
            className="mt-1 block w-full bg-slate-700/50 border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="Enter your Recruitly API key"
          />
        </div>
        <div>
          <label htmlFor="apollo-key" className="block text-sm font-medium text-slate-300">
            Apollo.io API Key
          </label>
          <input
            type="password"
            id="apollo-key"
            value={apolloKey}
            onChange={(e) => setApolloKey(e.target.value)}
            className="mt-1 block w-full bg-slate-700/50 border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="Enter your Apollo.io API key"
          />
        </div>
        {error && <p className="text-sm text-red-400 text-center">{error}</p>}
        <div className="pt-2">
          <button
            onClick={handleSave}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-indigo-500 transition-colors duration-200"
          >
            Save & Start
          </button>
        </div>
      </div>
       <div className="mt-6 text-center text-xs text-slate-500 bg-slate-900/50 p-3 rounded-lg border border-slate-700">
        <strong className="font-semibold text-yellow-500">Disclaimer:</strong> Your API keys are stored in your browser's local storage for convenience. They are not sent to any server other than the ones you specify. Do not use this application on a shared or public computer.
      </div>
    </div>
  );
};