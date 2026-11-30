import React from "react";

interface CoffeeLatitudesLogoProps {
  className?: string;
}

/**
 * Coffee Latitudes signature yin-yang coffee bean emblem.
 */
export function CoffeeLatitudesLogo({
  className = "h-10 w-10",
}: CoffeeLatitudesLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer roastery medallion ring */}
      <circle
        cx="32"
        cy="32"
        r="29"
        stroke="currentColor"
        strokeWidth="2.5"
        fill="#120D0A"
      />
      {/* Light (crema/white) yin half */}
      <path
        d="M32 5 A27 27 0 0 1 32 59 A13.5 13.5 0 0 1 32 32 A13.5 13.5 0 0 0 32 5 Z"
        fill="#FBF8F3"
      />
      {/* Dark (roasted espresso) yang half */}
      <path
        d="M32 5 A27 27 0 0 0 32 59 A13.5 13.5 0 0 1 32 32 A13.5 13.5 0 0 0 32 5 Z"
        fill="#2A1F19"
      />
      {/* S-curve coffee bean center seam */}
      <path
        d="M32 5 C41 12, 41 24, 32 32 C23 40, 23 52, 32 59"
        stroke="#C29B63"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Upper dark bean seed inside light half */}
      <g transform="translate(32 18.5) rotate(-18)">
        <ellipse cx="0" cy="0" rx="4.2" ry="5.6" fill="#120D0A" />
        <path
          d="M0 -4.2 C1.4 -1.4, -1.4 1.4, 0 4.2"
          stroke="#FBF8F3"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
      {/* Lower light bean seed inside dark half */}
      <g transform="translate(32 45.5) rotate(-18)">
        <ellipse cx="0" cy="0" rx="4.2" ry="5.6" fill="#FBF8F3" />
        <path
          d="M0 -4.2 C1.4 -1.4, -1.4 1.4, 0 4.2"
          stroke="#120D0A"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
