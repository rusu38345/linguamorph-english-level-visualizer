import React from 'react';

interface LevelIndicatorProps {
  level: number;
}

export const LevelIndicator: React.FC<LevelIndicatorProps> = ({ level }) => {
  // Labels adapted for the "City Boy" / Streetwear Toy theme
  const labels = ["Prototype", "Basic", "Fresh", "Stylish", "Icon"];

  return (
    <div className="w-full max-w-md mx-auto mb-6">
      <div className="flex justify-between items-center relative">
        {/* Progress Bar Background */}
        <div className="absolute top-1/2 left-0 w-full h-2 bg-gray-200 rounded-full -z-10 transform -translate-y-1/2"></div>
        
        {/* Active Progress */}
        <div 
          className="absolute top-1/2 left-0 h-2 bg-brand-500 rounded-full -z-10 transform -translate-y-1/2 transition-all duration-700 ease-out"
          style={{ width: `${((level - 1) / 4) * 100}%` }}
        ></div>

        {[1, 2, 3, 4, 5].map((step) => {
          const isActive = step <= level;
          const isCurrent = step === level;
          
          return (
            <div key={step} className="flex flex-col items-center group">
              <div 
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300
                  ${isActive ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/40 scale-110' : 'bg-gray-200 text-gray-400'}
                  ${isCurrent ? 'ring-4 ring-brand-100' : ''}
                `}
              >
                {step}
              </div>
              <span className={`
                absolute top-10 text-xs font-semibold whitespace-nowrap transition-opacity duration-300
                ${isCurrent ? 'opacity-100 text-brand-600' : 'opacity-0 group-hover:opacity-100 text-gray-500'}
              `}>
                {labels[step - 1]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};