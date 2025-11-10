import React from 'react';
import { SearchResult, ResultStatus } from '../types';

interface ResultRowProps {
  result: SearchResult;
  isExpanded: boolean;
  onToggle: () => void;
}

const StatusIndicator: React.FC<{ status: ResultStatus }> = ({ status }) => {
  const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize";
  switch (status) {
    case 'yes':
      return <span className={`${baseClasses} bg-green-900 text-green-300`}>Yes</span>;
    case 'no':
      return <span className={`${baseClasses} bg-red-900 text-red-300`}>No</span>;
    case 'error':
      return <span className={`${baseClasses} bg-yellow-900 text-yellow-300`}>Error</span>;
    case 'processing':
        return (
            <span className={`${baseClasses} bg-blue-900 text-blue-300 animate-pulse`}>
                Analyzing...
            </span>
        );
    case 'pending':
    default:
      return <span className={`${baseClasses} bg-slate-700 text-slate-300`}>Pending</span>;
  }
};

const ChevronIcon: React.FC<{ isExpanded: boolean }> = ({ isExpanded }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 transform transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);


export const ResultRow: React.FC<ResultRowProps> = ({ result, isExpanded, onToggle }) => {
  const { status, companyName, domain, website, linkedInUrl, aiResponse } = result;

  return (
    <>
      <tr className="hover:bg-slate-800 transition-colors">
        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{companyName}</td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
          <a href={website} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-400">
            {domain}
          </a>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
          {linkedInUrl ? (
            <a href={linkedInUrl} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-400">
              Profile
            </a>
          ) : (
            <span className="text-slate-500">N/A</span>
          )}
        </td>
        <td className="px-6 py-4 whitespace-nowrap"><StatusIndicator status={status} /></td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">{aiResponse?.detectedCategory || '...'}</td>
        <td className="px-6 py-4 text-sm text-slate-400 max-w-xs truncate">{aiResponse?.summary || '...'}</td>
        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
          {aiResponse && (
            <button onClick={onToggle} className="text-indigo-400 hover:text-indigo-300">
              <ChevronIcon isExpanded={isExpanded}/>
            </button>
          )}
        </td>
      </tr>
      {isExpanded && aiResponse && (
        <tr className="bg-slate-900/50">
          <td colSpan={7} className="px-6 py-4">
            <div className="bg-slate-800 p-4 rounded-md border border-slate-700">
              <h4 className="font-semibold text-sm text-white mb-2">AI Analysis Details</h4>
              <p className="text-sm text-slate-300"><strong className="text-slate-200">Evidence:</strong></p>
              <ul className="list-disc pl-5 mt-1 space-y-1">
                {aiResponse.evidence.map((ev, index) => (
                  <li key={index} className="text-sm text-slate-400 italic">"{ev}"</li>
                ))}
              </ul>
            </div>
          </td>
        </tr>
      )}
    </>
  );
};
