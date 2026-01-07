'use client';

import { useEffect, useRef, useCallback } from 'react';
import { DebateMessage, Viewpoint } from '@/lib/types';
import { ArgumentCard } from './ArgumentCard';

const roundNames = [
  'Trình bày quan điểm',
  'Phản biện',
  'Kết luận',
];

interface DebateThreadProps {
  messages: DebateMessage[];
  playerViewpoint: Viewpoint;
  currentRound: number;
  isLoading: boolean;
  isJudging?: boolean; // New prop for judging state
}

export function DebateThread({ messages, playerViewpoint, currentRound, isLoading, isJudging }: DebateThreadProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  // Auto-scroll when loading starts (new message coming)
  useEffect(() => {
    if (isLoading || isJudging) {
      scrollToBottom();
    }
  }, [isLoading, isJudging, scrollToBottom]);

  // Auto-scroll when player message is added
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.speaker === 'player') {
      scrollToBottom();
    }
  }, [messages.length, scrollToBottom]);

  return (
    <div className="flex flex-col h-full p-4 md:p-6">
      <div className="max-w-3xl mx-auto w-full">
        {messages.length === 0 && !isLoading && (
          <div
            className="text-center py-12"
            style={{
              fontFamily: '"Crimson Text", serif',
              color: 'oklch(0.50 0.02 40)'
            }}
          >
            <p className="text-lg italic">Cuộc tranh luận sắp bắt đầu...</p>
          </div>
        )}

        {messages.map((message, index) => (
          <ArgumentCard
            key={`${message.speaker}-${message.round}-${index}`}
            message={message}
            isPlayer={message.speaker === 'player'}
            onTyping={(message.speaker === 'ai' || message.speaker === 'judge') ? scrollToBottom : undefined}
          />
        ))}

        {/* AI Loading indicator */}
        {isLoading && !isJudging && (
          <div className="flex justify-start animate-fade-in mb-6">
            <div className="flex gap-3">
              {/* AI Avatar */}
              <div
                className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium"
                style={{
                  fontFamily: '"Luxurious Roman", serif',
                  backgroundColor: 'oklch(0.30 0.04 40)',
                  color: 'oklch(0.90 0.02 40)'
                }}
              >
                AI
              </div>

              {/* Typing indicator */}
              <div className="flex flex-col gap-1">
                <span
                  className="text-xs"
                  style={{
                    fontFamily: '"Crimson Text", serif',
                    color: 'oklch(0.45 0.03 40)'
                  }}
                >
                  Đối thủ AI đang {roundNames[currentRound - 1] || `Vòng ${currentRound}`}...
                </span>
                <div
                  className="p-4 rounded-2xl rounded-tl-sm"
                  style={{
                    backgroundColor: 'oklch(0.92 0.02 40)',
                    border: '1px solid oklch(0.85 0.02 40)',
                    width: 'fit-content'
                  }}
                >
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'oklch(0.50 0.03 40)', animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'oklch(0.50 0.03 40)', animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'oklch(0.50 0.03 40)', animationDelay: '300ms' }}></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Judge Loading indicator */}
        {isJudging && (
          <div className="flex justify-start animate-fade-in mb-6">
            <div className="flex gap-3">
              {/* Judge Avatar */}
              <div
                className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium"
                style={{
                  fontFamily: '"Luxurious Roman", serif',
                  backgroundColor: 'oklch(0.40 0.08 280)',
                  color: 'oklch(0.95 0.01 280)'
                }}
              >
                HĐ
              </div>

              {/* Typing indicator */}
              <div className="flex flex-col gap-1">
                <span
                  className="text-xs"
                  style={{
                    fontFamily: '"Crimson Text", serif',
                    color: 'oklch(0.45 0.05 280)'
                  }}
                >
                  Hội đồng đang xem xét và đưa ra phán quyết...
                </span>
                <div
                  className="p-4 rounded-2xl rounded-tl-sm"
                  style={{
                    backgroundColor: 'oklch(0.94 0.03 280)',
                    border: '1px solid oklch(0.85 0.05 280)',
                    width: 'fit-content'
                  }}
                >
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'oklch(0.50 0.06 280)', animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'oklch(0.50 0.06 280)', animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'oklch(0.50 0.06 280)', animationDelay: '300ms' }}></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Scroll anchor */}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
