import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Pause, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface AudioRecorderProps {
  onRecord: (blob: Blob) => void;
}

export default function AudioRecorder({ onRecord }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/wav' });
        onRecord(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Failed to start recording:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative">
      <div className={cn(
        "flex flex-col items-center justify-center p-16 rounded-[2rem] border-2 border-dashed transition-all duration-700 relative overflow-hidden",
        isRecording 
          ? "border-red-500/40 bg-red-500/5 shadow-[inset_0_0_50px_rgba(239,68,68,0.1)]" 
          : "border-white/5 bg-black/40 hover:border-white/10"
      )}>
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

        {isRecording && (
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="absolute top-6 flex items-center gap-3 px-4 py-1.5 bg-red-500/10 border border-red-500/20 rounded-full backdrop-blur-md"
          >
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
            <span className="text-[10px] font-mono text-red-500 font-bold uppercase tracking-[0.2em]">Live Signal Acquisition</span>
          </motion.div>
        )}

        <div className="mb-10 text-center relative z-10">
          <div className={cn(
            "text-6xl font-mono font-bold mb-3 tracking-tighter transition-colors duration-500",
            isRecording ? "text-white" : "text-white/10"
          )}>
            {formatTime(recordingTime)}
          </div>
          <div className="flex items-center justify-center gap-4">
            <div className="h-[1px] w-8 bg-white/10" />
            <p className="hw-label">
              {isRecording ? "Capturing Waveforms" : "Neural Input Ready"}
            </p>
            <div className="h-[1px] w-8 bg-white/10" />
          </div>
        </div>

        <button
          onClick={isRecording ? stopRecording : startRecording}
          className={cn(
            "w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500 relative group",
            isRecording 
              ? "bg-red-500 shadow-[0_0_50px_rgba(239,68,68,0.5)] scale-110" 
              : "bg-white hover:bg-hw-accent shadow-[0_20px_40px_rgba(0,0,0,0.4)] hover:shadow-hw-accent/40"
          )}
        >
          <div className="absolute inset-0 rounded-full border-4 border-black/10 scale-90" />
          {isRecording ? (
            <Square className="w-8 h-8 text-white fill-white relative z-10" />
          ) : (
            <Mic className="w-10 h-10 text-black group-hover:text-white transition-colors relative z-10" />
          )}
          
          {isRecording && (
            <>
              <motion.div 
                animate={{ scale: [1, 1.8], opacity: [0.3, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute inset-0 bg-red-500 rounded-full"
              />
              <motion.div 
                animate={{ scale: [1, 1.4], opacity: [0.5, 0] }}
                transition={{ repeat: Infinity, duration: 1.5, delay: 0.5 }}
                className="absolute inset-0 bg-red-500 rounded-full"
              />
            </>
          )}
        </button>

        {!isRecording && (
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-10 text-white/20 text-[10px] font-mono uppercase tracking-widest text-center max-w-[240px] leading-relaxed"
          >
            Initialize capture sequence by clicking the primary input trigger.
          </motion.p>
        )}
      </div>
    </div>
  );
}
