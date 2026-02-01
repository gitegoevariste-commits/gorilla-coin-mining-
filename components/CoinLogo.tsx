
import React from 'react';

interface CoinLogoProps {
  size?: number;
  className?: string;
}

const CoinLogo: React.FC<CoinLogoProps> = ({ size = 100, className = "" }) => {
  return (
    <div 
      className={`relative flex items-center justify-center ${className}`} 
      style={{ width: size, height: size }}
    >
      <svg 
        viewBox="0 0 100 100" 
        className="w-full h-full drop-shadow-2xl"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer Rim (Silver part of bimetallic coin) */}
        <defs>
          <linearGradient id="silverGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#e5e7eb', stopOpacity: 1 }} />
            <stop offset="50%" style={{ stopColor: '#9ca3af', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#d1d5db', stopOpacity: 1 }} />
          </linearGradient>
          
          <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#fde047', stopOpacity: 1 }} />
            <stop offset="50%" style={{ stopColor: '#eab308', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#a16207', stopOpacity: 1 }} />
          </linearGradient>

          <filter id="innerShadow">
            <feOffset dx="0" dy="1" />
            <feGaussianBlur stdDeviation="1" result="offset-blur" />
            <feComposite operator="out" in="SourceGraphic" in2="offset-blur" result="inverse" />
            <feFlood floodColor="black" floodOpacity="0.3" result="color" />
            <feComposite operator="in" in="color" in2="inverse" result="shadow" />
            <feComposite operator="over" in="shadow" in2="SourceGraphic" />
          </filter>
        </defs>

        {/* Outer Silver Ring */}
        <circle cx="50" cy="50" r="48" fill="url(#silverGradient)" stroke="#4b5563" strokeWidth="0.5" />
        <circle cx="50" cy="50" r="44" fill="none" stroke="#4b5563" strokeWidth="0.2" strokeDasharray="1,1" />

        {/* Inner Gold Core */}
        <circle cx="50" cy="50" r="34" fill="url(#goldGradient)" filter="url(#innerShadow)" stroke="#854d0e" strokeWidth="0.5" />
        
        {/* Decorative dots on gold rim */}
        {[...Array(24)].map((_, i) => (
          <circle 
            key={i}
            cx={50 + 31 * Math.cos((i * 15 * Math.PI) / 180)} 
            cy={50 + 31 * Math.sin((i * 15 * Math.PI) / 180)} 
            r="0.8" 
            fill="#854d0e" 
            opacity="0.5"
          />
        ))}

        {/* Central Gorilla Silhouette */}
        <path 
          d="M50 24c-3.5 0-6.5 2-8 5-1.5 0-3 1-3.5 2.5-.5 1.5 0 3 1 4 0 1-.5 2-.5 3.5 0 4 2 8 6 9.5-.5 1-1 2.5-1 4 0 4 3 7 7 7s7-3 7-7c0-1.5-.5-3-1-4 4-1.5 6-5.5 6-9.5 0-1.5-.5-2.5-.5-3.5 1-1 1.5-2.5 1-4-.5-1.5-2-2.5-3.5-2.5-1.5-3-4.5-5-8-5z"
          fill="#451a03"
          filter="url(#innerShadow)"
        />
        <path 
          d="M44 38c0-1 1-2 2-2s2 1 2 2-1 2-2 2-2-1-2-2zm10 0c0-1 1-2 2-2s2 1 2 2-1 2-2 2-2-1-2-2z"
          fill="#fde047"
          opacity="0.6"
        />

        {/* Rim Text */}
        <path id="rimTextPath" d="M 50, 50 m -40, 0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0" fill="none" />
        <text className="font-bold uppercase tracking-[0.2em]" style={{ fontSize: '4.5px', fill: '#1f2937' }}>
          <textPath xlinkHref="#rimTextPath" startOffset="25%" textAnchor="middle">
            GORILLA COIN • RWANDA • GCN
          </textPath>
        </text>
        <text className="font-black uppercase tracking-[0.1em]" style={{ fontSize: '4px', fill: '#1f2937' }}>
          <textPath xlinkHref="#rimTextPath" startOffset="75%" textAnchor="middle">
            AMAFARANGA IJANA • 100 • GCN
          </textPath>
        </text>
      </svg>
    </div>
  );
};

export default CoinLogo;
