import { debounce } from './debounce';
import { locationCache, LocationSuggestion } from './locationCache';

interface NominatimResult {
  place_id: number;
  licence: string;
  osm_type: string;
  osm_id: number;
  boundingbox: string[];
  lat: string;
  lon: string;
  display_name: string;
  class: string;
  type: string;
  importance: number;
  icon?: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
    state?: string;
    country?: string;
    country_code?: string;
  };
}

class LocationAPI {
  private readonly baseUrl = 'https://nominatim.openstreetmap.org/search';
  private readonly requestDelay = 300;
  private abortController: AbortController | null = null;
  private requestQueue: Map<string, Promise<LocationSuggestion[]>> = new Map();
  private retryCount = 0;
  private maxRetries = 3;

  async searchLocations(query: string): Promise<LocationSuggestion[]> {
    const normalizedQuery = query.toLowerCase().trim();
    
    // Handle edge cases
    if (normalizedQuery.length < 2) {
      return [];
    }

    // Check cache first
    const cachedResults = locationCache.get(normalizedQuery);
    if (cachedResults) {
      return cachedResults;
    }
    
    // Check if request is already in progress
    const existingRequest = this.requestQueue.get(normalizedQuery);
    if (existingRequest) {
      return existingRequest;
    }

    // Create new search request
    const searchPromise = this.performSearch(normalizedQuery);
    this.requestQueue.set(normalizedQuery, searchPromise);
    
    try {
      const results = await searchPromise;
      return results;
    } finally {
      // Clean up request queue
      this.requestQueue.delete(normalizedQuery);
    }
  }

  private async performSearch(query: string): Promise<LocationSuggestion[]> {
    // Cancel previous request if still pending
    if (this.abortController) {
      this.abortController.abort();
    }

    this.abortController = new AbortController();

    try {
      const params = new URLSearchParams({
        format: 'json',
        q: query,
        limit: '8',
        addressdetails: '1',
        'accept-language': 'en',
        bounded: '0',
        dedupe: '1'
      });

      const response = await fetch(`${this.baseUrl}?${params}`, {
        signal: this.abortController.signal,
        headers: {
          'User-Agent': 'TravelChecklistApp/1.0',
          'Accept': 'application/json',
          'Cache-Control': 'public, max-age=300'
        },
        timeout: 10000 // 10 second timeout
      });

      if (!response.ok) {
        if (response.status === 429 && this.retryCount < this.maxRetries) {
          // Rate limited, retry with exponential backoff
          this.retryCount++;
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, this.retryCount) * 1000));
          return this.performSearch(query);
        }
        throw new Error(`API Error: ${response.status} - ${response.statusText}`);
      }

      const data: NominatimResult[] = await response.json();
      
      // Validate response data
      if (!Array.isArray(data)) {
        throw new Error('Invalid response format from location service');
      }
      
      const suggestions = this.processResults(data);
      
      // Cache the results
      locationCache.set(query, suggestions);
      this.retryCount = 0; // Reset retry count on success
      
      return suggestions;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return [];
      }
      
      console.error('Location API Error:', {
        query,
        error: error instanceof Error ? error.message : 'Unknown error',
        retryCount: this.retryCount
      });
      
      // Provide fallback suggestions for common cities if API fails
      if (this.retryCount >= this.maxRetries) {
        return this.getFallbackSuggestions(query);
      }
      
      throw error;
    } finally {
      this.abortController = null;
    }
  }

  private getFallbackSuggestions(query: string): LocationSuggestion[] {
    const fallbackCities = [
      { name: 'New York', country: 'United States', state: 'New York', lat: 40.7128, lon: -74.0060 },
      { name: 'London', country: 'United Kingdom', state: 'England', lat: 51.5074, lon: -0.1278 },
      { name: 'Paris', country: 'France', state: 'Île-de-France', lat: 48.8566, lon: 2.3522 },
      { name: 'Tokyo', country: 'Japan', state: 'Tokyo', lat: 35.6762, lon: 139.6503 },
      { name: 'Sydney', country: 'Australia', state: 'New South Wales', lat: -33.8688, lon: 151.2093 }
    ];
    
    return fallbackCities.filter(city => 
      city.name.toLowerCase().includes(query.toLowerCase()) ||
      city.country.toLowerCase().includes(query.toLowerCase())
    );
  }

  private processResults(data: NominatimResult[]): LocationSuggestion[] {
    const seen = new Set<string>();
    const suggestions: LocationSuggestion[] = [];

    for (const item of data) {
      // Filter for cities, towns, and other populated places
      if (!this.isValidLocation(item)) {
        continue;
      }

      const suggestion = this.createSuggestion(item);
      if (!suggestion) {
        continue;
      }

      // Avoid duplicates
      const key = `${suggestion.name}-${suggestion.country}`;
      if (seen.has(key)) {
        continue;
      }

      seen.add(key);
      suggestions.push(suggestion);

      // Limit results
      if (suggestions.length >= 6) {
        break;
      }
    }

    return suggestions;
  }

  private isValidLocation(item: NominatimResult): boolean {
    // Accept cities, towns, villages, and other populated places
    const validTypes = ['city', 'town', 'village', 'municipality', 'administrative'];
    const validClasses = ['place', 'boundary'];
    
    return (
      validClasses.includes(item.class) ||
      validTypes.includes(item.type) ||
      (item.address && (item.address.city || item.address.town || item.address.village))
    );
  }

  private createSuggestion(item: NominatimResult): LocationSuggestion | null {
    const address = item.address;
    if (!address) return null;

    const name = address.city || address.town || address.village || address.municipality;
    const country = address.country;
    const state = address.state;

    if (!name || !country) return null;

    return {
      name,
      country,
      state,
      lat: parseFloat(item.lat),
      lon: parseFloat(item.lon)
    };
  }
}

export const locationAPI = new LocationAPI();
export type { LocationSuggestion };