import React from 'react';

const CopyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const ChevronDownIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const InfoIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
    </svg>
);

interface VercelSettingsProps {
  onBack: () => void;
}

export const VercelSettings: React.FC<VercelSettingsProps> = ({ onBack }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
             <h2 className="text-2xl font-semibold text-white">Vercel Project Settings Example</h2>
             <button onClick={onBack} className="px-4 py-2 text-sm font-medium bg-slate-700 hover:bg-slate-600 rounded-md transition-colors">
                ← Back to API Settings
            </button>
        </div>
      
      {/* Environment Variables - MOST IMPORTANT SECTION */}
      <div className="bg-slate-800 rounded-lg border border-indigo-500/50 divide-y divide-slate-700 shadow-lg shadow-indigo-500/10">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-white">Environment Variables</h3>
          <p className="mt-1 text-sm text-slate-400">
            Set the secret keys your backend functions need to connect to external services. The two variables below are <strong className="text-amber-400">required</strong> for the app to function correctly.
          </p>
          <div className="mt-4 space-y-4">
            {/* API_KEY */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div className="md:col-span-1">
                <label className="text-sm font-medium text-slate-300">Name</label>
                <input type="text" readOnly value="API_KEY" className="mt-1 w-full bg-slate-900 border border-slate-600 rounded-md py-2 px-3 text-white font-mono sm:text-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-slate-300">Value (Your Google Gemini Key)</label>
                <input type="text" readOnly value="AIzaSy... (paste your key here)" className="mt-1 w-full bg-slate-900 border border-slate-600 rounded-md py-2 px-3 text-white font-mono sm:text-sm placeholder:text-slate-500" placeholder="Your Gemini API key" />
              </div>
            </div>
            {/* SERPAPI_KEY */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div className="md:col-span-1">
                <label className="text-sm font-medium text-slate-300">Name</label>
                <input type="text" readOnly value="SERPAPI_KEY" className="mt-1 w-full bg-slate-900 border border-slate-600 rounded-md py-2 px-3 text-white font-mono sm:text-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-slate-300">Value (Your SerpApi Key)</label>
                <input type="text" readOnly value="abc... (paste your key here)" className="mt-1 w-full bg-slate-900 border border-slate-600 rounded-md py-2 px-3 text-white font-mono sm:text-sm placeholder:text-slate-500" placeholder="Your SerpApi private key" />
              </div>
            </div>
          </div>
        </div>
        <div className="px-6 py-4 bg-slate-800/50 flex justify-between items-center rounded-b-lg">
          <p className="text-sm text-slate-400">Learn more about <a href="https://vercel.com/docs/projects/environment-variables" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">Environment Variables</a></p>
          <button className="px-4 py-2 text-sm font-medium bg-white text-black rounded-md hover:bg-slate-200">Save</button>
        </div>
      </div>

      {/* Project Name */}
      <div className="bg-slate-800 rounded-lg border border-slate-700 divide-y divide-slate-700">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-white">Project Name</h3>
          <p className="mt-1 text-sm text-slate-400">Used to identify your Project on the Dashboard, Vercel CLI, and in the URL of your Deployments.</p>
          <div className="mt-4 flex items-center bg-slate-900 border border-slate-600 rounded-md">
            <span className="px-3 text-slate-400 text-sm">vercel.com/.../</span>
            <input type="text" readOnly value="ai-lead-qualifier" className="flex-1 bg-transparent py-2 px-3 text-white placeholder-slate-400 focus:outline-none sm:text-sm" />
          </div>
        </div>
        <div className="px-6 py-4 bg-slate-800/50 flex justify-between items-center rounded-b-lg">
          <p className="text-sm text-slate-400">Learn more about <a href="#" className="text-indigo-400 hover:underline">Project Name</a></p>
          <button disabled className="px-4 py-2 text-sm font-medium bg-slate-700 text-slate-500 rounded-md cursor-not-allowed">Save</button>
        </div>
      </div>

      {/* Delete Project */}
      <div className="bg-slate-800 rounded-lg border border-red-700/50">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-red-400">Delete Project</h3>
          <p className="mt-1 text-sm text-slate-400">Permanently delete this project and all deployments, domains, environment variables, serverless functions, and settings.</p>
          <div className="mt-4 bg-slate-900/50 p-4 rounded-lg border border-slate-700 flex items-center justify-between">
            <div>
              <p className="font-semibold text-white">ai-lead-qualifier</p>
              <p className="text-sm text-slate-500">Last updated 2h ago</p>
            </div>
            <button className="px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-md hover:bg-red-700">Delete</button>
          </div>
        </div>
      </div>

    </div>
  );
};
