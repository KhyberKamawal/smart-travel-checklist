import React from 'react';
import { Plane } from 'lucide-react';

export function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center py-12 fade-in">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-blue-200 rounded-full animate-spin">
          <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-blue-600 rounded-full animate-spin" style={{ animationDirection: 'reverse' }}></div>
        </div>
        <Plane className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-6 w-6 text-blue-600 bounce-gentle" />
      </div>
      <p className="mt-6 text-lg text-gray-600 font-medium">
        Analyzing your trip details...
      </p>
      <p className="mt-2 text-sm text-gray-500">
        Checking weather, local requirements, and generating personalized recommendations
      </p>
    </div>
  );
}