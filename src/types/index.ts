export interface TravelFormData {
  destination: string;
  country: string;
  startDate: string;
  endDate: string;
  tripType: 'business' | 'leisure' | 'adventure' | 'family';
  preferences: string[];
}

export interface WeatherData {
  temperature: {
    min: number;
    max: number;
    avg: number;
  };
  conditions: string[];
  description: string;
  humidity: number;
  windSpeed: number;
}

export interface CountryInfo {
  name: string;
  currency: string;
  languages: string[];
  timezone: string;
  plugType: string;
  drivingSide: string;
  capitalCity: string;
}

export interface ChecklistItem {
  id: string;
  name: string;
  category: string;
  essential: boolean;
  completed: boolean;
  quantity?: string;
  reason?: string;
}

export interface Checklist {
  id: string;
  destination: string;
  country: string;
  duration: number;
  startDate: string;
  endDate: string;
  tripType: string;
  preferences: string[];
  weather: WeatherData;
  countryInfo: CountryInfo;
  items: ChecklistItem[];
  createdAt: string;
}

export interface Country {
  name: {
    common: string;
    official: string;
  };
  cca2: string;
  capital?: string[];
  currencies?: Record<string, { name: string; symbol: string }>;
  languages?: Record<string, string>;
  timezones?: string[];
}