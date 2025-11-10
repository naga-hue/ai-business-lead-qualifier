export enum BusinessCategory {
  CONTRACTOR = 'Contractor',
  MANUFACTURER = 'Manufacturer',
  SUPPLIER = 'Supplier',
  WHOLESALER = 'Wholesaler',
  BUILDERS_MERCHANT = 'Builders Merchant',
  DISTRIBUTOR = 'Distributor',
  STOCKHOLDER = 'Stockholder',
}

export type SearchQuery = {
  product: string;
  category: BusinessCategory;
  location: string;
};

export type ResultStatus = 'pending' | 'processing' | 'yes' | 'no' | 'error';

export type AIResponse = {
  detectedCategory: string;
  summary: string;
  evidence: string[];
  isMatch: boolean;
};

export type SearchResult = {
  id: number;
  companyName: string;
  domain: string;
  website: string;
  linkedInUrl?: string;
  status: ResultStatus;
  simulatedText: string;
  aiResponse?: AIResponse;
  category?: BusinessCategory;
  tags?: string[];
};

export type View = 'welcome' | 'search' | 'google_search' | 'scraping' | 'results' | 'enrichment' | 'api_settings' | 'vercel_settings';


export type CrmData = {
  reference: string;
  city: string;
  region: string;
  postCode: string;
  employees: string;
};

export type ApolloData = {
  name: string;
  employeeCount: string;
  city: string;
  region: string;
  country: string;
  websiteUrl: string;
  linkedInUrl?: string;
};

export type EnrichedData = {
  crmStatus: 'found' | 'not_found' | 'error';
  crmData?: CrmData;
  apolloData?: ApolloData;
  errorMessage?: string;
};

export type LogEntry = {
  timestamp: string;
  message: string;
  type: 'info' | 'error' | 'success';
};