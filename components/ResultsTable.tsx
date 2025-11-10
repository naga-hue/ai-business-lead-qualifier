import React, { useState, useEffect, useRef } from 'react';
import { SearchResult, SearchQuery, LogEntry } from '../types';
import { ResultRow } from './ResultRow';

interface ResultsTableProps {
  results: SearchResult[];
  logs: LogEntry[];
  isLoading: boolean;
  searchQuery: SearchQuery | null;
  onReset: () => void;
  onViewEnrichment: () => void;
  processedCount: number;
  totalCount: number;
  onStop: () => void;
}

const LogPanel: React.FC<{ logs: LogEntry[] }> = ({ logs }) => {
    const logContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (logContainerRef.current) {
            logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
        }
    }, [logs]);

    const getLogColor = (type: LogEntry['type']) => {
        switch (type) {
            case 'error': return 'text-red-400';
            case 'success': return 'text-green-400';
            case 'info':
            default: return 'text-slate-400';
        }
    };

    return (
        <div ref={logContainerRef} className="bg-slate-900/70 rounded-md p-4 h-48 overflow-y-auto border border-slate-700 font-mono text-xs">
            {logs.map((log, index) => (
                <div key={index} className="flex">
                    <span className="text-slate-500 mr-2">{log.timestamp}</span>
                    <span className={getLogColor(log.type)}>{log.message}</span>
                </div>
            ))}
        </div>
    );
};


export const ResultsTable: React.FC<ResultsTableProps> = ({ 
  results, 
  logs,
  isLoading, 
  searchQuery, 
  onReset,
  onViewEnrichment,
  processedCount,
  totalCount,
  onStop
}) => {
  const [expandedRowId, setExpandedRowId] = useState<number | null>(null);
  const [isLogVisible, setIsLogVisible] = useState(false);

  const toggleRow = (id: number) => {
    setExpandedRowId(expandedRowId === id ? null : id);
  };

  const yesCount = results.filter(r => r.status === 'yes').length;
  
  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <div className="text-center sm:text-left">
            <h2 className="text-2xl font-semibold text-white">Analysis Results</h2>
            {searchQuery && (
                <p className="text-slate-400 mt-1">
                    "{searchQuery.product}" » "{searchQuery.category}" » "{searchQuery.location}"
                </p>
            )}
        </div>
        <div className="flex items-center gap-3">
            {isLoading ? (
               <button onClick={onStop} className="px-4 py-2 text-sm font-medium bg-red-600 hover:bg-red-700 rounded-md transition-colors">
                  Stop Analysis
               </button>
            ) : (
               <button onClick={onReset} className="px-4 py-2 text-sm font-medium bg-slate-700 hover:bg-slate-600 rounded-md transition-colors">
                  New Search
               </button>
            )}
             <button 
                onClick={onViewEnrichment} 
                disabled={yesCount === 0 || isLoading}
                className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors disabled:bg-indigo-900/50 disabled:text-slate-400 disabled:cursor-not-allowed"
             >
                Enrich Qualified Leads ({yesCount})
            </button>
        </div>
      </div>
      
      <div className="mb-4">
        <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium text-slate-300">
                {isLoading ? `Processing ${totalCount > 0 ? totalCount : '...'} discovered sites...` : `Complete: ${yesCount} qualified leads found from ${processedCount} sites.`}
            </span>
            <span className="text-sm font-medium text-slate-400">{processedCount} / {totalCount > 0 ? totalCount : '...'} Processed</span>
        </div>
         <div className="w-full bg-slate-700 rounded-full h-2.5 overflow-hidden">
            {isLoading ? (
                <div className="bg-indigo-500 h-2.5" 
                     style={{
                        width: `${totalCount > 0 ? (processedCount / totalCount) * 100 : 0}%`,
                        transition: 'width 0.5s ease-in-out',
                     }}>
                </div>
            ) : (
                 <div className="bg-green-500 h-2.5 rounded-full" style={{width: '100%'}}></div>
            )}
        </div>
      </div>

      <div className="mb-6">
        <button onClick={() => setIsLogVisible(!isLogVisible)} className="text-sm text-indigo-400 hover:text-indigo-300 mb-2 flex items-center gap-1">
            {isLogVisible ? 'Hide' : 'Show'} Activity Log
             <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transform transition-transform ${isLogVisible ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
        </button>
        {isLogVisible && <LogPanel logs={logs} />}
      </div>

      <div className="overflow-x-auto bg-slate-800/50 rounded-lg border border-slate-700">
        <table className="min-w-full divide-y divide-slate-700">
          <thead className="bg-slate-800">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider w-[15%]">Company Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider w-[15%]">Website</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider w-[10%]">LinkedIn</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider w-[10%]">Status</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider w-[15%]">Detected Category</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider w-[25%]">AI Summary</th>
              <th scope="col" className="relative px-6 py-3 w-[5%]"><span className="sr-only">Details</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {results.map((result) => (
              <ResultRow 
                key={result.id} 
                result={result} 
                isExpanded={expandedRowId === result.id}
                onToggle={() => toggleRow(result.id)}
              />
            ))}
            {isLoading && results.length === 0 && (
                <tr>
                    <td colSpan={7} className="text-center py-8 text-slate-400">
                        Initializing analysis, please wait...
                    </td>
                </tr>
            )}
             {!isLoading && results.length === 0 && (
                <tr>
                    <td colSpan={7} className="text-center py-8 text-slate-400">
                       No results found. Start a new search.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};