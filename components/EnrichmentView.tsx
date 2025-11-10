import React, { useState } from 'react';
import { SearchResult, EnrichedData, CrmData } from '../types';

interface EnrichmentRowProps {
  result: SearchResult;
}

type EnrichmentStatus = 'idle' | 'checking_crm' | 'enriching' | 'crm_found' | 'enriched' | 'crm_error' | 'enrich_error';

const StatusDisplay: React.FC<{ status: EnrichmentStatus, data?: EnrichedData | null }> = ({ status, data }) => {
    switch (status) {
        case 'checking_crm':
            return <span className="text-sky-400 animate-pulse">Checking CRM...</span>;
        case 'enriching':
            return <span className="text-purple-400 animate-pulse">Enriching...</span>;
        case 'crm_found':
            return <span className="text-green-400">✓ Found in CRM ({data?.crmData?.reference})</span>;
        case 'enriched':
            return <span className="text-purple-400">✓ Enriched with Apollo</span>;
        case 'crm_error':
            return <span className="text-red-400" title={data?.errorMessage}>✗ CRM Check Failed</span>;
        case 'enrich_error':
            return <span className="text-red-400" title={data?.errorMessage}>✗ Enrichment Failed</span>;
        case 'idle':
        default:
            return <span className="text-slate-500">Pending Action</span>;
    }
};

const EnrichmentRow: React.FC<EnrichmentRowProps> = ({ result }) => {
    const [status, setStatus] = useState<EnrichmentStatus>('idle');
    const [data, setData] = useState<EnrichedData | null>(null);

    const handleCheckCRM = async () => {
        setStatus('checking_crm');
        const recruitlyApiKey = localStorage.getItem('recruitlyApiKey');
        if (!recruitlyApiKey) {
            setData({ crmStatus: 'error', errorMessage: 'Recruitly API Key not found.' });
            setStatus('crm_error');
            return;
        }

        try {
            const apiUrl = `https://api.recruitly.io/api/v2/companies?website=${result.domain}`;
            const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(apiUrl)}`;
            
            const response = await fetch(proxyUrl, {
                headers: {
                    'Authorization': `Bearer ${recruitlyApiKey}`
                }
            });

            if (!response.ok) {
                throw new Error(`Recruitly API error: ${response.statusText}`);
            }

            const responseData = await response.json();

            if (responseData && responseData.data && responseData.data.length > 0) {
                const company = responseData.data[0];
                const crmData: CrmData = {
                    reference: company.id || 'N/A',
                    city: company.addresses?.[0]?.city || 'N/A',
                    region: company.addresses?.[0]?.state || 'N/A',
                    postCode: company.addresses?.[0]?.postal_code || 'N/A',
                    employees: company.employees || 'N/A',
                };
                setData({ crmStatus: 'found', crmData });
                setStatus('crm_found');
            } else {
                setData({ crmStatus: 'not_found' });
                setStatus('idle');
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
            setData({ crmStatus: 'error', errorMessage });
            setStatus('crm_error');
        }
    };
    
    const handleEnrich = async () => {
        setStatus('enriching');
        const apolloApiKey = localStorage.getItem('apolloApiKey');
        if (!apolloApiKey) {
            setData(prev => ({ ...prev, crmStatus: 'not_found', errorMessage: 'Apollo.io API Key not found.' }));
            setStatus('enrich_error');
            return;
        }

        try {
            const apiUrl = `https://api.apollo.io/v2/companies/enrich?domain=${result.domain}`;
            const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(apiUrl)}`;

            const response = await fetch(proxyUrl, {
                headers: {
                    'X-Api-Key': apolloApiKey,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`Apollo API error: ${response.statusText}`);
            }

            const responseData = await response.json();
            const company = responseData.company;

            if (company) {
                const apolloData = {
                    name: company.name || result.companyName,
                    employeeCount: company.estimated_num_employees || 'N/A',
                    city: company.city || 'N/A',
                    region: company.state || 'N/A',
                    country: company.country || 'N/A',
                    websiteUrl: company.website_url || result.website,
                    linkedInUrl: company.linkedin_url || result.linkedInUrl
                };
                setData(prev => ({ ...prev, crmStatus: 'not_found', apolloData }));
                setStatus('enriched');
            } else {
                 throw new Error('No company data returned from Apollo.');
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
            setData(prev => ({ ...prev, crmStatus: 'not_found', errorMessage }));
            setStatus('enrich_error');
        }
    };

    return (
        <tr className="bg-slate-800 hover:bg-slate-800/50 transition-colors">
            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{result.companyName}</td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                <a href={result.website} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-400">{result.domain}</a>
            </td>
            <td className="px-6 py-4 text-sm text-slate-400 max-w-sm truncate" title={result.aiResponse?.summary}>{result.aiResponse?.summary}</td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                <StatusDisplay status={status} data={data}/>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                {status === 'idle' && data?.crmStatus !== 'found' && (
                    <button onClick={handleCheckCRM} className="px-3 py-1 text-xs bg-sky-600 hover:bg-sky-700 rounded-md transition-colors disabled:opacity-50" disabled={status !== 'idle'}>
                        Check CRM
                    </button>
                )}
                {status === 'idle' && data?.crmStatus === 'not_found' && (
                     <button onClick={handleEnrich} className="px-3 py-1 text-xs bg-purple-600 hover:bg-purple-700 rounded-md transition-colors disabled:opacity-50" disabled={status !== 'idle'}>
                        Enrich
                    </button>
                )}
                 {status === 'enriched' && (
                     <button className="px-3 py-1 text-xs bg-green-600 hover:bg-green-700 rounded-md transition-colors">
                        Import
                    </button>
                )}
            </td>
        </tr>
    );
};

interface EnrichmentViewProps {
  results: SearchResult[];
  onBack: () => void;
}

export const EnrichmentView: React.FC<EnrichmentViewProps> = ({ results, onBack }) => {
    
    const exportToCSV = () => {
        const headers = ["Company Name", "Website", "LinkedIn URL", "Detected Category", "Summary"];
        const rows = results.map(r => [
            `"${r.companyName.replace(/"/g, '""')}"`,
            r.website,
            r.linkedInUrl || 'N/A',
            r.aiResponse?.detectedCategory || 'N/A',
            `"${r.aiResponse?.summary.replace(/"/g, '""') || 'N/A'}"`
        ]);

        const csvContent = "data:text/csv;charset=utf-8," 
            + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "qualified_leads.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-semibold text-white">Enrich Qualified Leads</h2>
                    <p className="text-slate-400 mt-1">{results.length} companies to process</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={onBack} className="px-4 py-2 text-sm font-medium bg-slate-700 hover:bg-slate-600 rounded-md transition-colors">
                        ← Back to Results
                    </button>
                    <button onClick={exportToCSV} className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors">
                        Export All to CSV
                    </button>
                </div>
            </div>
            
            {results.length > 0 ? (
                 <div className="overflow-x-auto bg-slate-800/50 rounded-lg border border-slate-700">
                    <table className="min-w-full divide-y divide-slate-700">
                        <thead className="bg-slate-800">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Company</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Website</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Summary</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Status</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {results.map(result => (
                               <EnrichmentRow key={result.id} result={result} />
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-12 bg-slate-800/50 rounded-lg border border-slate-700">
                    <h3 className="text-lg font-medium text-white">No Qualified Leads</h3>
                    <p className="mt-2 text-slate-400">Your search did not yield any qualified leads. Try a different search.</p>
                </div>
            )}
           
        </div>
    );
};