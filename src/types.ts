export interface AnalysisResult {
  predictedSound: string;
  confidence: number;
  category: string;
  pollutionScore: number;
  insight: string;
  timestamp: string;
}

export interface AudioMetadata {
  duration: number;
  sampleRate: number;
  channels: number;
}
