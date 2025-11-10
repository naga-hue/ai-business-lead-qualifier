export const config = {
  runtime: 'edge',
};

export default async function handler(request: Request) {
  const { searchParams } = new URL(request.url);
  const searchTerm = searchParams.get('q');
  const apiKey = process.env.SERPAPI_KEY;

  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
  
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers });
  }

  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'The SERPAPI_KEY environment variable is not set on the server.' }), {
      status: 500,
      headers,
    });
  }

  if (!searchTerm) {
    return new Response(JSON.stringify({ error: 'Search term parameter "q" is required.' }), {
      status: 400,
      headers,
    });
  }

  const searchUrl = `https://serpapi.com/search.json?q=${encodeURIComponent(searchTerm)}&api_key=${apiKey}&num=100&engine=google`;

  try {
    const serpApiResponse = await fetch(searchUrl);
    const data = await serpApiResponse.json();
    
    if (!serpApiResponse.ok) {
        return new Response(JSON.stringify({ error: 'SerpApi request failed.', details: data }), {
          status: serpApiResponse.status,
          headers,
        });
    }
    
    return new Response(JSON.stringify(data), {
      status: 200,
      headers,
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: 'An unexpected error occurred while fetching from SerpApi.', details: error.message }), {
      status: 500,
      headers,
    });
  }
}
