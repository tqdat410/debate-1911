// Types for the debate game

export type Viewpoint = 'objective' | 'subjective';

export interface DebateMessage {
  speaker: 'player' | 'ai' | 'judge';
  text: string;
  round: number;
}

export interface DebateState {
  phase: 'select' | 'debate' | 'judging' | 'verdict';
  playerViewpoint: Viewpoint | null;
  roundNumber: number;
  debateHistory: DebateMessage[];
  isLoading: boolean;
  error: string | null;
}

// API request types - only send player/ai messages to n8n
export type ApiDebateMessage = {
  speaker: 'player' | 'ai';
  text: string;
  round: number;
};

export interface StartDebateRequest {
  type: 'start-debate';
  playerViewpoint: Viewpoint;
  roundNumber: number;
  debateHistory: ApiDebateMessage[];
}

export interface DebateTurnRequest {
  type: 'debate-turn';
  playerViewpoint: Viewpoint;
  playerArgument: string;
  roundNumber: number;
  debateHistory: ApiDebateMessage[];
}

export interface JudgeRequest {
  type: 'judge-request';
  playerViewpoint: Viewpoint;
  fullDebateHistory: ApiDebateMessage[];
}

export interface DebateTurnResponse {
  success: boolean;
  roundNumber: number;
  opponentArgument: string;
  opponentViewpoint: Viewpoint;
  nextAction: 'player_turn' | 'judge_request';
}

// Detailed scoring structure for 100-point scale
export interface ArgumentationScore {
  structure: number;  // 0-10
  thesis: number;     // 0-10
  rebuttal: number;   // 0-10
}

export interface EvidenceScore {
  accuracy: number;   // 0-15
  relevance: number;  // 0-15
  diversity: number;  // 0-10
}

export interface PersuasionScore {
  language: number;    // 0-10
  consistency: number; // 0-10
}

export interface DetailedScore {
  argumentation: ArgumentationScore;
  evidence: EvidenceScore;
  persuasion: PersuasionScore;
  bonus: number;  // -10 to +10
  total: number;  // 0-100
}

// Legacy Score interface for backward compatibility
export interface Score {
  clarity: number;
  evidence: number;
  logic: number;
  total: number;
}

export interface JudgeResponse {
  success: boolean;
  message: string;  // Natural language verdict message for chat
  winner: 'player' | 'ai' | 'draw';
  playerScore: DetailedScore;
  aiScore: DetailedScore;
  breakdown: string;  // Detailed scoring explanation
  keyMoment: string;
}
