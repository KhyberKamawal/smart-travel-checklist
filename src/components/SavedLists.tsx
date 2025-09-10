import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Trash2, 
  Calendar, 
  MapPin, 
  Clock, 
  Users,
  BookmarkCheck,
  Search,
  Filter,
  Download,
  Star,
  Plane
} from 'lucide-react';
import { format } from 'date-fns';
import { Checklist } from '../types';

interface SavedListsProps {
  onLoadList: (checklist: Checklist) => void;
  onNewSearch: () => void;
}

interface SavedListsStorage {
  lists: Checklist[];
  favorites: string[];
}

export function SavedLists({ onLoadList, onNewSearch }: SavedListsProps) {
  const [savedLists, setSavedLists] = useState<Checklist[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'business' | 'leisure' | 'adventure' | 'family'>('all');
  const [isLoading, setIsLoading] = useState(true);

  // Load saved lists from localStorage on component mount
  useEffect(() => {
    loadSavedLists();
  }, []);

  const loadSavedLists = () => {
    try {
      const stored = localStorage.getItem('travelcheck-saved-lists');
      if (stored) {
        const data: SavedListsStorage = JSON.parse(stored);
        setSavedLists(data.lists || []);
        setFavorites(data.favorites || []);
      }
    } catch (error) {
      console.error('Error loading saved lists:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveLists = (lists: Checklist[], favs: string[]) => {
    try {
      const data: SavedListsStorage = {
        lists,
        favorites: favs
      };
      localStorage.setItem('travelcheck-saved-lists', JSON.stringify(data));
    } catch (error) {
      console.error('Error saving lists:', error);
    }
  };

  const deleteList = (listId: string) => {
    const updatedLists = savedLists.filter(list => list.id !== listId);
    const updatedFavorites = favorites.filter(id => id !== listId);
    setSavedLists(updatedLists);
    setFavorites(updatedFavorites);
    saveLists(updatedLists, updatedFavorites);
  };

  const toggleFavorite = (listId: string) => {
    const updatedFavorites = favorites.includes(listId)
      ? favorites.filter(id => id !== listId)
      : [...favorites, listId];
    setFavorites(updatedFavorites);
    saveLists(savedLists, updatedFavorites);
  };

  const filteredLists = savedLists.filter(list => {
    const matchesSearch = list.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         list.country.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || list.tripType === filterType;
    return matchesSearch && matchesFilter;
  });

  // Sort lists: favorites first, then by creation date (newest first)
  const sortedLists = filteredLists.sort((a, b) => {
    const aIsFavorite = favorites.includes(a.id);
    const bIsFavorite = favorites.includes(b.id);
    
    if (aIsFavorite && !bIsFavorite) return -1;
    if (!aIsFavorite && bIsFavorite) return 1;
    
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="loading-spinner w-12 h-12 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600 dark:text-gray-400">Loading your saved lists...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto fade-in-up">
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
            </button>
            <div className="flex items-center mb-4">
              <div className="travel-gradient p-3 rounded-xl mr-4 pulse-slow">
                <BookmarkCheck className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Saved Travel Lists
                </h1>
                <p className="text-gray-600 mt-1">
                  {savedLists.length} saved checklist{savedLists.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={onNewSearch}
              className="btn-primary hover-lift"
            >
              <Plane className="h-5 w-5 mr-3" />
              Create New List
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mt-8 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by destination or country..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-base pl-10 font-medium"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="input-base pl-10 pr-8 font-medium appearance-none min-w-48"
            >
              <option value="all">All Trip Types</option>
              <option value="business">Business</option>
              <option value="leisure">Leisure</option>
              <option value="adventure">Adventure</option>
              <option value="family">Family</option>
            </select>
          </div>
        </div>
      </div>

      {/* Lists Grid */}
      {sortedLists.length === 0 ? (
        <div className="category-card rounded-2xl shadow-xl p-12 text-center scale-in">
          <div className="travel-gradient p-6 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center pulse-slow">
            <BookmarkCheck className="h-12 w-12 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            {searchTerm || filterType !== 'all' ? 'No matching lists found' : 'No saved lists yet'}
          </h3>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            {searchTerm || filterType !== 'all' 
              ? 'Try adjusting your search or filter criteria.'
              : 'Start by creating your first travel checklist. Your saved lists will appear here for easy access.'
            }
          </p>
          <button
            onClick={onNewSearch}
            className="btn-primary hover-lift"
          >
            <Plane className="h-5 w-5 mr-3" />
            Create Your First List
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 slide-in-right">
          {sortedLists.map((list, index) => {
            const completedCount = list.items.filter(item => item.completed).length;
            const totalCount = list.items.length;
            const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
            const isFavorite = favorites.includes(list.id);

            return (
              <div
                key={list.id}
                className="saved-list-item group fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                      {list.destination}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {format(new Date(list.startDate), 'MMM dd')} - {format(new Date(list.endDate), 'MMM dd')}
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {list.duration} day{list.duration > 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(list.id);
                    }}
                    className={`p-2 rounded-lg transition-all duration-300 hover:scale-110 hover-lift focus-visible ${
                      isFavorite 
                        ? 'text-yellow-500 bg-yellow-50' 
                        : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50'
                    }`}
                    title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Star className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      Progress: {completedCount}/{totalCount} items
                    </span>
                    <span className="text-sm font-bold text-blue-600">
                      {completionPercentage}%
                    </span>
                  </div>
                  <div className="progress-bar h-3">
                    <div
                      className="progress-fill"
                      style={{ width: `${completionPercentage}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-1 text-gray-500" />
                    <span className="text-sm text-gray-600 capitalize font-medium">
                      {list.tripType} Trip
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">
                    Saved {format(new Date(list.createdAt), 'MMM dd, yyyy')}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onLoadList(list)}
                    className="flex-1 btn-primary text-sm py-2 hover-lift"
                  >
                    Load List
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // Import PDF generator and generate PDF
                      import('../utils/pdfGenerator').then(({ generatePDF }) => {
                        generatePDF(list, list.items);
                      });
                    }}
                    className="btn-secondary p-2 hover-lift"
                    title="Download PDF"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('Are you sure you want to delete this list?')) {
                        deleteList(list.id);
                      }
                    }}
                    className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all duration-300 hover:scale-110 hover-lift focus-visible"
                    title="Delete list"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}