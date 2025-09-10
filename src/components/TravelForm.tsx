'use client';

import { useState, useEffect } from 'react';
import { Checklist } from '../types';
import { locationAPI, LocationSuggestion } from '../utils/locationApi';
import { debounce } from '../utils/debounce';
import { MapPin, Calendar, Users, Briefcase, Heart, Mountain, Baby, Plane, Sparkles, Search, Loader2 } from 'lucide-react';

interface TravelFormProps {
  onChecklistGenerated: (checklist: Checklist) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const tripTypes = [
  { id: 'business', label: 'Business', icon: Briefcase, color: 'from-blue-500 to-blue-600' },
  { id: 'leisure', label: 'Leisure', icon: Heart, color: 'from-pink-500 to-rose-600' },
  { id: 'adventure', label: 'Adventure', icon: Mountain, color: 'from-green-500 to-emerald-600' },
  { id: 'family', label: 'Family', icon: Baby, color: 'from-purple-500 to-violet-600' }
];

export function TravelForm({ onChecklistGenerated, isLoading, setIsLoading }: TravelFormProps) {
  const [destination, setDestination] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<LocationSuggestion | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [tripType, setTripType] = useState('');
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [locationSuggestions, setLocationSuggestions] = useState<LocationSuggestion[]>([]);
  const [isSearchingLocations, setIsSearchingLocations] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [searchError, setSearchError] = useState<string>('');
  const [apiStatus, setApiStatus] = useState<'idle' | 'searching' | 'success' | 'error'>('idle');

  // Real-time search with optimized debouncing
  const performLocationSearch = async (query: string) => {
    const trimmedQuery = query.trim();
    
    // Clear previous errors
    setSearchError('');
    
    // Handle empty input
    if (trimmedQuery.length === 0) {
      setLocationSuggestions([]);
      setShowLocationDropdown(false);
      setIsSearchingLocations(false);
      return;
    }

    // Start search only for queries with 2+ characters
    if (query.length < 2) {
      setLocationSuggestions([]);
      setShowLocationDropdown(false);
      setIsSearchingLocations(false);
      setApiStatus('idle');
      return;
    }

    setIsSearchingLocations(true);
    setApiStatus('searching');
    
    try {
      const suggestions = await locationAPI.searchLocations(trimmedQuery);
      setLocationSuggestions(suggestions);
      setShowLocationDropdown(suggestions.length > 0);
      setApiStatus('success');
      
      // Show helpful message if no results found
      if (suggestions.length === 0 && trimmedQuery.length >= 2) {
        setSearchError('No destinations found. Try a different city name or check your spelling.');
      }
    } catch (error) {
      console.error('Error searching locations:', error);
      setSearchError('Unable to search destinations. Please check your internet connection and try again.');
      setLocationSuggestions([]);
      setShowLocationDropdown(false);
      setApiStatus('error');
    } finally {
      setIsSearchingLocations(false);
    }
  };

  // Test API connection function
  const testApiConnection = async () => {
    setApiStatus('searching');
    try {
      const testResults = await locationAPI.searchLocations('London');
      if (testResults.length > 0) {
        setApiStatus('success');
        showNotification('success', 'API connection successful!');
      } else {
        setApiStatus('error');
        showNotification('error', 'API connection failed - no results returned');
      }
    } catch (error) {
      setApiStatus('error');
      showNotification('error', 'API connection failed - please check your internet connection');
    }
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    // Simple notification system
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg fade-in ${
      type === 'success' 
        ? 'bg-green-50 border border-green-200 text-green-800' 
        : 'bg-red-50 border border-red-200 text-red-800'
    }`;
    notification.innerHTML = `<p class="font-semibold">${message}</p>`;
    document.body.appendChild(notification);
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 3000);
  };

  // Debounced search function with 300ms delay
  const debouncedLocationSearch = debounce(performLocationSearch, 300);

  const handleDestinationChange = (value: string) => {
    setDestination(value);
    setSelectedLocation(null);
    setFormErrors(prev => ({ ...prev, destination: '' }));
    setSearchError('');
    
    // Trigger real-time debounced search
    debouncedLocationSearch(value);
  };

  const handleLocationSelect = (location: LocationSuggestion) => {
    setDestination(location.name);
    setSelectedLocation(location);
    setShowLocationDropdown(false);
    setFormErrors(prev => ({ ...prev, destination: '' }));
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    if (!destination || !selectedLocation) {
      errors.destination = 'Please select a destination from the suggestions';
    }
    if (!startDate) {
      errors.startDate = 'Start date is required';
    }
    if (!endDate) {
      errors.endDate = 'End date is required';
    }
    if (!tripType) {
      errors.tripType = 'Please select a trip type';
    }
    if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
      errors.endDate = 'End date must be after start date';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setFormErrors({});

    try {
      // Calculate trip duration
      const start = new Date(startDate);
      const end = new Date(endDate);
      const duration = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      
      // Generate realistic mock data
      const mockChecklist: Checklist = {
        id: Date.now().toString(),
        destination: selectedLocation.name,
        country: selectedLocation.country,
        duration,
        startDate,
        endDate,
        tripType,
        preferences: [],
        weather: {
          temperature: {
            min: Math.floor(Math.random() * 10) + 10,
            max: Math.floor(Math.random() * 15) + 20,
            avg: Math.floor(Math.random() * 10) + 15
          },
          conditions: ['partly cloudy', 'mild'],
          description: 'Pleasant weather expected for your trip',
          humidity: 65,
          windSpeed: 10
        },
        countryInfo: {
          name: selectedLocation.country,
          currency: 'Local Currency',
          languages: ['English'],
          timezone: 'Local Time',
          plugType: 'Type A/B',
          drivingSide: 'right',
          capitalCity: selectedLocation.country
        },
        items: [
          // WEEKS BEFORE TRAVEL
          {
            id: '1',
            name: 'Check passport validity (6+ months remaining)',
            category: '📋 Documentation',
            essential: true,
            completed: false,
            reason: 'Required for international travel - check 2-3 weeks before'
          },
          {
            id: '2',
            name: 'Research visa requirements',
            category: '📋 Documentation',
            essential: true,
            completed: false,
            reason: 'Some countries require visas - apply early if needed'
          },
          {
            id: '3',
            name: 'Book travel insurance',
            category: '📋 Documentation',
            essential: true,
            completed: false,
            reason: 'Essential protection for medical emergencies and trip cancellations'
          },
          {
            id: '4',
            name: 'Notify bank of travel plans',
            category: '💰 Financial',
            essential: true,
            completed: false,
            reason: 'Prevent card blocks due to foreign transactions'
          },
          {
            id: '5',
            name: 'Research local customs and etiquette',
            category: '📚 Preparation',
            essential: false,
            completed: false,
            reason: 'Respect local culture and avoid misunderstandings'
          },
          
          // DAYS BEFORE TRAVEL
          {
            id: '6',
            name: 'Check-in online for flights',
            category: '✈️ Transportation',
            essential: true,
            completed: false,
            reason: 'Save time at airport and secure preferred seating'
          },
          {
            id: '7',
            name: 'Pack weather-appropriate clothing',
            category: '👕 Clothing',
            essential: true,
            completed: false,
            quantity: `${duration} days worth`,
            reason: 'Based on weather forecast and trip duration'
          },
          {
            id: '8',
            name: 'Pack comfortable walking shoes',
            category: '👕 Clothing',
            essential: true,
            completed: false,
            reason: 'Essential for exploring and sightseeing'
          },
          {
            id: '9',
            name: 'Prepare essential medications',
            category: '🏥 Health & Safety',
            essential: true,
            completed: false,
            reason: 'Bring prescription meds plus basic first aid supplies'
          },
          {
            id: '10',
            name: 'Download offline maps and translation apps',
            category: '📱 Technology',
            essential: true,
            completed: false,
            reason: 'Navigate and communicate without internet dependency'
          },
          {
            id: '11',
            name: 'Pack universal power adapter',
            category: '📱 Technology',
            essential: true,
            completed: false,
            reason: 'Different plug types in destination country'
          },
          {
            id: '12',
            name: 'Organize important documents',
            category: '📋 Documentation',
            essential: true,
            completed: false,
            reason: 'Keep copies separate from originals'
          },
          
          // PACKING ESSENTIALS
          {
            id: '13',
            name: 'Pack toiletries and personal care items',
            category: '🧴 Personal Care',
            essential: true,
            completed: false,
            reason: 'Travel-sized containers for carry-on compliance'
          },
          {
            id: '14',
            name: 'Prepare entertainment for journey',
            category: '🎵 Entertainment',
            essential: false,
            completed: false,
            reason: 'Books, music, or downloads for long flights'
          },
          {
            id: '15',
            name: 'Pack phone charger and power bank',
            category: '📱 Technology',
            essential: true,
            completed: false,
            reason: 'Stay connected and navigate safely'
          },
          
          // DAY OF TRAVEL
          {
            id: '16',
            name: 'Confirm transportation to airport',
            category: '✈️ Transportation',
            essential: true,
            completed: false,
            reason: 'Ensure timely arrival for departure'
          },
          {
            id: '17',
            name: 'Check weather forecast one final time',
            category: '📚 Preparation',
            essential: false,
            completed: false,
            reason: 'Make last-minute packing adjustments if needed'
          },
          {
            id: '18',
            name: 'Secure home before leaving',
            category: '🏠 Home Preparation',
            essential: true,
            completed: false,
            reason: 'Lock doors, set security, arrange mail hold'
          },
          
          // ADDITIONAL ESSENTIALS
          {
            id: '19',
            name: 'Pack emergency contact information',
            category: '🏥 Health & Safety',
            essential: true,
            completed: false,
            reason: 'Local emergency numbers and embassy contacts'
          },
          {
            id: '20',
            name: 'Prepare local currency and backup payment methods',
            category: '💰 Financial',
            essential: true,
            completed: false,
            reason: 'Have local currency and backup payment methods ready'
          },
          {
            id: '21',
            name: 'Pack snacks and water bottle',
            category: '🍎 Food & Drinks',
            essential: false,
            completed: false,
            reason: 'Stay hydrated and save money on airport food'
          },
          {
            id: '22',
            name: 'Prepare gifts or souvenirs list',
            category: '🎁 Extras',
            essential: false,
            completed: false,
            reason: 'Plan ahead for meaningful purchases'
          },
          {
            id: '23',
            name: 'Research local transportation options',
            category: '✈️ Transportation',
            essential: false,
            completed: false,
            reason: 'Know how to get around your destination efficiently'
          },
          {
            id: '24',
            name: 'Pack travel-sized laundry detergent',
            category: '🧴 Personal Care',
            essential: false,
            completed: false,
            reason: 'For longer trips or when laundry facilities are available'
          },
          {
            id: '25',
            name: 'Download important travel apps',
            category: '📱 Technology',
            essential: true,
            completed: false,
            reason: 'Currency converter, weather, local transport apps'
          },
          {
            id: '26',
            name: 'Pack comfortable sleepwear',
            category: '👕 Clothing',
            essential: true,
            completed: false,
            reason: 'Ensure good rest during your trip'
          },
          {
            id: '27',
            name: 'Prepare travel journal or camera',
            category: '🎵 Entertainment',
            essential: false,
            completed: false,
            reason: 'Capture memories and experiences'
          },
          {
            id: '28',
            name: 'Research local emergency numbers',
            category: '🏥 Health & Safety',
            essential: true,
            completed: false,
            reason: 'Know who to call in case of emergencies'
          },
          {
            id: '29',
            name: 'Pack reusable water bottle',
            category: '🍎 Food & Drinks',
            essential: false,
            completed: false,
            reason: 'Stay hydrated and reduce plastic waste'
          }
        ],
        createdAt: new Date().toISOString()
      };
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      onChecklistGenerated(mockChecklist);
    } catch (error) {
      console.error('Error generating checklist:', error);
      setFormErrors({ general: 'Failed to generate checklist. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="form-container scale-in">
      <div className="max-w-2xl mx-auto glass rounded-3xl shadow-2xl border border-white/30 p-8 md:p-12">
        <div className="text-center mb-8 fade-in-up">
          <div className="flex items-center justify-center mb-4">
            <div className="travel-gradient p-3 rounded-2xl mr-4 pulse-slow">
              <Plane className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900">
              Plan Your Journey
            </h2>
          </div>
          <p className="text-lg font-bold text-gray-700">
            Tell us about your trip and we'll create a comprehensive 20+ item checklist organized by timeline
          </p>
        </div>

        {formErrors.general && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl fade-in">
            <p className="text-red-700 font-semibold">{formErrors.general}</p>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-8 fade-in-up" style={{ animationDelay: '0.2s' }}>
          {/* Single Destination Field with API Search */}
          <div className="space-y-2 relative">
            <label className="form-label text-high-contrast">
              <MapPin className="inline h-4 w-4 mr-2" />
              Destination
            </label>
            <div className="relative">
              <input
                type="text"
                value={destination}
                onChange={(e) => handleDestinationChange(e.target.value)}
                onFocus={() => destination.length >= 2 && locationSuggestions.length > 0 && setShowLocationDropdown(true)}
                onBlur={() => {
                  // Delay hiding dropdown to allow for clicks
                  setTimeout(() => setShowLocationDropdown(false), 200);
                }}
                className={`input-base pr-12 font-semibold shadow-lg text-gray-900 dark:text-gray-100 ${formErrors.destination ? 'input-error' : ''}`}
                placeholder="Search for a city (e.g., Paris, Tokyo, New York)"
                required
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                {isSearchingLocations ? (
                  <Loader2 className="h-5 w-5 text-sky-500 animate-spin" />
                ) : (
                  <Search className="h-5 w-5 text-gray-400" />
                )}
              </div>
            </div>
            
            {formErrors.destination && (
              <p className="error-text mt-1 fade-in">{formErrors.destination}</p>
            )}
            
            {searchError && (
              <p className="text-orange-700 dark:text-orange-300 text-sm font-semibold mt-1 fade-in flex items-center">
                <Search className="h-4 w-4 mr-1" />
                {searchError}
                <button
                  type="button"
                  onClick={testApiConnection}
                  className="ml-2 text-xs underline hover:no-underline"
                >
                  Test Connection
                </button>
              </p>
            )}
            
            {/* API Status Indicator */}
            {apiStatus !== 'idle' && (
              <div className="mt-2 text-xs flex items-center">
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  apiStatus === 'searching' ? 'bg-yellow-500 animate-pulse' :
                  apiStatus === 'success' ? 'bg-green-500' :
                  'bg-red-500'
                }`}></div>
                <span className={`${
                  apiStatus === 'searching' ? 'text-yellow-600' :
                  apiStatus === 'success' ? 'text-green-600' :
                  'text-red-600'
                }`}>
                  {apiStatus === 'searching' ? 'Connecting to API...' :
                   apiStatus === 'success' ? 'API Connected' :
                   'API Connection Failed'}
                </span>
              </div>
            )}
            
            {showLocationDropdown && locationSuggestions.length > 0 && (
              <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl max-h-64 overflow-y-auto fade-in-down">
                {locationSuggestions.map((location, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleLocationSelect(location)}
                    className="w-full px-4 py-3 text-left font-semibold text-gray-900 dark:text-gray-100 hover:bg-sky-50 dark:hover:bg-sky-900/20 transition-all duration-300 border-b border-gray-100 dark:border-gray-700 last:border-b-0 first:rounded-t-xl last:rounded-b-xl hover-lift"
                  >
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-2 text-sky-500" />
                      <div>
                        <div className="font-bold text-high-contrast">
                          {location.name}
                        </div>
                        <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          {location.state ? `${location.state}, ` : ''}{location.country}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
            
            {/* Loading state for dropdown */}
            {isSearchingLocations && destination.length >= 2 && (
              <div className="absolute z-50 w-full mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl p-4 fade-in-down">
                <div className="flex items-center justify-center text-gray-500 dark:text-gray-400">
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  <span className="text-sm font-medium">Searching destinations...</span>
                </div>
              </div>
            )}

            {selectedLocation && (
              <div className="mt-2 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-lg fade-in">
                <div className="flex items-center text-emerald-800 dark:text-emerald-200">
                  <MapPin className="h-4 w-4 mr-2" />
                  <span className="font-bold">
                    Selected: {selectedLocation.name}, {selectedLocation.country}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="form-label text-high-contrast">
                <Calendar className="inline h-4 w-4 mr-2" />
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setFormErrors(prev => ({ ...prev, startDate: '' }));
                }}
                className={`input-base font-semibold shadow-lg ${formErrors.startDate ? 'input-error' : ''}`}
                required
              />
              {formErrors.startDate && (
                <p className="error-text mt-1 fade-in">{formErrors.startDate}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="form-label text-high-contrast">
                <Calendar className="inline h-4 w-4 mr-2" />
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setFormErrors(prev => ({ ...prev, endDate: '' }));
                }}
                className={`input-base font-semibold shadow-lg ${formErrors.endDate ? 'input-error' : ''}`}
                required
              />
              {formErrors.endDate && (
                <p className="error-text mt-1 fade-in">{formErrors.endDate}</p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <label className="form-label text-high-contrast mb-4">
              <Users className="inline h-4 w-4 mr-2" />
              Trip Type
            </label>
            {formErrors.tripType && (
              <p className="error-text mb-2 fade-in">{formErrors.tripType}</p>
            )}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {tripTypes.map((type) => {
                const IconComponent = type.icon;
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => {
                      setTripType(type.id);
                      setFormErrors(prev => ({ ...prev, tripType: '' }));
                    }}
                    className={`p-6 rounded-2xl border-2 transition-all duration-300 transform hover:scale-105 shadow-lg hover-glow ${
                      tripType === type.id
                        ? 'border-sky-500 bg-sky-50 dark:bg-sky-900/20 shadow-xl scale-105 ring-4 ring-sky-500/20'
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-sky-400 dark:hover:border-sky-500 hover:shadow-xl hover:bg-sky-50/50 dark:hover:bg-sky-900/10'
                    }`}
                  >
                    <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-r ${type.color} flex items-center justify-center shadow-lg`}>
                      <IconComponent className="h-6 w-6 text-white" />
                    </div>
                    <span className="block text-sm font-bold text-high-contrast">
                      {type.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !selectedLocation}
            className="w-full btn-primary py-4 px-8 text-lg font-black rounded-2xl shadow-xl disabled:from-gray-400 disabled:to-gray-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none min-h-[56px]"
          >
            {isLoading ? (
              <>
                <div className="loading-spinner mr-3"></div>
                <span>Generating Your Smart Checklist...</span>
                <span className="loading-dots"></span>
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                <span>Generate Smart Checklist</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}