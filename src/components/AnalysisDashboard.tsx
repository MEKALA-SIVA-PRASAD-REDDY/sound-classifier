import { motion } from 'motion/react';
import { Activity, ShieldAlert, Zap, Info, TrendingUp, AlertTriangle } from 'lucide-react';
import { cn } from '../lib/utils';
import type { AnalysisResult } from '../types';

interface AnalysisDashboardProps {
  result: AnalysisResult;
}

export default function AnalysisDashboard({ result }: AnalysisDashboardProps) {
  const getPollutionLevel = (score: number) => {
    if (score < 30) return { label: 'Low', color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20' };
    if (score < 70) return { label: 'Moderate', color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' };
    return { label: 'High', color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' };
  };

  const pollution = getPollutionLevel(result.pollutionScore);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Primary Result Card */}
      <motion.div variants={item} className="hw-panel p-10 shadow-blue-500/5">
        <div className="absolute top-0 right-0 p-8">
          <div className={cn("px-4 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-[0.2em] border backdrop-blur-md", pollution.bg, pollution.color, pollution.border)}>
            {pollution.label} Impact
          </div>
        </div>

        <div className="flex items-start gap-8 mb-10">
          {/* Circular Confidence Meter */}
          <div className="relative w-24 h-24 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50" cy="50" r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-white/5"
              />
              <motion.circle
                cx="50" cy="50" r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeDasharray="283"
                initial={{ strokeDashoffset: 283 }}
                animate={{ strokeDashoffset: 283 - (283 * result.confidence) / 100 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="text-hw-accent"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold font-mono text-white leading-none">{result.confidence}%</span>
              <span className="text-[8px] font-mono text-white/30 uppercase tracking-tighter">CONF</span>
            </div>
          </div>

          <div>
            <span className="hw-label mb-2 block">Detection Result</span>
            <h2 className="text-4xl font-bold text-white tracking-tight mb-2 leading-none">{result.predictedSound}</h2>
            <div className="flex items-center gap-3">
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className={cn("w-1.5 h-1.5 rounded-full", i < Math.round(result.confidence / 20) ? "bg-hw-accent" : "bg-white/10")} />
                ))}
              </div>
              <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Neural Match</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-10">
          <div className="p-5 bg-white/5 rounded-2xl border border-white/5 group hover:border-white/10 transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-3 h-3 text-white/20" />
              <span className="text-white/30 text-[9px] uppercase tracking-widest font-bold">Category</span>
            </div>
            <span className="text-white font-mono text-sm uppercase tracking-wider">{result.category}</span>
          </div>
          <div className="p-5 bg-white/5 rounded-2xl border border-white/5 group hover:border-white/10 transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-3 h-3 text-white/20" />
              <span className="text-white/30 text-[9px] uppercase tracking-widest font-bold">Process Time</span>
            </div>
            <span className="text-white font-mono text-sm tracking-wider">0.84s // FAST</span>
          </div>
        </div>

        {/* Pollution Meter */}
        <div className="space-y-4">
          <div className="flex justify-between items-end">
            <div>
              <span className="hw-label block mb-1">Environmental Noise Index</span>
              <div className="flex items-center gap-2">
                <div className={cn("w-2 h-2 rounded-full animate-pulse", pollution.color.replace('text-', 'bg-'))} />
                <span className={cn("text-xs font-mono font-bold uppercase tracking-widest", pollution.color)}>{pollution.label} Pollution Detected</span>
              </div>
            </div>
            <span className={cn("text-3xl font-bold font-mono tracking-tighter", pollution.color)}>{result.pollutionScore}<span className="text-sm opacity-30 ml-1">/100</span></span>
          </div>
          <div className="h-4 bg-black/40 rounded-full overflow-hidden border border-white/5 p-1 shadow-inner">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${result.pollutionScore}%` }}
              transition={{ duration: 1.2, ease: "circOut" }}
              className={cn("h-full rounded-full relative group", 
                result.pollutionScore < 30 ? "bg-green-500 shadow-[0_0_20px_rgba(34,197,94,0.3)]" : 
                result.pollutionScore < 70 ? "bg-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.3)]" : "bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)]"
              )}
            >
              <div className="absolute inset-0 bg-white/20 hw-scanlines opacity-30" />
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* AI Insight Card */}
      <motion.div 
        variants={item}
        className="bg-hw-accent rounded-[2.5rem] p-10 text-white shadow-2xl shadow-hw-accent/20 relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all duration-700" />
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-32 h-32 bg-black/10 rounded-full blur-2xl" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-xl border border-white/20 shadow-lg group-hover:rotate-12 transition-transform">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold tracking-tight">Intelligence Insight</h3>
              <p className="text-white/60 text-[10px] font-mono uppercase tracking-widest">Neural Network Analysis // v4.2</p>
            </div>
          </div>
          <p className="text-blue-50 text-lg leading-relaxed font-medium italic">
            "{result.insight}"
          </p>
        </div>
      </motion.div>

      {/* Health Recommendation */}
      <motion.div
        variants={item}
        className="hw-panel p-8 flex gap-6 items-start group hover:border-hw-accent/20 transition-colors"
      >
        <div className={cn("p-4 rounded-2xl shrink-0 shadow-lg transition-transform group-hover:scale-110", pollution.bg)}>
          <AlertTriangle className={cn("w-8 h-8", pollution.color)} />
        </div>
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-[0.2em]">Health Impact Assessment</h4>
            <div className="h-[1px] flex-1 bg-white/5" />
          </div>
          <p className="text-white/40 text-sm leading-relaxed font-medium">
            {result.pollutionScore > 70 
              ? "CRITICAL: High noise levels detected. Prolonged exposure may lead to permanent auditory threshold shifts and significant autonomic stress responses. Immediate acoustic mitigation is recommended."
              : result.pollutionScore > 30
              ? "MODERATE: Acoustic environment typical for high-density urban zones. Generally safe for standard exposure periods, but consider quiet intervals to prevent sensory fatigue."
              : "OPTIMAL: Acoustic purity levels are within the restorative range. Low stress impact and high environmental quality detected. Ideal for cognitive focus and recovery."}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
