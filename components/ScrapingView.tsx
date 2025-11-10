import React from 'react';

export const ScrapingView: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 min-h-[40vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-400 mb-6"></div>
      <h2 className="text-2xl font-semibold text-white mb-2">Initiating Live Analysis...</h2>
      <p className="text-slate-400 max-w-md">
        The application will now visit each discovered website to fetch its content for AI classification. This may take several minutes depending on the number of sites.
      </p>
    </div>
  );
};