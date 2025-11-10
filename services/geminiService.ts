import { Readability } from '@mozilla/readability';
import { AIResponse, SearchQuery, SearchResult, ResultStatus, LogEntry } from '../types';


/**
 * Fetches live Google search results by calling a user-provided, self-hosted proxy.
 * This proxy is responsible for securely calling the SerpApi service.
 * @param query The user's search query.
 * @param proxyUrl The URL of the user's self-hosted proxy server.
 * @returns A promise that resolves to an array of unique website URLs.
 */
export const fetchGoogleSearchResults = async (query: SearchQuery, proxyUrl: string): Promise<string[]> => {
    const { product, category, location } = query;
    const searchTerm = `${product} ${category} in ${location}`;
    
    // Construct the URL to call the user's proxy.
    const url = new URL(proxyUrl, window.location.origin);
    url.searchParams.append('q', searchTerm);

    const response = await fetch(url.toString());
    
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch from your proxy server: ${response.status} ${response.statusText}. Response: ${errorText}`);
    }

    let searchData;
    try {
        searchData = await response.json();
    } catch (e) {
        const responseText = await response.text();
        throw new Error(`Could not parse JSON from your proxy's response. Raw response: ${responseText}`);
    }

    if (searchData.error) {
        throw new Error(`Your proxy returned an error (likely from SerpApi): ${searchData.error}`);
    }
    
    if (!searchData.organic_results || searchData.organic_results.length === 0) {
        throw new Error("No organic search results found. Check your proxy server logs and SerpApi key.");
    }

    // Extract, clean, and deduplicate URLs
    const urls = new Set<string>();
    for (const result of searchData.organic_results) {
        if (result.link && typeof result.link === 'string') {
            try {
                const url = new URL(result.link);
                const hostname = url.hostname.toLowerCase();
                if (!hostname.includes('google.com') && !hostname.includes('facebook.com') && !hostname.includes('linkedin.com') && !hostname.includes('twitter.com') && !hostname.includes('youtube.com') && !hostname.includes('checkatrade.com') && !hostname.includes('yell.com') && !hostname.includes('trustpilot.com')) {
                    urls.add(result.link);
                }
            } catch (e) {
                // Ignore invalid URLs
            }
        }
    }

    return Array.from(urls);
};


/**
 * Fetches the live HTML content of a URL via a CORS proxy,
 * then cleans it to extract readable text.
 * @param url The URL to fetch.
 * @returns The cleaned text content of the website's body.
 */
const fetchAndCleanWebsiteText = async (url: string): Promise<string> => {
    const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15-second timeout

    try {
        const response = await fetch(proxyUrl, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
        }

        const html = await response.text();
        
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const reader = new Readability(doc);
        const article = reader.parse();
        
        const cleanText = article?.textContent || doc.body.textContent || "";
        
        return cleanText.replace(/\s+/g, ' ').trim().substring(0, 15000);

    } catch (error) {
        clearTimeout(timeoutId);
        if (error instanceof Error && error.name === 'AbortError') {
            throw new Error("Request timed out after 15 seconds.");
        }
        throw error;
    }
};



const classifyWebsiteWithGemini = async (websiteText: string, query: SearchQuery): Promise<AIResponse> => {
  const response = await fetch('/api/classify', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ websiteText, query }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || `Server responded with ${response.status}`);
  }

  return response.json();
};


export const startClientAnalysisStream = async (
  query: SearchQuery,
  urls: string[],
  onData: (data: SearchResult) => void,
  addLog: (message: string, type?: LogEntry['type']) => void,
  isCancelledRef: { current: boolean }
): Promise<void> => {

  let idCounter = 0;
  addLog(`Beginning analysis of ${urls.length} websites.`);

  for (const url of urls) {
    if (isCancelledRef.current) {
      console.log("Analysis cancelled by user.");
      break; 
    }
      
    const id = idCounter++;
    let result: SearchResult | null = null;
    try {
      addLog(`[${id + 1}/${urls.length}] Processing URL: ${url}`);
      const domain = new URL(url).hostname.replace('www.', '');
      const companyName = domain.split('.')[0].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      const processingResult: SearchResult = {
        id: id,
        companyName: companyName,
        domain: domain,
        website: url,
        status: 'processing',
        simulatedText: '',
      };
      onData(processingResult);
      result = processingResult;

      addLog(`Fetching live website content for ${domain}...`);
      const websiteText = await fetchAndCleanWebsiteText(url);
      
      if (!websiteText) {
          throw new Error("Could not extract any readable text from the website.");
      }

      addLog(`Calling backend for AI analysis...`);
      const aiResponse = await classifyWebsiteWithGemini(websiteText, query);

      if (isCancelledRef.current) break;

      if (!aiResponse) {
          throw new Error("Failed to get AI response from backend.");
      }

      const isMatch = aiResponse.isMatch && aiResponse.detectedCategory.toLowerCase() === query.category.toLowerCase();
      const finalStatus: ResultStatus = isMatch ? 'yes' : 'no';
      addLog(`Successfully classified ${domain}. Status: ${finalStatus}`, 'success');

      const finalResult: SearchResult = {
        ...processingResult,
        status: finalStatus,
        aiResponse: aiResponse,
        simulatedText: websiteText,
      };
      onData(finalResult);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown processing error.';
      console.error(`Failed to process ${url}:`, errorMessage);
      addLog(`Failed to process ${url}: ${errorMessage}`, 'error');

      if (result) {
        onData({
          ...result,
          status: 'error',
          aiResponse: {
            detectedCategory: 'Error',
            summary: errorMessage,
            evidence: [],
            isMatch: false,
          }
        });
      }
    }
    await new Promise(resolve => setTimeout(resolve, 1000)); // Shortened delay
  }
};