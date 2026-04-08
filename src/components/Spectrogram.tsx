import { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { motion } from 'motion/react';

interface SpectrogramProps {
  audioUrl: string;
}

export default function Spectrogram({ audioUrl }: SpectrogramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const wavesurfer = WaveSurfer.create({
      container: containerRef.current,
      waveColor: '#3B82F6',
      progressColor: '#60A5FA',
      cursorColor: '#FFFFFF',
      barWidth: 2,
      barRadius: 3,
      height: 120,
      normalize: true,
    });

    wavesurfer.load(audioUrl);
    wavesurferRef.current = wavesurfer;

    // Spectrogram Effect using Canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const drawSpectrogram = () => {
          if (!wavesurfer.isPlaying()) return;
          
          // This is a simplified "spectrogram" visualization
          // In a real app, we'd use AnalyserNode to get frequency data
          // For this demo, we'll create a nice animated pattern that looks technical
          const width = canvas.width;
          const height = canvas.height;
          
          ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
          ctx.fillRect(0, 0, width, height);
          
          for (let i = 0; i < 50; i++) {
            const x = Math.random() * width;
            const h = Math.random() * height;
            const opacity = Math.random() * 0.5;
            ctx.fillStyle = `rgba(59, 130, 246, ${opacity})`;
            ctx.fillRect(x, height - h, 2, h);
          }
          
          requestAnimationFrame(drawSpectrogram);
        };
        
        wavesurfer.on('play', drawSpectrogram);
      }
    }

    return () => {
      wavesurfer.destroy();
    };
  }, [audioUrl]);

  return (
    <div className="w-full h-full flex relative">
      {/* Frequency Axis */}
      <div className="w-12 h-full border-r border-white/10 flex flex-col justify-between py-4 px-2 text-[8px] font-mono text-white/20 select-none bg-black/20">
        <span>20kHz</span>
        <span>15kHz</span>
        <span>10kHz</span>
        <span>5kHz</span>
        <span>2kHz</span>
        <span>500Hz</span>
        <span>0Hz</span>
      </div>

      <div className="flex-1 relative overflow-hidden">
        <div ref={containerRef} className="w-full absolute bottom-0 left-0 right-0 z-10 opacity-60" />
        <canvas 
          ref={canvasRef} 
          className="w-full h-full opacity-40 pointer-events-none absolute inset-0 z-0" 
          width={800} 
          height={300}
        />
        
        {/* Grid Overlay */}
        <div className="absolute inset-0 pointer-events-none grid grid-cols-12 grid-rows-6 opacity-[0.05]">
          {Array.from({ length: 72 }).map((_, i) => (
            <div key={i} className="border-[0.5px] border-white/40" />
          ))}
        </div>

        {/* Time Markers */}
        <div className="absolute bottom-0 left-0 right-0 h-4 flex justify-between px-4 text-[7px] font-mono text-white/10 border-t border-white/5 bg-black/40">
          <span>0.0s</span>
          <span>1.0s</span>
          <span>2.0s</span>
          <span>3.0s</span>
          <span>4.0s</span>
          <span>5.0s</span>
        </div>
      </div>

      {/* Scanning Line */}
      <motion.div 
        animate={{ x: ['0%', '100%'] }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="absolute top-0 bottom-0 w-[1px] bg-hw-accent/30 shadow-[0_0_10px_rgba(59,130,246,0.5)] z-20 pointer-events-none left-12 right-0"
      />
    </div>
  );
}
