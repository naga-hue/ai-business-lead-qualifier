import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { SearchForm } from './components/SearchForm';
import { ResultsTable } from './components/ResultsTable';
import { EnrichmentView } from './components/EnrichmentView';
import { GoogleSearchView } from './components/GoogleSearchView';
import { startClientAnalysisStream, fetchGoogleSearchResults } from './services/geminiService';
import { SearchQuery, SearchResult, View, LogEntry } from './types';
import { LoadingOverlay } from './components/LoadingOverlay';
import { ScrapingView } from './components/ScrapingView';
import { ApiSettings } from './components/ApiSettings';
import { VercelSettings } from './components/VercelSettings';
import { Welcome } from './components/Welcome';

const App: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<SearchQuery | null>(null);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [currentView, setCurrentView] = useState<View>('welcome');
  const [error, setError] = useState<string | null>(null);
  const [processedCount, setProcessedCount] = useState(0);
  const [totalUrlCount, setTotalUrlCount] = useState(0);
  const [isFetchingUrls, setIsFetchingUrls] = useState(false);
  const isCancelledRef = useRef(false);
  const [apiKeys, setApiKeys] = useState<{ recruitly: string | null; apollo: string | null; }>({ recruitly: null, apollo: null });

  const handleGetStarted = () => {
    const recruitlyApiKey = localStorage.getItem('recruitlyApiKey');
    const apolloApiKey = localStorage.getItem('apolloApiKey');
    if (recruitlyApiKey && apolloApiKey) {
      setApiKeys({ recruitly: recruitlyApiKey, apollo: apolloApiKey });
      setCurrentView('search');
    } else {
      setCurrentView('api_settings');
    }
  };

  const handleSaveKeys = (keys: { recruitly: string; apollo: string; }) => {
    localStorage.setItem('recruitlyApiKey', keys.recruitly);
    localStorage.setItem('apolloApiKey', keys.apollo);
    setApiKeys(keys);
    setCurrentView('search');
  };

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { timestamp, message, type }]);
  }, []);

  const handleSearch = (query: SearchQuery) => {
    setError(null);
    setSearchQuery(query);
    setCurrentView('google_search');
    setLogs([]);
  };

  const handleStopAnalysis = useCallback(() => {
    isCancelledRef.current = true;
    addLog('User requested to stop the analysis.', 'info');
  }, [addLog]);

  const startAnalysis = useCallback(async (urls: string[]) => {
    if (!searchQuery) return;

    setCurrentView('results');
    setIsProcessing(true);
    setError(null);
    setProcessedCount(0);
    setTotalUrlCount(urls.length);
    setResults([]);
    setLogs([]);
    isCancelledRef.current = false;
    addLog('Analysis process initiated with live search results.');

    try {
      const handleNewData = (newResult: SearchResult) => {
        setResults(prevResults => {
          const existingIndex = prevResults.findIndex(r => r.id === newResult.id);
          if (existingIndex !== -1) {
            const updatedResults = [...prevResults];
            updatedResults[existingIndex] = newResult;
            return updatedResults;
          } else {
            return [...prevResults, newResult];
          }
        });

        if (newResult.status !== 'processing') {
          setProcessedCount(prev => prev + 1);
        }
      };
      
      await startClientAnalysisStream(searchQuery, urls, handleNewData, addLog, isCancelledRef);
      if (!isCancelledRef.current) {
        addLog('Analysis complete.', 'success');
      } else {
        addLog('Analysis stopped by user.', 'info');
      }

    } catch (err) {
      console.error("Error during client analysis stream:", err);
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred during analysis.";
      setError(errorMessage);
      addLog(`Critical Error: ${errorMessage}`, 'error');
    } finally {
      setIsProcessing(false);
    }
  }, [searchQuery, addLog]);


  const initiateBuild = useCallback(async () => {
    if (!searchQuery) {
        setError("Search query is missing.");
        return;
    }
    setIsFetchingUrls(true);
    setError(null);

    try {
        addLog("Fetching live Google search results via the built-in search proxy...");
        const urls = await fetchGoogleSearchResults(searchQuery, '/api');
        addLog(`Successfully fetched ${urls.length} unique URLs from search results.`, 'success');
        setCurrentView('scraping');
        setTimeout(() => {
            startAnalysis(urls);
        }, 2000); // Short delay to allow user to read the message
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "An unknown error occurred while fetching search results.";
        console.error("Failed to fetch search results:", err);
        setError(errorMessage);
        addLog(errorMessage, 'error');
        // Stay on the google_search view to show the error
        setCurrentView('google_search'); 
    } finally {
        setIsFetchingUrls(false);
    }
  }, [searchQuery, startAnalysis, addLog]);

  const resetSearch = () => {
    setSearchQuery(null);
    setResults([]);
    setLogs([]);
    setIsProcessing(false);
    setError(null);
    setCurrentView('search');
    setProcessedCount(0);
    setTotalUrlCount(0);
  };
  
  const yesResults = useMemo(() => results.filter(r => r.status === 'yes'), [results]);

  const googleSearchUrl = useMemo(() => {
    if (!searchQuery) return '';
    const { product, category, location } = searchQuery;
    const query = encodeURIComponent(`${product} ${category} ${location}`);
    return `https://www.google.com/search?q=${query}`;
  }, [searchQuery]);


  const renderContent = () => {
    switch (currentView) {
      case 'welcome':
        return <Welcome onGetStarted={handleGetStarted} />;
      case 'api_settings':
        return <ApiSettings onSave={handleSaveKeys} onViewVercelSettings={() => setCurrentView('vercel_settings')} />;
      case 'vercel_settings':
        return <VercelSettings onBack={() => setCurrentView('api_settings')} />;
      case 'search':
        return <SearchForm onSearch={handleSearch} />;
      case 'google_search':
        return <GoogleSearchView searchUrl={googleSearchUrl} onInitiateBuild={initiateBuild} isBuilding={isFetchingUrls} />;
      case 'scraping':
        return <ScrapingView />;
      case 'results':
        return (
          <ResultsTable
            results={results}
            logs={logs}
            isLoading={isProcessing}
            searchQuery={searchQuery}
            onReset={resetSearch}
            onViewEnrichment={() => setCurrentView('enrichment')}
            processedCount={processedCount}
            totalCount={totalUrlCount}
            onStop={handleStopAnalysis}
          />
        );
      case 'enrichment':
        return (
          <EnrichmentView
            results={yesResults}
            onBack={() => setCurrentView('results')}
          />
        );
      default:
        return <Welcome onGetStarted={handleGetStarted} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">AI Business Lead Qualifier</h1>
          <p className="mt-4 text-lg text-slate-400">Automate your lead generation with the power of AI.</p>
        </header>
        <main>
          <div className="bg-slate-800/50 rounded-xl shadow-2xl p-6 backdrop-blur-sm border border-slate-700">
             {error && (
                <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative mb-6" role="alert">
                  <strong className="font-bold">Error: </strong>
                  <span className="block sm:inline">{error}</span>
                </div>
             )}
             {renderContent()}
          </div>
        </main>
        <footer className="text-center mt-8 text-slate-500 text-sm">
          <p>Powered by Gemini API</p>
        </footer>
      </div>
    </div>
  );
};

export default App;