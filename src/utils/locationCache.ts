interface CachedLocation {
  query: string;
  results: LocationSuggestion[];
  timestamp: number;
}

interface LocationSuggestion {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
}

class LocationCache {
  private cache = new Map<string, CachedLocation>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
  private readonly MAX_CACHE_SIZE = 100;

  get(query: string): LocationSuggestion[] | null {
    const normalizedQuery = query.toLowerCase().trim();
    const cached = this.cache.get(normalizedQuery);
    
    if (!cached) return null;
    
    // Check if cache is expired
    if (Date.now() - cached.timestamp > this.CACHE_DURATION) {
      this.cache.delete(normalizedQuery);
      return null;
    }
    
    return cached.results;
  }

  set(query: string, results: LocationSuggestion[]): void {
    const normalizedQuery = query.toLowerCase().trim();
    
    // Implement LRU eviction if cache is full
    if (this.cache.size >= this.MAX_CACHE_SIZE) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    
    this.cache.set(normalizedQuery, {
      query: normalizedQuery,
      results,
      timestamp: Date.now()
    });
  }

  clear(): void {
    this.cache.clear();
  }
}

export const locationCache = new LocationCache();
export type { LocationSuggestion };