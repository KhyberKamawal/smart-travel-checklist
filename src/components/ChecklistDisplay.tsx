import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Download, 
  Share2, 
  Plus, 
  Check, 
  Shirt, 
  FileText, 
  Smartphone, 
  Heart, 
  Gift,
  Sun,
  Cloud,
  CloudRain,
  MapPin,
  Calendar,
  Thermometer,
  Clock,
  Users,
  BookmarkPlus,
  BookmarkCheck,
  Plane
} from 'lucide-react';
import { format } from 'date-fns';
import { Checklist, ChecklistItem } from '../types';

interface ChecklistDisplayProps {
  checklist: Checklist;
  onNewSearch: () => void;
}

interface SavedListsStorage {
  lists: Checklist[];
  favorites: string[];
}
const categoryIcons = {
  '📋 Documentation': FileText,
  '👕 Clothing': Shirt,
  '📱 Technology': Smartphone,
  '🏥 Health & Safety': Heart,
  '💰 Financial': Heart,
  '📚 Preparation': FileText,
  '✈️ Transportation': Plane,
  '🧴 Personal Care': Heart,
  '🎵 Entertainment': Smartphone,
  '🍎 Food & Drinks': Gift,
  '🏠 Home Preparation': Heart,
  '🎁 Extras': Gift,
};

const getWeatherIcon = (conditions: string[]) => {
  if (conditions.some(c => c.toLowerCase().includes('rain'))) return CloudRain;
  if (conditions.some(c => c.toLowerCase().includes('cloud'))) return Cloud;
  return Sun;
};

