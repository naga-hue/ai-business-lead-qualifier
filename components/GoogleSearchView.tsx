import React from 'react';

interface GoogleSearchViewProps {
  searchUrl: string;
  onInitiateBuild: () => void;
  isBuilding: boolean;
}

const OpenNewTabIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
);

const SpinnerIcon: React.FC = () => (
    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);


export const GoogleSearchView: React.FC<GoogleSearchViewProps> = ({ searchUrl, onInitiateBuild, isBuilding }) => {
    
    const openInNewTab = () => {
        window.open(searchUrl, '_blank', 'noopener,noreferrer');
    };

  return (
    <div>
      <h2 className="text-2xl font-semibold text-center text-white mb-4">Step 2: Initiate Live Search</h2>
      <p className="text-center text-slate-400 mb-6 max-w-2xl mx-auto">
        First, you can optionally review the live Google search results in a new tab. When ready, initiate the build to fetch the top results via your self-hosted search proxy and begin the AI analysis.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
        <button
          onClick={openInNewTab}
          className="w-full sm:w-auto inline-flex items-center justify-center py-3 px-6 border border-slate-600 rounded-md shadow-sm text-sm font-medium text-white bg-slate-700 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-slate-500 transition-colors duration-200"
        >
          Review on Google
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </button>
        <button
          onClick={onInitiateBuild}
          disabled={isBuilding}
          className="w-full sm:w-auto inline-flex items-center justify-center py-3 px-6 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-indigo-500 transition-colors duration-200 disabled:bg-indigo-800 disabled:cursor-not-allowed"
        >
          {isBuilding && <SpinnerIcon />}
          {isBuilding ? 'Fetching Results...' : 'Initiate Companies Build'}
        </button>
      </div>
      <div className="border-4 border-slate-700 rounded-lg bg-slate-800/50 flex flex-col items-center justify-center p-8 min-h-[30vh] sm:min-h-[40vh]">
        <OpenNewTabIcon />
        <h3 className="text-lg font-semibold text-white">Your search results will open in a new tab.</h3>
        <p className="mt-2 text-center text-slate-400 max-w-md">
            Clicking "Initiate Companies Build" will call your self-hosted proxy to fetch live data for analysis.
        </p>
      </div>
    </div>
  );
};
