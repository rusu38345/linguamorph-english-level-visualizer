export interface EvaluationResult {
  score: number; // 1 to 5
  feedback: string;
  betterVersion: string;
  reasoning: string;
}

export interface AppState {
  inputText: string;
  isLoading: boolean;
  currentLevel: number;
  evaluation: EvaluationResult | null;
  avatarUrl: string | null;
  history: EvaluationResult[];
}

export enum GameStage {
  IDLE,
  ANALYZING,
  GENERATING,
  COMPLETE,
  ERROR
}