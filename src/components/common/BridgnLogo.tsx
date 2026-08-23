import React from 'react';

interface BridgnLogoProps {
  className?: string;
  variant?: 'full' | 'horizontal' | 'icon' | 'badge';
  theme?: 'dark' | 'light' | 'white';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const BridgnLogo: React.FC<BridgnLogoProps> = ({
  className = '',
  variant = 'horizontal',
  theme = 'dark',
  size = 'md',
}) => {
  const isWhite = theme === 'white';
  const navyColor = isWhite ? '#FFFFFF' : '#0F1E38';
  const mintColor = '#00D284';
  const mintAccent = '#10B981';

  // Sizing mappings
  const heightMap = {
    sm: variant === 'full' ? 'h-14' : variant === 'icon' ? 'h-7 w-7' : 'h-7',
    md: variant === 'full' ? 'h-20' : variant === 'icon' ? 'h-9 w-9' : 'h-9',
    lg: variant === 'full' ? 'h-28' : variant === 'icon' ? 'h-12 w-12' : 'h-12',
    xl: variant === 'full' ? 'h-36' : variant === 'icon' ? 'h-16 w-16' : 'h-16',
  };

  if (variant === 'icon') {
    return (
      <div className={`relative flex items-center justify-center ${heightMap[size]} ${className}`}>
        <svg viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          {/* Top Navy Arch */}
          <path
            d="M20 70C25 35 50 18 90 26C72 26 48 36 38 70H20Z"
            fill={isWhite ? '#FFFFFF' : '#0F1E38'}
          />
          {/* Mint Green Arrow Bridge */}
          <path
            d="M36 62C46 38 68 32 94 44L90 32L108 50L86 62L91 50C70 41 50 46 42 62H36Z"
            fill={mintColor}
          />
          {/* Apostrophe droplet indicator */}
          <path
            d="M74 74C74 70 78 66 82 66C86 66 88 69 87 74C85 81 78 88 74 92C75 88 74 77 74 74Z"
            fill={mintColor}
          />
        </svg>
      </div>
    );
  }

  if (variant === 'badge') {
    return (
      <div
        className={`w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-xs ring-1 ring-emerald-500/30 overflow-hidden p-1 ${className}`}
      >
        <svg viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <path d="M15 55C20 28 42 14 75 20C60 20 40 28 30 55H15Z" fill="#FFFFFF" />
          <path d="M28 48C36 30 54 25 76 34L72 24L88 38L70 48L74 38C56 32 40 36 34 48H28Z" fill="#00D284" />
          <path d="M60 58C60 55 63 52 66 52C69 52 71 54 70 58C68 64 63 69 60 72C61 69 60 60 60 58Z" fill="#00D284" />
        </svg>
      </div>
    );
  }

  if (variant === 'full') {
    return (
      <div className={`flex flex-col items-center select-none ${className}`}>
        <svg viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={`${heightMap[size]} w-auto`}>
          {/* Upper Navy Arch */}
          <path
            d="M130 105C142 55 185 30 250 42C220 42 178 58 160 105H130Z"
            fill={navyColor}
          />
          {/* Inner Mint Green Sweeping Arrow */}
          <path
            d="M152 94C168 58 208 48 252 68L245 50L275 78L240 96L247 78C212 63 178 72 164 94H152Z"
            fill={mintColor}
          />

          {/* Main BRIDG'N Typography */}
          <text
            x="75"
            y="170"
            fill={navyColor}
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            fontWeight="900"
            fontSize="54"
            letterSpacing="-0.02em"
          >
            BRIDG
          </text>

          {/* Styled Mint Apostrophe */}
          <path
            d="M262 134C262 127 267 122 273 122C278 122 282 126 280 133C277 143 268 153 262 158C264 152 262 138 262 134Z"
            fill={mintColor}
          />

          {/* 'N' Character */}
          <text
            x="286"
            y="170"
            fill={navyColor}
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            fontWeight="900"
            fontSize="54"
            letterSpacing="-0.02em"
          >
            N
          </text>

          {/* Registered Symbol ® */}
          <circle cx="338" cy="132" r="6" stroke={navyColor} strokeWidth="1.5" fill="none" />
          <text
            x="338"
            y="135"
            fill={navyColor}
            fontFamily="sans-serif"
            fontSize="8"
            fontWeight="bold"
            textAnchor="middle"
          >
            R
          </text>

          {/* Tagline 1: Modern Capital, Seamlessly Bridged */}
          <text
            x="200"
            y="202"
            fill={navyColor}
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            fontWeight="600"
            fontSize="14.5"
            textAnchor="middle"
            letterSpacing="0.01em"
          >
            Modern Capital, Seamlessly Bridged
          </text>

          {/* Tagline 2: FINANCIAL TECHNOLOGY SOLUTIONS */}
          <text
            x="200"
            y="222"
            fill={isWhite ? '#CBD5E1' : '#334155'}
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            fontWeight="700"
            fontSize="10"
            textAnchor="middle"
            letterSpacing="0.12em"
          >
            FINANCIAL TECHNOLOGY SOLUTIONS
          </text>
        </svg>
      </div>
    );
  }

  // Default: Horizontal Lockup (for Navbar & Compact Headers)
  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <svg viewBox="0 0 240 70" fill="none" xmlns="http://www.w3.org/2000/svg" className={`${heightMap[size]} w-auto`}>
        {/* Emblem Top Arch */}
        <path
          d="M10 52C16 24 38 10 72 16C58 16 38 24 28 52H10Z"
          fill={navyColor}
        />
        {/* Emblem Mint Green Arrow */}
        <path
          d="M24 46C32 28 52 23 74 33L70 23L86 37L68 47L72 37C54 30 38 34 32 46H24Z"
          fill={mintColor}
        />

        {/* BRIDG Text */}
        <text
          x="94"
          y="48"
          fill={navyColor}
          fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
          fontWeight="900"
          fontSize="32"
          letterSpacing="-0.03em"
        >
          BRIDG
        </text>

        {/* Mint Apostrophe */}
        <path
          d="M201 26C201 22 204 19 208 19C211 19 213 21 212 26C210 32 205 39 201 42C202 38 201 28 201 26Z"
          fill={mintColor}
        />

        {/* N Letter */}
        <text
          x="215"
          y="48"
          fill={navyColor}
          fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
          fontWeight="900"
          fontSize="32"
          letterSpacing="-0.03em"
        >
          N
        </text>

        {/* Small Registered Symbol */}
        <circle cx="236" cy="27" r="3.5" stroke={navyColor} strokeWidth="1" fill="none" />
        <text
          x="236"
          y="29"
          fill={navyColor}
          fontFamily="sans-serif"
          fontSize="5"
          fontWeight="bold"
          textAnchor="middle"
        >
          R
        </text>
      </svg>
    </div>
  );
};
