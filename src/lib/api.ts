import {
  StartDebateRequest,
  DebateTurnRequest,
  JudgeRequest,
  DebateTurnResponse,
  JudgeResponse,
  DebateMessage,
  ApiDebateMessage
} from './types';

const N8N_WEBHOOK_URL = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/debate';

async function callWebhook<T>(body: StartDebateRequest | DebateTurnRequest | JudgeRequest): Promise<T> {
  const response = await fetch(N8N_WEBHOOK_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const text = await response.text();

  // Handle empty response
  if (!text) {
    throw new Error('Empty response from server');
  }

  try {
    const parsed = JSON.parse(text);
    // n8n returns array, extract first item
    if (Array.isArray(parsed)) {
      return parsed[0] as T;
    }
    return parsed as T;
  } catch {
    throw new Error('Invalid JSON response');
  }
}

export async function startDebate(playerViewpoint: 'objective' | 'subjective'): Promise<DebateTurnResponse> {
  return callWebhook<DebateTurnResponse>({
    type: 'start-debate',
    playerViewpoint,
    roundNumber: 1,
    debateHistory: [],
  });
}

export async function submitArgument(
  playerViewpoint: 'objective' | 'subjective',
  playerArgument: string,
  roundNumber: number,
  debateHistory: DebateMessage[]
): Promise<DebateTurnResponse> {
  // Filter out judge messages before sending to n8n (n8n expects only player/ai)
  const filteredHistory: ApiDebateMessage[] = debateHistory
    .filter((m): m is DebateMessage & { speaker: 'player' | 'ai' } => m.speaker !== 'judge')
    .map(m => ({ speaker: m.speaker, text: m.text, round: m.round }));
  return callWebhook<DebateTurnResponse>({
    type: 'debate-turn',
    playerViewpoint,
    playerArgument,
    roundNumber,
    debateHistory: filteredHistory,
  });
}

export async function requestJudgment(
  playerViewpoint: 'objective' | 'subjective',
  fullDebateHistory: DebateMessage[]
): Promise<JudgeResponse> {
  // Filter out judge messages before sending to n8n
  const filteredHistory: ApiDebateMessage[] = fullDebateHistory
    .filter((m): m is DebateMessage & { speaker: 'player' | 'ai' } => m.speaker !== 'judge')
    .map(m => ({ speaker: m.speaker, text: m.text, round: m.round }));
  return callWebhook<JudgeResponse>({
    type: 'judge-request',
    playerViewpoint,
    fullDebateHistory: filteredHistory,
  });
}
