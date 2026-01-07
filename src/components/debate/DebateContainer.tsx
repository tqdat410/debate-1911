'use client';

import { useState, useRef, useEffect } from 'react';
import { DebateState, Viewpoint, DebateMessage, JudgeResponse } from '@/lib/types';
import { startDebate, submitArgument, requestJudgment } from '@/lib/api';
import { ViewpointSelector } from './ViewpointSelector';
import { DebateThread } from './DebateThread';
import { ArgumentInput } from './ArgumentInput';

const initialState: DebateState = {
  phase: 'select',
  playerViewpoint: null,
  roundNumber: 1,
  debateHistory: [],
  isLoading: false,
  error: null,
};

// Viewpoint labels
const viewpointLabels = {
  objective: 'Thời thế tạo anh hùng',
  subjective: 'Anh hùng tạo thời thế',
};

// Round info
const roundInfo = [
  { name: 'Trình bày quan điểm', short: 'Vòng 1' },
  { name: 'Phản biện', short: 'Vòng 2' },
  { name: 'Kết luận', short: 'Vòng 3' },
];

export function DebateContainer() {
  const [state, setState] = useState<DebateState>(initialState);
  const [verdict, setVerdict] = useState<JudgeResponse | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Check if scrolled to bottom
  useEffect(() => {
    const scrollEl = scrollRef.current;
    if (!scrollEl) return;

    const handleScroll = () => {
      // Just track scrolling for potential future features
    };

    scrollEl.addEventListener('scroll', handleScroll);
    return () => scrollEl.removeEventListener('scroll', handleScroll);
  }, []);


  const handleSelectViewpoint = async (viewpoint: Viewpoint) => {
    // Immediately transition to chat screen with loading state
    setState(prev => ({
      ...prev,
      phase: 'debate',
      isLoading: true,
      playerViewpoint: viewpoint,
      error: null
    }));

    try {
      const response = await startDebate(viewpoint);

      const aiMessage: DebateMessage = {
        speaker: 'ai',
        text: response.opponentArgument,
        round: 1,
      };

      setState(prev => ({
        ...prev,
        debateHistory: [aiMessage],
        isLoading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Có lỗi xảy ra',
      }));
    }
  };

  const handleSubmitArgument = async (argumentText: string) => {
    if (!state.playerViewpoint) return;

    const currentRound = state.roundNumber;
    const playerMessage: DebateMessage = {
      speaker: 'player',
      text: argumentText,
      round: currentRound,
    };

    const updatedHistory = [...state.debateHistory, playerMessage];

    // Optimistic update: Update round/phase immediately so UI reflects "Next Round" or "Judging"
    setState(prev => ({
      ...prev,
      debateHistory: updatedHistory,
      roundNumber: currentRound < 3 ? currentRound + 1 : currentRound,
      phase: currentRound >= 3 ? 'judging' : prev.phase,
      isLoading: true,
      error: null,
    }));

    try {
      // If this is the last round (round 3), request judgment after player's response
      if (currentRound >= 3) {
        
        const judgeResponse = await requestJudgment(state.playerViewpoint, updatedHistory);

        // Validate judge response
        if (!judgeResponse.success) {
          throw new Error('Hội đồng không thể đánh giá. Vui lòng thử lại.');
        }

        // Ensure required fields exist with fallbacks
        const safeResponse: JudgeResponse = {
          ...judgeResponse,
          message: judgeResponse.message || 'Hội đồng đã hoàn thành đánh giá cuộc tranh luận.',
          winner: judgeResponse.winner || 'draw',
          playerScore: judgeResponse.playerScore || { argumentation: { structure: 0, thesis: 0, rebuttal: 0 }, evidence: { accuracy: 0, relevance: 0, diversity: 0 }, persuasion: { language: 0, consistency: 0 }, bonus: 0, total: 0 },
          aiScore: judgeResponse.aiScore || { argumentation: { structure: 0, thesis: 0, rebuttal: 0 }, evidence: { accuracy: 0, relevance: 0, diversity: 0 }, persuasion: { language: 0, consistency: 0 }, bonus: 0, total: 0 },
          breakdown: judgeResponse.breakdown || '',
          keyMoment: judgeResponse.keyMoment || '',
        };

        // Format full judge response for display
        const winnerText = safeResponse.winner === 'player' ? '🏆 NGƯỜI CHƠI CHIẾN THẮNG!' 
          : safeResponse.winner === 'ai' ? '🤖 AI CHIẾN THẮNG!' 
          : '🤝 HÒA!';
        
        const playerTotal = safeResponse.playerScore.total || 0;
        const aiTotal = safeResponse.aiScore.total || 0;
        
        const formattedMessage = `${safeResponse.message}

━━━━━━━━━━━━━━━━━━━━━━
${winnerText}
━━━━━━━━━━━━━━━━━━━━━━

📊 BẢNG ĐIỂM:

👤 Người chơi: ${playerTotal}/100 điểm
• Lập luận: ${(safeResponse.playerScore.argumentation?.structure || 0) + (safeResponse.playerScore.argumentation?.thesis || 0) + (safeResponse.playerScore.argumentation?.rebuttal || 0)}/30
• Dẫn chứng: ${(safeResponse.playerScore.evidence?.accuracy || 0) + (safeResponse.playerScore.evidence?.relevance || 0) + (safeResponse.playerScore.evidence?.diversity || 0)}/40
• Thuyết phục: ${(safeResponse.playerScore.persuasion?.language || 0) + (safeResponse.playerScore.persuasion?.consistency || 0)}/20
• Điểm thưởng: ${safeResponse.playerScore.bonus >= 0 ? '+' : ''}${safeResponse.playerScore.bonus || 0}

🤖 AI Đối thủ: ${aiTotal}/100 điểm
• Lập luận: ${(safeResponse.aiScore.argumentation?.structure || 0) + (safeResponse.aiScore.argumentation?.thesis || 0) + (safeResponse.aiScore.argumentation?.rebuttal || 0)}/30
• Dẫn chứng: ${(safeResponse.aiScore.evidence?.accuracy || 0) + (safeResponse.aiScore.evidence?.relevance || 0) + (safeResponse.aiScore.evidence?.diversity || 0)}/40
• Thuyết phục: ${(safeResponse.aiScore.persuasion?.language || 0) + (safeResponse.aiScore.persuasion?.consistency || 0)}/20
• Điểm thưởng: ${safeResponse.aiScore.bonus >= 0 ? '+' : ''}${safeResponse.aiScore.bonus || 0}

${safeResponse.breakdown ? `📝 PHÂN TÍCH:\n${safeResponse.breakdown}` : ''}

${safeResponse.keyMoment ? `⭐ ĐIỂM NHẤN QUYẾT ĐỊNH:\n${safeResponse.keyMoment}` : ''}`;

        // Add judge message to chat history
        const judgeMessage: DebateMessage = {
          speaker: 'judge',
          text: formattedMessage.trim(),
          round: 4, // Special round for judge
        };

        setVerdict(safeResponse);
        setState(prev => ({
          ...prev,
          phase: 'verdict',
          debateHistory: [...prev.debateHistory, judgeMessage], // Append to current history
          isLoading: false,
        }));
      } else {
        // Get AI's response for next round
        const response = await submitArgument(
          state.playerViewpoint,
          argumentText,
          currentRound + 1, // Target round (next round)
          updatedHistory
        );

        const aiMessage: DebateMessage = {
          speaker: 'ai',
          text: response.opponentArgument,
          round: currentRound + 1,
        };

        setState(prev => ({
          ...prev,
          debateHistory: [...prev.debateHistory, aiMessage], // Append to current history
          // roundNumber already updated optimistically
          isLoading: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        // Revert phase if needed, though 'debate' is safe fallback
        phase: currentRound >= 3 ? 'debate' : 'debate', 
        roundNumber: currentRound, // Revert round number on error
        isLoading: false,
        error: error instanceof Error ? error.message : 'Có lỗi xảy ra',
      }));
    }
  };

  const handlePlayAgain = () => {
    setState(initialState);
    setVerdict(null);
  };

  // Get AI viewpoint (opposite of player)
  const getAiViewpoint = () => {
    return state.playerViewpoint === 'objective' ? 'subjective' : 'objective';
  };

  // Render based on phase
  if (state.phase === 'select') {
    return (
      <ViewpointSelector
        onSelect={handleSelectViewpoint}
        isLoading={state.isLoading}
      />
    );
  }

  // Debate, judging, or verdict phase - all use chat layout
  return (
    <div
      className="h-screen flex flex-col relative"
      style={{
        backgroundColor: '#f8f5f0'
      }}
    >
      {/* Fixed Header with blur effect */}
      <header
        className="flex-shrink-0 flex items-center justify-between px-3 md:px-4 py-2 md:py-3 z-10"
        style={{
          backgroundColor: 'rgba(248, 245, 240, 0.92)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)'
        }}
      >
        {/* Left: New Game Button + Game Name */}
        <div className="flex items-center gap-2 md:gap-3">
          <button
            onClick={handlePlayAgain}
            className="flex items-center justify-center w-8 h-8 transition-all duration-200 hover:scale-110 hover:rotate-12 cursor-pointer"
            style={{ background: 'none', border: 'none', padding: 0 }}
            title="Trò chơi mới"
          >
            <img
              src="/new.svg"
              alt="Trò chơi mới"
              className="w-5 h-5 md:w-6 md:h-6"
              style={{ filter: 'brightness(0.3) sepia(0.2)' }}
            />
          </button>
          <h1
            className="hidden sm:block text-lg md:text-xl font-medium"
            style={{
              fontFamily: '"Luxurious Roman", serif',
              color: 'oklch(0.30 0.03 40)'
            }}
          >
            Debate 1911
          </h1>
        </div>

        {/* Center: Debate Info */}
        <div className="flex-1 text-center px-2">
          <h2
            className="text-sm md:text-lg font-medium"
            style={{
              fontFamily: '"Luxurious Roman", serif',
              color: 'oklch(0.25 0.03 40)'
            }}
          >
            <span className="hidden sm:inline">Cuộc Tranh Luận</span>
            <span className="sm:hidden">Debate 1911</span>
          </h2>
          <p
            className="text-xs md:text-sm truncate max-w-[260px] sm:max-w-none mx-auto"
            style={{
              fontFamily: '"Crimson Text", serif',
              color: 'oklch(0.45 0.03 40)'
            }}
          >
            <span>Bạn: </span>
            <span style={{ color: 'oklch(0.40 0.08 80)' }}>
              {/* Desktop Viewpoint */}
              <span className="hidden sm:inline">{viewpointLabels[state.playerViewpoint!]}</span>
              {/* Mobile Viewpoint */}
              <span className="sm:hidden">
                {state.playerViewpoint === 'objective' ? 'Khách quan' : 'Chủ quan'}
              </span>
            </span>
            <span className="mx-1 md:mx-2">vs</span>
            <span>AI: </span>
            <span style={{ color: 'oklch(0.45 0.10 25)' }}>
              {/* Desktop Viewpoint */}
              <span className="hidden sm:inline">{viewpointLabels[getAiViewpoint()]}</span>
              {/* Mobile Viewpoint */}
              <span className="sm:hidden">
                {getAiViewpoint() === 'objective' ? 'Khách quan' : 'Chủ quan'}
              </span>
            </span>
          </p>
        </div>

        {/* Right: Round Info */}
        <div className="text-right min-w-[60px] md:min-w-[100px]">
          <span
            className="text-xs md:text-base font-medium block"
            style={{
              fontFamily: '"Luxurious Roman", serif',
              color: state.phase === 'judging' || state.phase === 'verdict' ? 'oklch(0.40 0.08 280)' : 'oklch(0.30 0.03 40)'
            }}
          >
            {state.phase === 'judging' || state.phase === 'verdict' ? 'Phán quyết' : (
              <span>{roundInfo[state.roundNumber - 1]?.name || 'Kết thúc'}</span>
            )}
          </span>
          <p
            className="text-[10px] md:text-xs"
            style={{
              fontFamily: '"Crimson Text", serif',
              color: 'oklch(0.50 0.02 40)'
            }}
          >
            {state.phase === 'judging' || state.phase === 'verdict' ? 'Hội đồng' : `(${state.roundNumber}/3)`}
          </p>
        </div>
      </header>

      {/* Fade effect under header */}
      <div
        className="h-8 flex-shrink-0 pointer-events-none z-10 -mt-1"
        style={{
          background: 'linear-gradient(to bottom, #f8f5f0, transparent)'
        }}
      />

      {/* Error display */}
      {state.error && (
        <div
          className="mx-4 p-4 rounded-lg flex-shrink-0"
          style={{ backgroundColor: 'oklch(0.90 0.08 25)', color: 'oklch(0.35 0.10 25)' }}
        >
          <p className="text-sm" style={{ fontFamily: '"Crimson Text", serif' }}>{state.error}</p>
          <button
            className="mt-2 text-sm underline"
            onClick={() => setState(prev => ({ ...prev, error: null }))}
          >
            Đóng
          </button>
        </div>
      )}

      {/* Scrollable Chat Area with custom scrollbar */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto custom-scrollbar -mt-4"
      >
        <DebateThread
          messages={state.debateHistory}
          playerViewpoint={state.playerViewpoint!}
          currentRound={state.roundNumber}
          isLoading={state.isLoading}
          isJudging={state.phase === 'judging'}
        />
      </div>

      {/* Fixed Input Area - Always visible, disabled when not debate phase */}
      <div className="flex-shrink-0">
        <ArgumentInput
          onSubmit={handleSubmitArgument}
          isLoading={state.isLoading}
          currentRound={state.roundNumber}
          disabled={state.phase !== 'debate' || state.isLoading}
        />
      </div>
    </div>
  );
}
