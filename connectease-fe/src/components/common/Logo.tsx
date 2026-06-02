import React from 'react';

interface LogoProps {
  showText?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ showText = true, className = "" }) => {
  return (
    <div className={`logo-container ${className}`}>
      <div className="logo-symbol">
        <svg viewBox="0 0 40 40" className="logo-svg">
          <defs>
            <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--primary)" />
              <stop offset="100%" stopColor="var(--accent)" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path 
            d="M20 5C11.7 5 5 11.7 5 20C5 28.3 11.7 35 20 35C28.3 35 35 28.3 35 20" 
            stroke="url(#logoGradient)" 
            strokeWidth="3.5" 
            fill="none" 
            strokeLinecap="round"
            filter="url(#glow)"
          />
          <circle cx="20" cy="20" r="4" fill="url(#logoGradient)" filter="url(#glow)" />
          <path 
            d="M20 20L32 8M20 20L32 32M20 20L8 8" 
            stroke="url(#logoGradient)" 
            strokeWidth="2" 
            strokeDasharray="1 3"
            opacity="0.6"
          />
        </svg>
      </div>
      {showText && (
        <span className="logo-text">
          Connect<span className="text-accent">Ease</span>
        </span>
      )}
    </div>
  );
};
