import React from "react";

interface LogoProps {
  className?: string;
  size?: number;
  variant?: "brand" | "outline" | "monochrome";
}

export function ReleaseBrainLogo({ className = "", size = 32, variant = "brand" }: LogoProps) {
  if (variant === "outline") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <rect x="1.5" y="1.5" width="37" height="37" rx="9.5" stroke="#6554D9" strokeWidth="3" />
        {/* Geometric R stem */}
        <path d="M12 11V29" stroke="#6554D9" strokeWidth="3" strokeLinecap="round" />
        {/* R upper loop */}
        <path
          d="M12 11H21C24.3137 11 27 13.6863 27 17C27 20.3137 24.3137 23 21 23H12"
          stroke="#6554D9"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Verification checkmark leg of R */}
        <path
          d="M17 21L21 25L28 17"
          stroke="#15966A"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Feature flag pole & banner */}
        <path d="M28 11V29" stroke="#9580FF" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M28 11L33 13.5L28 16" fill="#9580FF" />
      </svg>
    );
  }

  if (variant === "monochrome") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <rect width="40" height="40" rx="10" fill="#202039" />
        <path d="M12 11V29" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M12 11H21C24.3137 11 27 13.6863 27 17C27 20.3137 24.3137 23 21 23H12"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M17 21L21 25L28 17"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M28 11V29" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  // Primary brand gradient icon
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="rb-brand-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6554D9" />
          <stop offset="100%" stopColor="#9580FF" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="10" fill="url(#rb-brand-grad)" />
      {/* Geometric letter R stem */}
      <path d="M12 10.5V29.5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      {/* R upper loop */}
      <path
        d="M12 10.5H21C24.3137 10.5 27 13.1863 27 16.5C27 19.8137 24.3137 22.5 21 22.5H12"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Verification checkmark forming the active leg */}
      <path
        d="M16 20.5L20.5 25L28 16"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Feature Flag icon element */}
      <path d="M28 10V29.5" stroke="rgba(255,255,255,0.7)" strokeWidth="2" strokeLinecap="round" />
      <path d="M28 10.5L34 13.5L28 16.5V10.5Z" fill="#FFFFFF" fillOpacity="0.9" />
    </svg>
  );
}

export function ReleaseBrainWordmark({
  className = "",
  size = 32,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <ReleaseBrainLogo size={size} variant="brand" />
      <div className="flex flex-col">
        <span className="font-heading font-extrabold tracking-tight text-primary-text leading-none text-lg">
          Release<span className="text-primary">Brain</span>
        </span>
        <span className="text-[9px] font-semibold tracking-wider text-secondary-text uppercase">
          Autonomous Verification
        </span>
      </div>
    </div>
  );
}