export function ChecklistDisplay({ checklist, onNewSearch }: ChecklistDisplayProps) {
  const [items, setItems] = useState<ChecklistItem[]>(checklist.items);
  const [customItem, setCustomItem] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Extras');
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Check if list is already saved
  React.useEffect(() => {
    checkIfSaved();
  }, [checklist.id]);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };
  const checkIfSaved = () => {
    try {
      const stored = localStorage.getItem('travelcheck-saved-lists');
      if (stored) {
        const data: SavedListsStorage = JSON.parse(stored);
        const isAlreadySaved = data.lists.some(list => list.id === checklist.id);
        setIsSaved(isAlreadySaved);
      }
    } catch (error) {
      console.error('Error checking saved status:', error);
    }
  };

  const saveList = () => {
    setIsSaving(true);
    try {
      const stored = localStorage.getItem('travelcheck-saved-lists');
      let data: SavedListsStorage = { lists: [], favorites: [] };
      
      if (stored) {
        data = JSON.parse(stored);
      }

      // Create updated checklist with current items state
      const updatedChecklist: Checklist = {
        ...checklist,
        items: items,
      };

      // Check if already exists and update, or add new
      const existingIndex = data.lists.findIndex(list => list.id === checklist.id);
      if (existingIndex >= 0) {
        data.lists[existingIndex] = updatedChecklist;
        showNotification('success', 'List updated successfully!');
      } else {
        data.lists.push(updatedChecklist);
        showNotification('success', 'List saved successfully!');
      }

      localStorage.setItem('travelcheck-saved-lists', JSON.stringify(data));
      setIsSaved(true);
      
      // Show success feedback
      setTimeout(() => setIsSaving(false), 500);
    } catch (error) {
      console.error('Error saving list:', error);
      showNotification('error', 'Failed to save list. Please try again.');
      setIsSaving(false);
    }
  };
  const toggleItem = (itemId: string) => {
    setItems(prevItems =>
      prevItems.map(item =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const addCustomItem = () => {
    if (!customItem.trim()) return;

    const newItem: ChecklistItem = {
      id: Date.now().toString(),
      name: customItem,
      category: selectedCategory,
      essential: false,
      completed: false,
    };

    setItems(prevItems => [...prevItems, newItem]);
    setCustomItem('');
    showNotification('success', 'Custom item added!');
  };

  const removeItem = (itemId: string) => {
    setItems(prevItems => prevItems.filter(item => item.id !== itemId));
    showNotification('success', 'Item removed!');
  };

  const completedCount = items.filter(item => item.completed).length;
  const totalCount = items.length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, ChecklistItem[]>);

  const categories = Object.keys(categoryIcons);
  const WeatherIcon = getWeatherIcon(checklist.weather.conditions);

  const handleDownloadPDF = () => {
    setIsDownloading(true);
    try {
      // Import the PDF generator utility
      import('../utils/pdfGenerator').then(({ generatePDF }) => {
        generatePDF(checklist, items);
        showNotification('success', 'PDF downloaded successfully!');
        setIsDownloading(false);
      }).catch(error => {
        console.error('Error loading PDF generator:', error);
        showNotification('error', 'Failed to download PDF. Please try again.');
        setIsDownloading(false);
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      showNotification('error', 'Failed to download PDF. Please try again.');
      setIsDownloading(false);
    }
  };

  const handleShare = async () => {
    setIsSharing(true);
    const shareText = `Check out my travel checklist for ${checklist.destination}! Generated with Smart Travel Checklist Generator.`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Travel Checklist - ${checklist.destination}`,
          text: shareText,
          url: window.location.href,
        });
        showNotification('success', 'Checklist shared successfully!');
      } catch (error) {
        console.log('Error sharing:', error);
        showNotification('error', 'Failed to share checklist.');
        setIsSharing(false);
      }
    } else {
      // Fallback to copying to clipboard
      try {
        await navigator.clipboard.writeText(shareText);
        showNotification('success', 'Checklist details copied to clipboard!');
      } catch (error) {
        showNotification('error', 'Failed to copy to clipboard.');
      }
    }
    setIsSharing(false);
  };

  return (
    <div className="max-w-7xl mx-auto fade-in-up">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg fade-in ${
          notification.type === 'success' 
            ? 'bg-green-50 border border-green-200 text-green-800' 
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          <p className="font-semibold">{notification.message}</p>
        </div>
      )}

      {/* Header */}
      <div className="category-card rounded-2xl shadow-xl p-8 mb-8 slide-in-left">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <button
              onClick={onNewSearch}
              className="btn-ghost mb-4 hover-lift"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Search
              New Search
            </button>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {checklist.destination}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-gray-900 dark:text-gray-100">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                {format(new Date(checklist.startDate), 'MMM dd')} - {format(new Date(checklist.endDate), 'MMM dd')}
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                {checklist.duration} day{checklist.duration > 1 ? 's' : ''}
              </div>
              <div className="flex items-center">
                <Users className="h-4 w-4 mr-1" />
                {checklist.tripType.charAt(0).toUpperCase() + checklist.tripType.slice(1)} Trip
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={saveList}
              disabled={isSaving || isSaved}
              className={`btn-base font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${
                isSaved 
                  ? 'bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800' 
                  : 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white'
              }`}
            >
              {isSaving ? (
                <>
                  <div className="loading-spinner mr-3"></div>
                  Saving...
                </>
              ) : isSaved ? (
                <>
                  <BookmarkCheck className="h-5 w-5 mr-3" />
                  Saved
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-5 w-5 mr-3" />
                  Save List
                </>
              )}
            </button>
            <button
              onClick={handleDownloadPDF}
              disabled={isDownloading}
              className="btn-success disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isDownloading ? (
                <>
                  <div className="loading-spinner mr-3"></div>
                  Generating...
                </>
              ) : (
                <>
                  <Download className="h-5 w-5 mr-3" />
                  Download PDF
                </>
              )}
            </button>
            <button
              onClick={handleShare}
              disabled={isSharing}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isSharing ? (
                <>
                  <div className="loading-spinner mr-3"></div>
                  Sharing...
                </>
              ) : (
                <>
                  <Share2 className="h-5 w-5 mr-3" />
                  Share
                </>
              )}
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
              Progress: {completedCount}/{totalCount} items packed
            </span>
            <span className="text-lg font-bold text-blue-800 dark:text-blue-200">
              {completionPercentage}%
            </span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 slide-in-right" style={{ animationDelay: '0.3s' }}>
        {/* Weather & Info */}
        <div className="lg:col-span-1">
          <div className="category-card rounded-2xl shadow-xl p-6 mb-6 hover-glow">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
              <WeatherIcon className="h-5 w-5 mr-2 text-yellow-500" />
              Weather Forecast
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-900 dark:text-gray-100 font-bold">Temperature</span>
                <div className="flex items-center">
                  <Thermometer className="h-4 w-4 mr-1" />
                  <span className="font-bold text-gray-900 dark:text-gray-100">
                    {Math.round(checklist.weather.temperature.min)}°-{Math.round(checklist.weather.temperature.max)}°C
                  </span>
                </div>
              </div>
              <div>
                <span className="text-gray-900 dark:text-gray-100 font-bold">Conditions: </span>
                <span className="font-bold text-gray-900 dark:text-gray-100">{checklist.weather.description}</span>
              </div>
            </div>
          </div>

          <div className="category-card rounded-2xl shadow-xl p-6 hover-glow">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
              <MapPin className="h-5 w-5 mr-2 text-red-500" />
              Country Info
            </h2>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-gray-900 dark:text-gray-100 font-bold">Currency: </span>
                <span className="font-bold text-gray-900 dark:text-gray-100">{checklist.countryInfo.currency}</span>
              </div>
              <div>
                <span className="text-gray-900 dark:text-gray-100 font-bold">Languages: </span>
                <span className="font-bold text-gray-900 dark:text-gray-100">{checklist.countryInfo.languages.join(', ')}</span>
              </div>
              <div>
                <span className="text-gray-900 dark:text-gray-100 font-bold">Plug Type: </span>
                <span className="font-bold text-gray-900 dark:text-gray-100">{checklist.countryInfo.plugType}</span>
              </div>
              <div>
                <span className="text-gray-900 dark:text-gray-100 font-bold">Driving: </span>
                <span className="font-bold text-gray-900 dark:text-gray-100">{checklist.countryInfo.drivingSide} side</span>
              </div>
            </div>
          </div>
        </div>

        {/* Checklist Items */}
        <div className="lg:col-span-2">
          {/* Add Custom Item */}
          <div className="category-card rounded-2xl shadow-xl p-6 mb-8 hover-glow">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
              <Plus className="h-5 w-5 mr-2 text-blue-500" />
              Add Custom Item
            </h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={customItem}
                onChange={(e) => setCustomItem(e.target.value)}
                placeholder="Enter custom item..."
                className="flex-1 input-base font-semibold"
                onKeyPress={(e) => e.key === 'Enter' && addCustomItem()}
              />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input-base font-semibold min-w-32"
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <button
                onClick={addCustomItem}
                className="btn-primary px-6 py-3 hover-lift"
                disabled={!customItem.trim()}
              >
                <Plus className="h-4 w-4 mr-3" />
                Add
              </button>
            </div>
          </div>

          {/* Categories */}
          <div className="grid gap-6">
            {Object.entries(groupedItems).map(([category, categoryItems]) => {
              const IconComponent = categoryIcons[category] || Gift;
              return (
                <div key={category} className="category-card rounded-2xl shadow-xl p-8 hover-glow fade-in" style={{ animationDelay: `${Object.keys(groupedItems).indexOf(category) * 0.1}s` }}>
                  <div className="category-header">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center">
                      <div className="category-icon mr-4">
                        <IconComponent className="h-5 w-5" />
                      </div>
                      {category}
                    </h3>
                    <div className="category-progress">
                      {categoryItems.filter(item => item.completed).length}/{categoryItems.length}
                    </div>
                  </div>
                  <div className="grid gap-3">
                    {categoryItems.map((item) => (
                      <div
                        key={item.id}
                        className={`checklist-item flex items-center justify-between ${
                          item.completed
                            ? 'completed'
                            : ''
                        }`}
                      >
                        <div className="flex items-center space-x-4">
                          <button
                            onClick={() => toggleItem(item.id)}
                            className={`checkbox-container ${
                              item.completed
                                ? 'checked'
                                : 'border-gray-300'
                            }`}
                          >
                            <div className="checkbox-checkmark">
                              <Check className="h-4 w-4" />
                            </div>
                          </button>
                          <div>
                            <span className={`font-bold transition-all duration-300 ${item.completed ? 'text-gray-600 dark:text-gray-300 line-through' : 'text-gray-900 dark:text-gray-100'}`}>
                              {item.name} {item.quantity && `(${item.quantity})`}
                            </span>
                            {item.reason && (
                              <p className="text-sm text-gray-700 dark:text-gray-300 mt-1 italic font-medium">
                                {item.reason}
                              </p>
                            )}
                          </div>
                        </div>
                        {!item.essential && (
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-110 font-bold hover-lift focus-visible"
                            title="Remove item"
                          >
                            <span className="text-xl font-bold">×</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}