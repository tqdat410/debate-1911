'use client';

import { useState, useEffect } from 'react';
import { DebateMessage } from '@/lib/types';

interface ArgumentCardProps {
  message: DebateMessage;
  isPlayer: boolean;
  onTyping?: () => void; // Called during typewriter to scroll
}

const roundNames = [
  'Trình bày quan điểm',
  'Phản biện',
  'Kết luận',
];

const TYPEWRITER_DURATION_MS = 2500; // Fixed duration for typewriter effect

export function ArgumentCard({ message, isPlayer, onTyping }: ArgumentCardProps) {
  const roundName = roundNames[message.round - 1] || `Vòng ${message.round}`;
  const isJudge = message.speaker === 'judge';
  const isAI = message.speaker === 'ai';

  // Track the displayed text for typewriter effect
  const [displayedText, setDisplayedText] = useState(isPlayer ? message.text : '');
  const [isTyping, setIsTyping] = useState(!isPlayer && message.text.length > 0);

  useEffect(() => {
    // Player messages - always show full text immediately
    if (isPlayer) {
      setDisplayedText(message.text);
      setIsTyping(false);
      return;
    }

    // AI/Judge messages - typewriter effect
    if (!message.text) {
      setDisplayedText('');
      setIsTyping(false);
      return;
    }

    // If displayedText already equals message.text, no animation needed
    if (displayedText === message.text) {
      setIsTyping(false);
      return;
    }

    // Start typewriter animation
    const text = message.text;
    const charCount = text.length;
    const startIndex = displayedText.length; // Continue from where we left off
    const charDelay = Math.max(3, TYPEWRITER_DURATION_MS / charCount);

    let currentIndex = startIndex;
    setIsTyping(true);

    const interval = setInterval(() => {
      currentIndex++;
      const newText = text.slice(0, currentIndex);
      setDisplayedText(newText);

      // Scroll every 15 characters
      if (currentIndex % 15 === 0) {
        onTyping?.();
      }

      if (currentIndex >= charCount) {
        clearInterval(interval);
        setIsTyping(false);
        onTyping?.(); // Final scroll
      }
    }, charDelay);

    return () => clearInterval(interval);
  }, [message.text, isPlayer, displayedText, onTyping]); // Include all dependencies

  // Get avatar info based on speaker type
  const getAvatarInfo = () => {
    if (isJudge) {
      return {
        text: 'HĐ',
        bgColor: 'oklch(0.40 0.08 280)', // Purple for judge
        textColor: 'oklch(0.95 0.01 280)'
      };
    }
    return {
      text: 'AI',
      bgColor: 'oklch(0.30 0.04 40)',
      textColor: 'oklch(0.90 0.02 40)'
    };
  };

  // Get speaker label
  const getSpeakerLabel = () => {
    if (isJudge) return 'Hội Đồng Đánh Giá';
    if (isAI) return 'Đối Thủ AI';
    return 'Bạn';
  };

  // Get bubble styles based on speaker
  const getBubbleStyles = () => {
    if (isJudge) {
      return {
        backgroundColor: 'oklch(0.94 0.03 280)', // Light purple
        border: '1px solid oklch(0.85 0.05 280)'
      };
    }
    if (isPlayer) {
      return {
        backgroundColor: 'oklch(0.92 0.04 70)',
        border: '1px solid oklch(0.85 0.04 60)'
      };
    }
    return {
      backgroundColor: 'oklch(0.94 0.02 40)',
      border: '1px solid oklch(0.88 0.02 40)'
    };
  };

  const avatarInfo = getAvatarInfo();
  const bubbleStyles = getBubbleStyles();

  return (
    <div className={`flex ${isPlayer ? 'justify-end' : 'justify-start'} animate-fade-in mb-6`}>
      <div
        className={`flex gap-3 ${isPlayer ? 'flex-row-reverse' : 'flex-row'}`}
        style={{ maxWidth: '85%', minWidth: 0 }}
      >
        {/* Avatar - Show for AI and Judge */}
        {!isPlayer && (
          <div
            className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium"
            style={{
              fontFamily: '"Luxurious Roman", serif',
              backgroundColor: avatarInfo.bgColor,
              color: avatarInfo.textColor
            }}
          >
            {avatarInfo.text}
          </div>
        )}

        {/* Message Content */}
        <div className="flex flex-col gap-1" style={{ minWidth: 0, overflow: 'hidden' }}>
          {/* Name */}
          <span
            className={`text-xs ${isPlayer ? 'text-right' : 'text-left'}`}
            style={{
              fontFamily: '"Crimson Text", serif',
              color: isJudge ? 'oklch(0.45 0.05 280)' : 'oklch(0.45 0.03 40)'
            }}
          >
            {getSpeakerLabel()} {!isJudge && `• ${roundName}`}
            {isJudge && ' • Phán quyết'}
          </span>

          {/* Message bubble */}
          <div
            className={`p-4 rounded-2xl ${isPlayer ? 'rounded-tr-sm' : 'rounded-tl-sm'}`}
            style={{
              ...bubbleStyles,
              overflow: 'hidden',
              width: 'fit-content',
              minWidth: isPlayer ? '60px' : undefined,
              alignSelf: isPlayer ? 'flex-end' : 'flex-start'
            }}
          >
            <p
              style={{
                fontFamily: '"Crimson Text", serif',
                color: 'oklch(0.25 0.03 40)',
                fontSize: 'clamp(0.875rem, 2vw, 1rem)',
                lineHeight: '1.625',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
                minWidth: 0
              }}
            >
              {displayedText}
              {isTyping && <span className="animate-pulse">|</span>}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
