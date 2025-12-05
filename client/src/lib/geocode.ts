export interface GeocodeResult {
  latitude: number;
  longitude: number;
  displayName: string;
}

// Rate limiting: Nominatim requires max 1 request per second
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1000; // 1 second

async function waitForRateLimit() {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await new Promise(resolve => 
      setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest)
    );
  }
  
  lastRequestTime = Date.now();
}

async function fetchFromNominatim(query: string, limit: number = 5): Promise<any[]> {
  await waitForRateLimit();
  
  const encodedQuery = encodeURIComponent(query);
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodedQuery}&limit=${limit}&addressdetails=1`;
  
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'ConstructionProgressViewer/1.0 (contact@example.com)',
        'Accept-Language': 'en-US,en;q=0.9',
      }
    });

    if (!response.ok) {
      if (response.status === 429) {
        // Rate limited - wait longer and retry once
        await new Promise(resolve => setTimeout(resolve, 2000));
        const retryResponse = await fetch(url, {
          headers: {
            'User-Agent': 'ConstructionProgressViewer/1.0 (contact@example.com)',
            'Accept-Language': 'en-US,en;q=0.9',
          }
        });
        
        if (!retryResponse.ok) {
          throw new Error(`Geocoding request failed: ${retryResponse.status}`);
        }
        return await retryResponse.json();
      }
      throw new Error(`Geocoding request failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Geocoding error:', error);
    throw error;
  }
}

/**
 * Search for addresses with autocomplete - returns multiple results
 */
export async function searchAddresses(query: string): Promise<GeocodeResult[]> {
  if (!query || query.trim().length < 3) {
    return [];
  }

  try {
    const data = await fetchFromNominatim(query, 5);
    
    return data.map((result: any) => ({
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
      displayName: result.display_name,
    }));
  } catch (error) {
    console.error('Address search error:', error);
    return [];
  }
}

/**
 * Geocode a single address - returns the best match or null
 */
export async function geocodeAddress(address: string): Promise<GeocodeResult | null> {
  if (!address || address.trim().length === 0) {
    return null;
  }

  try {
    const data = await fetchFromNominatim(address, 1);
    
    if (data.length === 0) {
      return null;
    }

    const result = data[0];
    return {
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
      displayName: result.display_name,
    };
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}
