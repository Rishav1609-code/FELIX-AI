import React, { useState } from 'react';

export const FELIX_LOGO_SRC = '/assets/aistudio/17951326161041_0b9b11b6.png';

interface FelixLogoProps {
  size?: number;
  variant?: 'dark' | 'light' | 'auto';
  className?: string;
}

export const FelixLogo: React.FC<FelixLogoProps> = ({
  size = 32,
  variant = 'auto',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const ringClasses =
    variant === 'light'
      ? 'border border-black/[0.08] shadow-[0_6px_18px_rgba(37,99,235,0.16)]'
      : variant === 'dark'
      ? 'border border-white/[0.12] shadow-[0_8px_22px_rgba(37,99,235,0.28)]'
      : 'border border-black/[0.08] dark:border-white/[0.12] shadow-[0_6px_18px_rgba(37,99,235,0.16)] dark:shadow-[0_8px_22px_rgba(37,99,235,0.28)]';

  const radius = Math.max(7, Math.round(size * 0.27));

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden select-none bg-[#0E131D] ${ringClasses} ${className}`}
      style={{ width: size, height: size, borderRadius: radius }}
    >
      {!imgError ? (
        <img
          src={FELIX_LOGO_SRC}
          alt="FELIX AI logo"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          draggable={false}
          className="w-full h-full object-cover scale-[1.32]"
        />
      ) : (
        <span className="text-xs font-extrabold tracking-tight bg-gradient-to-br from-[#38BDF8] to-[#2563EB] bg-clip-text text-transparent">
          F
        </span>
      )}
    </span>
  );
};

interface FelixHeroEmblemProps {
  variant?: 'dark' | 'light' | 'auto';
  size?: number;
}

export const FelixHeroEmblem: React.FC<FelixHeroEmblemProps> = ({
  variant = 'auto',
  size = 58,
}) => {
  const outerFrame =
    variant === 'light'
      ? 'bg-black/[0.02] border-black/[0.06]'
      : variant === 'dark'
      ? 'bg-white/[0.025] border-white/[0.07]'
      : 'bg-black/[0.02] dark:bg-white/[0.025] border-black/[0.06] dark:border-white/[0.07]';

  return (
    <div className="relative inline-flex items-center justify-center">
      {/* Subtle angled frosted frame echoing the FELIX app */}
      <div
        className={`absolute rounded-[20px] border rotate-[7deg] transition-transform duration-500 ${outerFrame}`}
        style={{ width: size + 24, height: size + 24 }}
      />
      <div
        className="pointer-events-none absolute rounded-full blur-2xl opacity-35"
        style={{
          width: size + 36,
          height: size + 36,
          background:
            'radial-gradient(circle, rgba(56,189,248,0.45) 0%, rgba(37,99,235,0.22) 55%, transparent 75%)',
        }}
      />
      <FelixLogo size={size} variant={variant} className="relative z-10" />
    </div>
  );
};
