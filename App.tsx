import React, { useState, useRef, useEffect } from 'react';
import { evaluateEnglishLevel, generateAvatar } from './services/geminiService';
import { EvaluationResult, GameStage } from './types';
import { Button } from './components/Button';
import { LevelIndicator } from './components/LevelIndicator';
import { AvatarDisplay } from './components/AvatarDisplay';
import { ShareSection } from './components/ShareSection';

export default function App() {
  const [input, setInput] = useState('');
  const [stage, setStage] = useState<GameStage>(GameStage.IDLE);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Use a default start image if desired, or null
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    
    setStage(GameStage.ANALYZING);
    setError(null);

    try {
      // 1. Evaluate Text
      const evalResult = await evaluateEnglishLevel(input);
      setEvaluation(evalResult);

      // 2. Generate Image
      setStage(GameStage.GENERATING);
      const imageBase64 = await generateAvatar(evalResult.score, input);
      setAvatarUrl(imageBase64);
      
      setStage(GameStage.COMPLETE);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong. Please try again.");
      setStage(GameStage.ERROR);
    }
  };

  const handleReset = () => {
    setInput('');
    setStage(GameStage.IDLE);
    setEvaluation(null);
    setAvatarUrl(null);
    setError(null);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  return (
    <div className="min-h-screen text-gray-800 font-sans selection:bg-brand-100 overflow-x-hidden relative">
      {/* Decorative Blobs */}
      <div className="blob bg-purple-300 w-96 h-96 rounded-full top-0 left-0 -translate-x-1/3 -translate-y-1/3 blur-3xl opacity-30 animate-pulse"></div>
      <div className="blob bg-brand-300 w-96 h-96 rounded-full bottom-0 right-0 translate-x-1/3 translate-y-1/3 blur-3xl opacity-30"></div>

      <div className="container mx-auto px-4 py-8 lg:py-12 max-w-6xl">
        
        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-600 to-purple-600 mb-4">
            LinguaMorph
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Type an English sentence. Watch your avatar transform from a <span className="font-semibold text-gray-800">raw prototype</span> to a <span className="font-semibold text-brand-600">legendary 3D figure</span> based on your fluency.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          
          {/* Left Column: Input & Feedback */}
          <div className="space-y-8 order-2 lg:order-1">
            
            {/* Input Section */}
            <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8 border border-white/50 relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-400 to-purple-400"></div>
              
              <label htmlFor="english-input" className="block text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">
                Your Sentence
              </label>
              <textarea
                id="english-input"
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ex: I want to eat apple..."
                className="w-full h-32 p-4 text-xl rounded-xl border-2 border-gray-100 bg-gray-50 focus:border-brand-300 focus:ring-0 focus:bg-white transition-all resize-none placeholder-gray-300"
                disabled={stage === GameStage.ANALYZING || stage === GameStage.GENERATING}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    handleAnalyze();
                  }
                }}
              />
              
              <div className="mt-4 flex justify-between items-center">
                 <span className="text-xs text-gray-400 hidden md:inline">Pro tip: Ctrl + Enter to submit</span>
                 <div className="flex gap-3 ml-auto">
                    {stage === GameStage.COMPLETE && (
                       <Button variant="ghost" onClick={handleReset}>Try Again</Button>
                    )}
                    <Button 
                      onClick={handleAnalyze} 
                      isLoading={stage === GameStage.ANALYZING || stage === GameStage.GENERATING}
                      disabled={!input.trim()}
                    >
                      Morph Avatar
                    </Button>
                 </div>
              </div>

              {error && (
                <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
                  {error}
                </div>
              )}
            </div>

            {/* Evaluation Results Card */}
            {evaluation && (
              <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 md:p-8 border border-white shadow-lg animate-[fadeIn_0.5s_ease-out]">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-display font-bold text-gray-800">Assessment</h2>
                  <div className={`
                    px-4 py-1 rounded-full text-sm font-bold border
                    ${evaluation.score >= 4 ? 'bg-green-100 text-green-700 border-green-200' : 
                      evaluation.score === 3 ? 'bg-yellow-100 text-yellow-700 border-yellow-200' : 
                      'bg-orange-100 text-orange-700 border-orange-200'}
                  `}>
                    Score: {evaluation.score}/5
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">How to reach Level 5</h3>
                    <div className="p-4 bg-yellow-50 rounded-xl border border-yellow-100 text-gray-700 leading-relaxed text-sm md:text-base">
                      {evaluation.feedback}
                    </div>
                  </div>

                  <div className="p-4 bg-brand-50 rounded-xl border border-brand-100">
                    <h3 className="text-xs font-bold text-brand-600 uppercase tracking-wide mb-2">Native Speaker Version</h3>
                    <p className="text-lg font-medium text-gray-800">"{evaluation.betterVersion}"</p>
                  </div>

                  <div>
                     <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Analysis</h3>
                     <p className="text-sm text-gray-500 italic">{evaluation.reasoning}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Avatar Display */}
          <div className="order-1 lg:order-2 sticky top-8">
            <LevelIndicator level={evaluation?.score || 1} />
            <AvatarDisplay 
              imageUrl={avatarUrl} 
              isLoading={stage === GameStage.ANALYZING || stage === GameStage.GENERATING}
              level={evaluation?.score || 1}
            />
            
            {stage === GameStage.COMPLETE && avatarUrl && (
              <ShareSection 
                imageUrl={avatarUrl} 
                level={evaluation?.score || 1} 
                inputText={input}
              />
            )}
            
            <div className="mt-6 text-center">
              {stage === GameStage.COMPLETE && evaluation?.score === 5 && (
                <p className="text-brand-600 font-display font-bold text-xl animate-bounce">
                  ✨ Perfect! You have the ultimate collection item! ✨
                </p>
              )}
              {stage === GameStage.COMPLETE && (evaluation?.score || 0) < 5 && (
                 <p className="text-gray-500 text-sm">
                   Keep improving to unlock the Legendary character!
                 </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
