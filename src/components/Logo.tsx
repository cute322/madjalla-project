import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  hideText?: boolean;
  variant?: 'light' | 'dark' | 'color';
}

const Logo: React.FC<LogoProps> = ({ className = '', size = 40, hideText = false, variant = 'color' }) => {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          {/* Subtle elegant arch */}
          <path
            d="M30 75V40C30 28.9543 38.9543 20 50 20C61.0457 20 70 28.9543 70 40V75"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            className="text-secondary opacity-80"
          />

          {/* Central Column - Clean Line */}
          <path
            d="M50 25V75"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="text-secondary/40"
          />

          {/* Foundation / Foundation Base */}
          <path
            d="M20 75H80"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            className="text-slate-900 dark:text-white"
          />

          {/* Discovery Star - Minimalist */}
          <path
            d="M50 10L52 16L58 18L52 20L50 26L48 20L42 18L48 16L50 10Z"
            fill="currentColor"
            className="text-secondary"
          />
        </svg>
      </div>

      {!hideText && (
        <div className="flex flex-col pr-4 border-r-2 border-slate-100 dark:border-slate-800">
          <h1 className={`font-serif font-bold tracking-tight whitespace-nowrap leading-none ${
            variant === 'light' ? 'text-white text-xl' : 'text-slate-900 dark:text-white text-xl'
          }`}>
            المجلة <span className="text-secondary">الأثرية</span>
          </h1>
          <span className={`text-[9px] font-black uppercase tracking-[0.4em] mt-1.5 ${
            variant === 'light' ? 'text-white/40' : 'text-slate-400 dark:text-slate-500'
          }`}>
            Archaeological Magazine
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;
