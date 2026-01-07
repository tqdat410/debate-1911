'use client';

import { Viewpoint } from '@/lib/types';
import Image from 'next/image';

interface ViewpointSelectorProps {
  onSelect: (viewpoint: Viewpoint) => void;
  isLoading: boolean;
}

export function ViewpointSelector({ onSelect, isLoading }: ViewpointSelectorProps) {
  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Left Side - Thời Thế Tạo Anh Hùng (Objective) */}
      <div 
        className={`relative flex-1 flex flex-col items-center justify-center p-8 md:p-16 cursor-pointer transition-all duration-500 group ${
          isLoading ? 'pointer-events-none opacity-70' : 'hover:flex-[1.15]'
        }`}
        onClick={() => !isLoading && onSelect('objective')}
        style={{ 
          clipPath: 'polygon(0 0, 100% 0, 85% 100%, 0% 100%)'
        }}
      >
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/tttah.jpg"
            alt="Thời thế tạo anh hùng"
            fill
            className="object-cover opacity-40 group-hover:opacity-100 transition-opacity duration-500"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-br from-amber-50/80 via-amber-100/70 to-amber-200/60" />
        </div>

        <div className="max-w-md text-center z-10 transition-transform duration-300 group-hover:scale-105">
          <h2 
            className="text-3xl md:text-5xl lg:text-6xl mb-6 transition-all duration-300"
            style={{ 
              fontFamily: '"Luxurious Roman", serif',
              color: 'oklch(0.25 0.03 40)',
              textShadow: '1px 1px 2px rgba(255,255,255,0.5)'
            }}
          >
            Thời Thế
          </h2>
          <h3 
            className="text-2xl md:text-3xl lg:text-4xl mb-8"
            style={{ 
              fontFamily: '"Luxurious Roman", serif',
              color: 'oklch(0.30 0.03 40)'
            }}
          >
            Tạo Anh Hùng
          </h3>
          <p 
            className="text-sm md:text-base leading-relaxed" 
            style={{ 
              fontFamily: '"Crimson Text", serif',
              color: 'oklch(0.35 0.02 40)'
            }}
          >
            Việc Nguyễn Tất Thành ra đi là một yêu cầu khách quan của lịch sử. 
            Dù có là Nguyễn Tất Thành hay một ai khác, thì thực tiễn xã hội lúc đó 
            cũng sẽ sản sinh ra một cá nhân thực hiện sứ mệnh này để giải quyết mâu thuẫn thời đại.
          </p>
          
          {/* Hover indicator */}
          <div className="mt-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <span 
              className="text-sm italic" 
              style={{ 
                fontFamily: '"Crimson Text", serif',
                color: 'oklch(0.40 0.02 40)'
              }}
            >
              {isLoading ? 'Đang tải...' : 'Nhấn để chọn lập trường này'}
            </span>
          </div>
        </div>
      </div>

      {/* Right Side - Anh Hùng Tạo Thời Thế (Subjective) */}
      <div 
        className={`relative flex-1 flex flex-col items-center justify-center p-8 md:p-16 cursor-pointer transition-all duration-500 group ${
          isLoading ? 'pointer-events-none opacity-70' : 'hover:flex-[1.15]'
        }`}
        onClick={() => !isLoading && onSelect('subjective')}
        style={{ 
          clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0% 100%)',
          marginLeft: '-10%'
        }}
      >
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/ahttt.jpg"
            alt="Anh hùng tạo thời thế"
            fill
            className="object-cover opacity-50 group-hover:opacity-100 transition-opacity duration-500"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-bl from-stone-800/80 via-stone-900/70 to-stone-950/60" />
        </div>

        <div className="max-w-md text-center z-10 transition-transform duration-300 group-hover:scale-105">
          <h2 
            className="text-3xl md:text-5xl lg:text-6xl mb-6 transition-all duration-300"
            style={{ 
              fontFamily: '"Luxurious Roman", serif',
              color: 'oklch(0.90 0.02 40)',
              textShadow: '1px 1px 3px rgba(0,0,0,0.5)'
            }}
          >
            Anh Hùng
          </h2>
          <h3 
            className="text-2xl md:text-3xl lg:text-4xl mb-8"
            style={{ 
              fontFamily: '"Luxurious Roman", serif',
              color: 'oklch(0.85 0.02 40)'
            }}
          >
            Tạo Thời Thế
          </h3>
          <p 
            className="text-sm md:text-base leading-relaxed" 
            style={{ 
              fontFamily: '"Crimson Text", serif',
              color: 'oklch(0.75 0.02 40)'
            }}
          >
            Đây hoàn toàn là một lựa chọn chủ quan, xuất phát từ lòng yêu nước, 
            nhãn quan chính trị độc lập và bản lĩnh phi thường của cá nhân Người. 
            Lịch sử có thể đã rẽ sang hướng khác nếu không có quyết định mang tính cá nhân đó.
          </p>
          
          {/* Hover indicator */}
          <div className="mt-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <span 
              className="text-sm italic" 
              style={{ 
                fontFamily: '"Crimson Text", serif',
                color: 'oklch(0.70 0.02 40)'
              }}
            >
              {isLoading ? 'Đang tải...' : 'Nhấn để chọn lập trường này'}
            </span>
          </div>
        </div>
      </div>

      {/* Center Title - Game Name with dynamic gradient */}
      {/* 
        ĐỔI MÀU TITLE Ở ĐÂY:
        - Phần đầu (Debate): thay đổi màu tại 'oklch(0.30 0.03 40)' 
        - Phần sau (1911): thay đổi màu tại 'oklch(0.85 0.02 40)'
        - Tăng lightness (0.xx) để sáng hơn, giảm để tối hơn
      */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-20 text-center">
        <h1 
          className="text-4xl md:text-5xl lg:text-6xl"
          style={{ 
            fontFamily: '"Luxurious Roman", serif',
          }}
        >
          <span style={{ color: 'oklch(0.30 0.03 40)' }}>Debate </span>
          <span style={{ color: 'oklch(0.85 0.02 40)', textShadow: '1px 1px 2px rgba(0,0,0,0.3)' }}>1911</span>
        </h1>
      </div>

      {/* ĐƯỜNG KẺ GIỮA MÀN HÌNH - Comment lại để xem UI không có đường này */}
      {/* 
      <div 
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background: 'linear-gradient(100deg, transparent 46%, oklch(0.50 0.04 40 / 0.4) 49%, oklch(0.50 0.04 40 / 0.4) 51%, transparent 54%)',
        }}
      />
      */}


    </div>
  );
}
