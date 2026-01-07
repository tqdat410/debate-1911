'use client';

import { JudgeResponse, DetailedScore } from '@/lib/types';

interface VerdictPanelProps {
  verdict: JudgeResponse;
  onPlayAgain: () => void;
}

// Helper to safely get score values
function getScoreValue(score: DetailedScore | undefined, path: string): number {
  if (!score) return 0;
  const parts = path.split('.');
  let value: unknown = score;
  for (const part of parts) {
    if (value && typeof value === 'object' && part in value) {
      value = (value as Record<string, unknown>)[part];
    } else {
      return 0;
    }
  }
  return typeof value === 'number' ? value : 0;
}

export function VerdictPanel({ verdict, onPlayAgain }: VerdictPanelProps) {
  const playerScore = verdict.playerScore;
  const aiScore = verdict.aiScore;

  const winnerText = {
    player: '🏆 Bạn Thắng!',
    ai: '🤖 AI Thắng!',
    draw: '🤝 Hòa!',
  };

  const winnerColor = {
    player: 'oklch(0.45 0.15 145)',
    ai: 'oklch(0.45 0.12 25)',
    draw: 'oklch(0.50 0.12 85)',
  };

  // Score item type
  type ScoreItem = {
    label: string;
    player: number;
    ai: number;
    max: number;
    isBonus?: boolean;
  };

  // Score breakdown items for new detailed scoring
  const scoreBreakdown: { category: string; items: ScoreItem[] }[] = [
    {
      category: 'Lập luận (30đ)',
      items: [
        { label: 'Cấu trúc logic', player: getScoreValue(playerScore, 'argumentation.structure'), ai: getScoreValue(aiScore, 'argumentation.structure'), max: 10 },
        { label: 'Thesis statement', player: getScoreValue(playerScore, 'argumentation.thesis'), ai: getScoreValue(aiScore, 'argumentation.thesis'), max: 10 },
        { label: 'Phản biện', player: getScoreValue(playerScore, 'argumentation.rebuttal'), ai: getScoreValue(aiScore, 'argumentation.rebuttal'), max: 10 },
      ]
    },
    {
      category: 'Dẫn chứng (40đ)',
      items: [
        { label: 'Độ chính xác', player: getScoreValue(playerScore, 'evidence.accuracy'), ai: getScoreValue(aiScore, 'evidence.accuracy'), max: 15 },
        { label: 'Sự liên quan', player: getScoreValue(playerScore, 'evidence.relevance'), ai: getScoreValue(aiScore, 'evidence.relevance'), max: 15 },
        { label: 'Đa dạng nguồn', player: getScoreValue(playerScore, 'evidence.diversity'), ai: getScoreValue(aiScore, 'evidence.diversity'), max: 10 },
      ]
    },
    {
      category: 'Thuyết phục (20đ)',
      items: [
        { label: 'Ngôn ngữ học thuật', player: getScoreValue(playerScore, 'persuasion.language'), ai: getScoreValue(aiScore, 'persuasion.language'), max: 10 },
        { label: 'Giữ vững quan điểm', player: getScoreValue(playerScore, 'persuasion.consistency'), ai: getScoreValue(aiScore, 'persuasion.consistency'), max: 10 },
      ]
    },
    {
      category: 'Điểm thưởng/phạt',
      items: [
        { label: 'Bonus', player: getScoreValue(playerScore, 'bonus'), ai: getScoreValue(aiScore, 'bonus'), max: 10, isBonus: true },
      ]
    }
  ];

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: 'oklch(0.96 0.01 40)' }}
    >
      <div
        className="max-w-2xl w-full rounded-2xl p-8 shadow-lg"
        style={{ backgroundColor: 'oklch(0.98 0.01 40)', border: '1px solid oklch(0.85 0.02 40)' }}
      >
        {/* Header */}
        <h1
          className="text-3xl text-center mb-8 pb-4 border-b"
          style={{
            fontFamily: '"Luxurious Roman", serif',
            color: 'oklch(0.25 0.03 40)',
            borderColor: 'oklch(0.85 0.02 40)'
          }}
        >
          Phán Quyết Của Hội Đồng
        </h1>

        {/* Winner announcement */}
        <div className="text-center py-6">
          <h2
            className="text-4xl font-bold mb-4"
            style={{
              fontFamily: '"Luxurious Roman", serif',
              color: winnerColor[verdict.winner || 'draw']
            }}
          >
            {winnerText[verdict.winner || 'draw']}
          </h2>

          <div className="flex justify-center gap-8 mt-6">
            <div className="text-center">
              <p
                className="text-sm mb-1"
                style={{ fontFamily: '"Crimson Text", serif', color: 'oklch(0.50 0.02 40)' }}
              >
                Điểm của bạn
              </p>
              <p
                className="text-4xl font-bold"
                style={{ fontFamily: '"Luxurious Roman", serif', color: 'oklch(0.35 0.04 40)' }}
              >
                {playerScore?.total || 0}
              </p>
              <p
                className="text-xs"
                style={{ fontFamily: '"Crimson Text", serif', color: 'oklch(0.55 0.02 40)' }}
              >
                / 100
              </p>
            </div>
            <div
              className="text-2xl font-bold self-center"
              style={{ color: 'oklch(0.60 0.02 40)' }}
            >
              vs
            </div>
            <div className="text-center">
              <p
                className="text-sm mb-1"
                style={{ fontFamily: '"Crimson Text", serif', color: 'oklch(0.50 0.02 40)' }}
              >
                Điểm của AI
              </p>
              <p
                className="text-4xl font-bold"
                style={{ fontFamily: '"Luxurious Roman", serif', color: 'oklch(0.45 0.03 40)' }}
              >
                {aiScore?.total || 0}
              </p>
              <p
                className="text-xs"
                style={{ fontFamily: '"Crimson Text", serif', color: 'oklch(0.55 0.02 40)' }}
              >
                / 100
              </p>
            </div>
          </div>
        </div>

        {/* Score breakdown */}
        <div
          className="rounded-xl p-4 my-6"
          style={{ backgroundColor: 'oklch(0.94 0.02 40)' }}
        >
          <h3
            className="font-semibold mb-4"
            style={{ fontFamily: '"Luxurious Roman", serif', color: 'oklch(0.30 0.03 40)' }}
          >
            Bảng điểm chi tiết (thang 100)
          </h3>

          {scoreBreakdown.map((section, sectionIdx) => (
            <div key={sectionIdx} className="mb-4 last:mb-0">
              <h4
                className="text-sm font-medium mb-2"
                style={{ fontFamily: '"Crimson Text", serif', color: 'oklch(0.40 0.04 40)' }}
              >
                {section.category}
              </h4>
              {section.items.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-1.5 border-b last:border-0"
                  style={{ borderColor: 'oklch(0.88 0.02 40)' }}
                >
                  <span
                    className="text-sm"
                    style={{ fontFamily: '"Crimson Text", serif', color: 'oklch(0.45 0.02 40)' }}
                  >
                    {item.label}
                  </span>
                  <div className="flex items-center gap-4 text-sm">
                    <span style={{ color: item.player > item.ai ? 'oklch(0.45 0.12 145)' : 'oklch(0.45 0.03 40)' }}>
                      Bạn: <b>{item.isBonus ? (item.player >= 0 ? '+' : '') : ''}{item.player}</b>
                      {!item.isBonus && `/${item.max}`}
                    </span>
                    <span style={{ color: item.ai > item.player ? 'oklch(0.45 0.10 25)' : 'oklch(0.50 0.02 40)' }}>
                      AI: <b>{item.isBonus ? (item.ai >= 0 ? '+' : '') : ''}{item.ai}</b>
                      {!item.isBonus && `/${item.max}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Verdict text */}
        <div className="space-y-4 mb-6">
          {verdict.breakdown && (
            <div>
              <h3
                className="font-semibold mb-2"
                style={{ fontFamily: '"Luxurious Roman", serif', color: 'oklch(0.30 0.03 40)' }}
              >
                Giải thích cách tính điểm
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ fontFamily: '"Crimson Text", serif', color: 'oklch(0.40 0.02 40)' }}
              >
                {verdict.breakdown}
              </p>
            </div>
          )}

          {verdict.keyMoment && (
            <div>
              <h3
                className="font-semibold mb-2"
                style={{ fontFamily: '"Luxurious Roman", serif', color: 'oklch(0.30 0.03 40)' }}
              >
                Điểm quyết định
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ fontFamily: '"Crimson Text", serif', color: 'oklch(0.40 0.02 40)' }}
              >
                {verdict.keyMoment}
              </p>
            </div>
          )}
        </div>

        {/* Play again button */}
        <button
          onClick={onPlayAgain}
          className="w-full py-4 rounded-xl text-lg transition-all hover:opacity-90 cursor-pointer"
          style={{
            fontFamily: '"Luxurious Roman", serif',
            backgroundColor: 'oklch(0.35 0.04 40)',
            color: 'oklch(0.95 0.01 40)'
          }}
        >
          Chơi lại
        </button>
      </div>
    </div>
  );
}
