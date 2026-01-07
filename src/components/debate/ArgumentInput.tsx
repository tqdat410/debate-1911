'use client';

import { useState, useRef, useEffect } from 'react';

interface ArgumentInputProps {
  onSubmit: (argument: string) => void;
  isLoading: boolean;
  currentRound: number;
  disabled?: boolean;
  draftValue?: string;
}

// Round info
const roundNames = [
  'Trình bày quan điểm',
  'Phản biện',
  'Kết luận',
];

const LINE_HEIGHT = 24; // pixels per line
const MAX_LINES = 10;
const MIN_HEIGHT = 60; // minimum height in pixels

export function ArgumentInput({ onSubmit, isLoading, currentRound, disabled, draftValue }: ArgumentInputProps) {
  const [argument, setArgument] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Sync draftValue to state when it changes
  useEffect(() => {
    if (draftValue) {
      setArgument(draftValue);
    }
  }, [draftValue]);

  // Auto-resize textarea based on content
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Reset height to calculate new scroll height
    textarea.style.height = 'auto';
    
    // Calculate new height
    const scrollHeight = textarea.scrollHeight;
    const maxHeight = LINE_HEIGHT * MAX_LINES + 48; // Add padding
    const newHeight = Math.min(Math.max(scrollHeight, MIN_HEIGHT), maxHeight);
    
    textarea.style.height = `${newHeight}px`;
  }, [argument]);

  const handleSubmit = () => {
    if (argument.trim() && !isLoading && !disabled) {
      onSubmit(argument.trim());
      setArgument('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const placeholders = [
    'Trình bày lập luận của bạn cho vòng 1...',
    'Phản bác và bổ sung bằng chứng...',
    'Tổng kết và khẳng định quan điểm...',
  ];

  return (
    <div className="px-4 pb-4">
      <div className="max-w-3xl mx-auto">
        {/* Input container with button inside */}
        <div 
          className="relative rounded-2xl overflow-hidden"
          style={{ 
            border: '1px solid oklch(0.80 0.02 40)',
            backgroundColor: 'oklch(0.98 0.01 40)'
          }}
        >
          {/* Fade effect at top when content is too long */}
          <div 
            className="absolute top-0 left-0 right-0 h-4 pointer-events-none z-10 rounded-t-2xl"
            style={{
              background: 'linear-gradient(to bottom, oklch(0.98 0.01 40), transparent)'
            }}
          />
          
          <textarea
            ref={textareaRef}
            value={argument}
            onChange={(e) => setArgument(e.target.value.slice(0, 1000))}
            onKeyDown={handleKeyDown}
            placeholder={placeholders[Math.min(currentRound - 1, 2)]}
            disabled={isLoading || disabled}
            maxLength={1000}
            className="w-full p-4 pb-12 resize-none focus:outline-none bg-transparent custom-scrollbar"
            style={{ 
              fontFamily: '"Crimson Text", serif',
              color: 'oklch(0.25 0.03 40)',
              minHeight: `${MIN_HEIGHT}px`,
              maxHeight: `${LINE_HEIGHT * MAX_LINES + 48}px`,
              lineHeight: `${LINE_HEIGHT}px`
            }}
          />
          
          {/* Bottom bar inside input */}
          <div 
            className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-4 py-2"
            style={{ backgroundColor: 'oklch(0.98 0.01 40)' }}
          >
            {/* Left: Round info */}
            <div className="flex items-center gap-2">
              <span 
                className="text-sm"
                style={{ 
                  fontFamily: '"Crimson Text", serif',
                  color: 'oklch(0.50 0.02 40)'
                }}
              >
                Vòng {currentRound}/3: {roundNames[currentRound - 1] || 'Kết thúc'}
              </span>
            </div>

            {/* Right: Character counter and Send button */}
            <div className="flex items-center gap-3">
              {/* Character counter */}
              <span 
                className="text-xs"
                style={{ 
                  fontFamily: '"Crimson Text", serif',
                  color: argument.length > 900 ? 'oklch(0.55 0.15 30)' : 'oklch(0.55 0.02 40)'
                }}
              >
                {argument.length}/1000
              </span>
            <button
              onClick={handleSubmit}
              disabled={!argument.trim() || isLoading || disabled}
              className="flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200 disabled:opacity-30"
              style={{ 
                backgroundColor: argument.trim() && !isLoading ? 'oklch(0.45 0.08 45)' : 'oklch(0.85 0.02 40)',
                color: 'white'
              }}
            >
              {isLoading ? (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  width="16" 
                  height="16" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                >
                  <path d="M12 19V5M5 12l7-7 7 7"/>
                </svg>
              )}
            </button>
            </div>
          </div>
        </div>
        
        {/* Warning text */}
        <p 
          className="text-xs mt-2 text-center"
          style={{ 
            fontFamily: '"Crimson Text", serif',
            color: 'oklch(0.55 0.02 40)'
          }}
        >
          AI có thể đưa ra thông tin không chính xác. Vui lòng kiểm tra và không nên tin hoàn toàn.
        </p>
      </div>
    </div>
  );
}
