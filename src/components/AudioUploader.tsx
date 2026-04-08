import { useRef, ChangeEvent } from 'react';
import { Upload } from 'lucide-react';

interface AudioUploaderProps {
  onUpload: (blob: Blob) => void;
}

export default function AudioUploader({ onUpload }: AudioUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="audio/*"
        className="hidden"
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-medium text-white/80 transition-all active:scale-95"
      >
        <Upload className="w-3.5 h-3.5" />
        Upload File
      </button>
    </div>
  );
}
