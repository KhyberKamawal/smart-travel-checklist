import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { TravelForm } from './components/TravelForm';
import { ChecklistDisplay } from './components/ChecklistDisplay';
import { LoadingSpinner } from './components/LoadingSpinner';
import { SavedLists } from './components/SavedLists';
import { Checklist } from './types';
import { Plane, MapPin, Calendar, Star, Users, Sparkles } from 'lucide-react';

export default function App() {
  const [checklist, setChecklist] = useState<Checklist | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showSavedLists, setShowSavedLists] = useState(false);

  const handleChecklistGenerated = (newChecklist: Checklist) => {
    setChecklist(newChecklist);
    setShowSavedLists(false);
  };

  const handleNewSearch = () => {
    setChecklist(null);
    setShowSavedLists(false);
  };

  const handleShowSavedLists = () => {
    setShowSavedLists(true);
    setChecklist(null);
  };

  const handleLoadSavedList = (savedChecklist: Checklist) => {
    setChecklist(savedChecklist);
    setShowSavedLists(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 transition-all duration-500">
      <Header onShowSavedLists={handleShowSavedLists} />
      
      <main className="container mx-auto px-4 py-8 fade-in">
        {showSavedLists ? (
          <div className="fade-in-up">
            <SavedLists 
              onLoadList={handleLoadSavedList}
              onNewSearch={handleNewSearch}
            />
          </div>
        ) : !checklist ? (
          <>
            {/* Enhanced Hero Section */}
            <div className="hero-section rounded-3xl p-12 mb-12 text-center relative overflow-hidden fade-in-down theme-transition">
              <div className="floating-elements">
                <Plane className="floating-element w-16 h-16 text-white/20" />
                <MapPin className="floating-element w-12 h-12 text-white/15" />
                <Calendar className="floating-element w-14 h-14 text-white/20" />
                <Star className="floating-element w-10 h-10 text-white/15" />
              </div>
              
              <div className="hero-content">
                <div className="flex items-center justify-center mb-6">
                  <h1 className="text-5xl md:text-7xl font-bold text-white flex items-center theme-transition">
                    <div className="relative mr-6">
                      <img 
                        src="https://images.pexels.com/photos/358319/pexels-photo-358319.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&fit=crop"
                        alt="Modern airplane"
                        className="h-16 w-16 md:h-20 md:w-20 object-cover rounded-2xl shadow-2xl border-4 border-white/30 hover:scale-110 transition-transform duration-300"
                        loading="eager"
                        onError={(e) => {
                          // Fallback to icon if image fails to load
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const fallback = target.nextElementSibling as HTMLElement;
                          if (fallback) fallback.style.display = 'block';
                        }}
                      />
                      <Plane className="h-16 w-16 md:h-20 md:w-20 text-yellow-300 hidden" />
                    </div>
                    <div>
                      Smart Travel
                      <span className="block text-4xl md:text-6xl mt-2 text-yellow-300">
                        Checklist
                      </span>
                    </div>
                  </h1>
                </div>
                
                <p className="text-xl md:text-2xl text-white/90 max-w-4xl mx-auto leading-relaxed mb-8">
                  Generate comprehensive travel preparation checklists with 25+ essential items, 
                  organized by timeline and category. From documentation to packing - we've got you covered!
                </p>
                
                <div className="flex flex-wrap justify-center gap-4 text-white fade-in-up" style={{ animationDelay: '0.3s' }}>
                  <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-full px-6 py-3 hover-lift font-semibold">
                    <Plane className="h-5 w-5 mr-2" />
                    <span>25+ Essential Items</span>
                  </div>
                  <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-full px-6 py-3 hover-lift font-semibold">
                    <Calendar className="h-5 w-5 mr-2" />
                    <span>Timeline Organized</span>
                  </div>
                  <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-full px-6 py-3 hover-lift font-semibold">
                    <MapPin className="h-5 w-5 mr-2" />
                    <span>Destination Specific</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="fade-in-up" style={{ animationDelay: '0.5s' }}>
              <TravelForm 
                onChecklistGenerated={handleChecklistGenerated}
                isLoading={isLoading}
                setIsLoading={setIsLoading}
              />
            </div>

            {isLoading && (
              <div className="mt-12 scale-in">
                <LoadingSpinner />
              </div>
            )}
          </>
        ) : (
          <div className="fade-in-up">
            <ChecklistDisplay 
              checklist={checklist} 
              onNewSearch={handleNewSearch}
            />
          </div>
        )}
      </main>

      <footer className="mt-20 py-16 border-t border-gray-200 bg-gradient-to-r from-white/80 via-gray-50/80 to-white/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 text-center text-gray-800 dark:text-gray-200 theme-transition">
          {/* Main Footer Content */}
          <div className="flex items-center justify-center mb-4">
            <div className="travel-gradient p-2 rounded-lg mr-3">
              <Plane className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-gray-100">TravelCheck</span>
          </div>
          <p className="text-sm font-bold text-gray-900 dark:text-gray-100">© 2025 Smart Travel Checklist Generator.</p>
          <p className="text-sm mt-2 font-medium text-gray-800 dark:text-gray-200">Making travel planning effortless, one checklist at a time.</p>
          
          {/* Developer Credit Section */}
          <div className="mt-8 pt-6 border-t border-gray-300 dark:border-gray-600">
            <div className="flex flex-col items-center space-y-2">
              <div className="flex items-center space-x-2 text-sm font-bold text-gray-900 dark:text-gray-100">
                <span className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-pulse theme-transition"></span>
                <span>Developed by</span>
                <span className="font-black gradient-text">
                  Khyber Kamawal
                </span>
              </div>
              <p className="text-sm text-gray-800 dark:text-gray-200 font-semibold">
                Full Stack Developer
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}