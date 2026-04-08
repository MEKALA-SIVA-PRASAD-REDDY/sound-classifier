/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { Mic, Upload, Activity, Info, BarChart3, AlertCircle, Volume2, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { cn } from './lib/utils';
import type { AnalysisResult } from './types';

// Components
import AudioRecorder from './components/AudioRecorder';
import AudioUploader from './components/AudioUploader';
import Spectrogram from './components/Spectrogram';
import AnalysisDashboard from './components/AnalysisDashboard';

export default function App() {
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAudioChange = (blob: Blob) => {
    setAudioBlob(blob);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(URL.createObjectURL(blob));
    setResult(null);
    setError(null);
  };

  const analyzeAudio = async () => {
    if (!audioBlob) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      // Convert blob to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onloadend = () => {
          const base64 = reader.result as string;
          resolve(base64.split(',')[1]);
        };
      });
      reader.readAsDataURL(audioBlob);
      const base64Data = await base64Promise;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            parts: [
              {
                text: `Analyze this audio and provide a JSON response with the following fields:
                - predictedSound: (string, e.g., "Heavy Traffic", "Rainfall", "Human Conversation")
                - confidence: (number, 0-100)
                - category: (string, e.g., "Urban", "Nature", "Indoor")
                - pollutionScore: (number, 0-100, where 100 is extreme noise pollution)
                - insight: (string, a brief explanation of the sound and its environmental impact)
                
                Return ONLY the JSON.`
              },
              {
                inlineData: {
                  mimeType: audioBlob.type || "audio/wav",
                  data: base64Data
                }
              }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json"
        }
      });

      const analysis = JSON.parse(response.text || '{}');
      setResult({
        ...analysis,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      console.error("Analysis failed:", err);
      setError("Failed to analyze audio. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-hw-bg text-[#E4E4E7] font-sans selection:bg-hw-accent/30 relative overflow-hidden">
      {/* Global Overlays */}
      <div className="fixed inset-0 hw-scanlines z-[100] opacity-[0.03]" />
      <div className="fixed inset-0 hw-noise z-[101]" />

      {/* Header */}
      <header className="border-b border-white/10 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-hw-accent rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.4)] relative group overflow-hidden">
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
              <Volume2 className="w-6 h-6 text-white relative z-10" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                SONICPULSE <span className="text-hw-accent font-mono text-[10px] tracking-[0.3em] bg-hw-accent/10 px-2 py-0.5 rounded border border-hw-accent/20">INTELLIGENCE</span>
              </h1>
              <p className="text-[10px] font-mono text-white/30 uppercase tracking-widest">Acoustic Environment Processor // v1.0.4</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-[11px] font-mono uppercase tracking-widest text-white/40">
            <a href="#" className="hover:text-hw-accent transition-colors flex items-center gap-2 group">
              <div className="w-1 h-1 bg-hw-accent rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              Dashboard
            </a>
            <a href="#" className="hover:text-hw-accent transition-colors flex items-center gap-2 group">
              <div className="w-1 h-1 bg-hw-accent rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              Archive
            </a>
            <a href="#" className="hover:text-hw-accent transition-colors flex items-center gap-2 group">
              <div className="w-1 h-1 bg-hw-accent rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              System Logs
            </a>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Input & Visualization */}
        <div className="lg:col-span-7 space-y-8">
          <section className="hw-panel p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-3 text-white">
                  <div className="w-2 h-2 bg-hw-accent rounded-full animate-pulse" />
                  Signal Acquisition
                </h2>
                <p className="hw-label mt-1">Primary Audio Input Stage</p>
              </div>
              <AudioUploader onUpload={handleAudioChange} />
            </div>

            <AudioRecorder onRecord={handleAudioChange} />

            {audioUrl && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-10 space-y-6"
              >
                <div className="p-1 bg-white/5 rounded-2xl border border-white/5">
                  <div className="p-4 bg-black/60 rounded-xl border border-white/5">
                    <audio src={audioUrl} controls className="w-full h-10 filter invert opacity-80" />
                  </div>
                </div>
                
                <div className="h-72 bg-black/80 rounded-2xl border border-white/10 overflow-hidden relative group shadow-inner">
                  <Spectrogram audioUrl={audioUrl} />
                  
                  {/* Technical Overlays */}
                  <div className="absolute top-6 left-6 flex flex-col gap-2">
                    <div className="flex gap-2">
                      <span className="px-2 py-1 bg-hw-accent/20 text-hw-accent text-[9px] font-mono font-bold rounded border border-hw-accent/30 backdrop-blur-md">FFT_ANALYSIS</span>
                      <span className="px-2 py-1 bg-white/5 text-white/40 text-[9px] font-mono font-bold rounded border border-white/10 backdrop-blur-md">REAL_TIME</span>
                    </div>
                    <div className="text-[9px] font-mono text-white/20">SAMPLING: 44.1kHz // 24-BIT</div>
                  </div>

                  {/* Corner Accents */}
                  <div className="absolute top-0 right-0 w-16 h-16 border-t border-r border-hw-accent/20 rounded-tr-2xl pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-16 h-16 border-b border-l border-hw-accent/20 rounded-bl-2xl pointer-events-none" />
                </div>

                <button
                  onClick={analyzeAudio}
                  disabled={isAnalyzing || !audioBlob}
                  className={cn(
                    "w-full py-5 rounded-2xl font-mono text-xs tracking-[0.3em] uppercase transition-all flex items-center justify-center gap-4 border",
                    isAnalyzing 
                      ? "bg-white/5 text-white/20 border-white/5 cursor-not-allowed" 
                      : "bg-hw-accent hover:bg-hw-accent/90 text-white border-hw-accent/50 shadow-[0_10px_30px_rgba(59,130,246,0.3)] active:scale-[0.99]"
                  )}
                >
                  {isAnalyzing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      Processing Neural Matrix...
                    </>
                  ) : (
                    <>
                      <Activity className="w-5 h-5" />
                      Execute Intelligence Analysis
                    </>
                  )}
                </button>
              </motion.div>
            )}

            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-6 p-5 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-4 text-red-400 text-sm"
              >
                <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center shrink-0">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold uppercase tracking-wider text-xs">System Error</p>
                  <p className="opacity-70">{error}</p>
                </div>
              </motion.div>
            )}
          </section>

          {/* Technical Info Bento Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="hw-panel p-6 group hover:border-hw-accent/30 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center group-hover:bg-hw-accent/10 transition-colors">
                    <BarChart3 className="w-4 h-4 text-white/40 group-hover:text-hw-accent" />
                  </div>
                  <span className="hw-label">Neural Engine</span>
                </div>
                <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-white/40 font-mono">Load Factor</span>
                  <div className="w-24 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="w-[42%] h-full bg-hw-accent" />
                  </div>
                </div>
                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span className="text-white/30 uppercase">Uptime</span>
                  <span className="text-white/60 tracking-wider">99.98% // STABLE</span>
                </div>
              </div>
            </div>

            <div className="hw-panel p-6 group hover:border-hw-accent/30 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center group-hover:bg-hw-accent/10 transition-colors">
                    <ShieldAlert className="w-4 h-4 text-white/40 group-hover:text-hw-accent" />
                  </div>
                  <span className="hw-label">Security Protocol</span>
                </div>
                <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-white/40 font-mono">Encryption</span>
                  <span className="text-[10px] font-mono text-hw-accent uppercase tracking-widest">AES-256-GCM</span>
                </div>
                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span className="text-white/30 uppercase">Privacy</span>
                  <span className="text-white/60 tracking-wider">ZERO_DATA_RETENTION</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Results & Insights */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            {result ? (
              <AnalysisDashboard result={result} />
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-10 bg-hw-card/30 border border-dashed border-white/10 rounded-[2.5rem] relative group"
              >
                <div className="absolute inset-0 bg-hw-accent/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-[2.5rem]" />
                <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-8 border border-white/5 group-hover:border-hw-accent/20 transition-all group-hover:rotate-6">
                  <Info className="w-10 h-10 text-white/10 group-hover:text-hw-accent/40 transition-colors" />
                </div>
                <h3 className="text-2xl font-bold text-white/80 mb-4 tracking-tight">Awaiting Signal</h3>
                <p className="text-white/30 text-sm max-w-xs leading-relaxed font-medium">
                  Feed the neural network with acoustic data. Our system will deconstruct the waveform and provide deep environmental intelligence.
                </p>
                
                <div className="mt-12 flex gap-4">
                  <div className="w-1 h-1 bg-white/10 rounded-full animate-bounce" />
                  <div className="w-1 h-1 bg-white/10 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-1 h-1 bg-white/10 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-16 border-t border-white/5 mt-20">
        <div className="flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="space-y-2">
            <div className="text-white/40 text-[10px] font-mono uppercase tracking-[0.4em] font-bold">
              SonicPulse Intelligence Systems
            </div>
            <div className="text-white/20 text-[9px] font-mono uppercase tracking-widest">
              © 2026 // GLOBAL ACOUSTIC MONITORING NETWORK
            </div>
          </div>
          <div className="flex gap-12 text-white/30 text-[10px] uppercase tracking-[0.3em] font-bold font-mono">
            <a href="#" className="hover:text-hw-accent transition-colors">Privacy_Protocol</a>
            <a href="#" className="hover:text-hw-accent transition-colors">System_Terms</a>
            <a href="#" className="hover:text-hw-accent transition-colors">Dev_API</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
