import React from 'react';

interface AvatarDisplayProps {
  imageUrl: string | null;
  isLoading: boolean;
  level: number;
}

export const AvatarDisplay: React.FC<AvatarDisplayProps> = ({ imageUrl, isLoading, level }) => {
  return (
    <div className="relative w-full aspect-square max-w-[500px] mx-auto rounded-3xl overflow-hidden shadow-2xl bg-white border-4 border-white ring-1 ring-gray-100">
      
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100 -z-10" />

      {isLoading ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/5 backdrop-blur-sm z-20">
          <div className="w-16 h-16 border-4 border-brand-400 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-brand-600 font-display font-semibold animate-pulse">Sculpting Figure...</p>
        </div>
      ) : null}

      {imageUrl ? (
        <img 
          src={imageUrl} 
          alt="Generated Avatar" 
          className={`w-full h-full object-cover transition-all duration-700 ease-in-out ${isLoading ? 'scale-105 blur-sm' : 'scale-100 blur-0'}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="font-display text-xl">Waiting for input...</p>
            <p className="text-sm mt-2">Type an English sentence to see your figure evolve.</p>
        </div>
      )}

      {/* Level Badge Overlay */}
      {imageUrl && !isLoading && (
        <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-lg border border-white/50">
           <span className="text-brand-600 font-bold font-display">Level {level}</span>
        </div>
      )}
    </div>
  );
};