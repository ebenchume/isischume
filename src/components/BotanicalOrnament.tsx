interface BotanicalProps {
  variant?: 'sprig' | 'crescent' | 'blossom' | 'wreath';
  className?: string;
}

/**
 * Delicate monoline botanical/celestial keepsake SVG ornaments for empty album frames.
 * Crafted specifically for a soft pastel pink baby monograph without emojis or broken images.
 */
export function BotanicalOrnament({ variant = 'sprig', className = 'w-20 h-20' }: BotanicalProps) {
  if (variant === 'crescent') {
    return (
      <svg
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M58 20C43.6 22.8 33 35.4 33 50.5C33 67.3 46.7 81 63.5 81C68.6 81 73.4 79.7 77.6 77.4C70.4 82.8 61.5 86 51.8 86C28.7 86 10 67.3 10 44.2C10 24.4 23.7 7.8 42.1 3.5C38.4 9 37 14 37.8 18.4"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.72"
        />
        <path d="M68 24V34M63 29H73" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M78 44V50M75 47H81" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" opacity="0.75" />
        <circle cx="56" cy="48" r="1.4" fill="currentColor" opacity="0.6" />
        <circle cx="71" cy="61" r="1.2" fill="currentColor" opacity="0.5" />
      </svg>
    );
  }

  if (variant === 'blossom') {
    return (
      <svg
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M48 48C48 34 38 22 48 16C58 22 48 34 48 48Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M48 48C61 44 70 30 78 38C76 50 61 44 48 48Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M48 48C56 59 64 74 54 80C44 76 48 59 48 48Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M48 48C35 52 26 66 18 58C20 46 35 52 48 48Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M48 48C38 38 28 24 34 18C43 22 40 36 48 48Z"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinejoin="round"
          opacity="0.7"
        />
        <circle cx="48" cy="48" r="3" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    );
  }

  if (variant === 'wreath') {
    return (
      <svg
        viewBox="0 0 180 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <circle cx="90" cy="90" r="64" stroke="currentColor" strokeWidth="1" opacity="0.45" />
        <circle cx="90" cy="90" r="56" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 5" opacity="0.5" />
        <path
          d="M90 26C83 34 83 41 90 48C97 41 97 34 90 26Z"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M90 154C83 146 83 139 90 132C97 139 97 146 90 154Z"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M26 90C34 83 41 83 48 90C41 97 34 97 26 90Z"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M154 90C146 83 139 83 132 90C139 97 146 97 154 90Z"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M44 46C51 44 58 48 61 56C53 58 46 54 44 46Z"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.72"
        />
        <path
          d="M136 46C129 44 122 48 119 56C127 58 134 54 136 46Z"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.72"
        />
        <path
          d="M44 134C51 136 58 132 61 124C53 122 46 126 44 134Z"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.72"
        />
        <path
          d="M136 134C129 136 122 132 119 124C127 122 134 126 136 134Z"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.72"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M24 78C36 62 52 44 74 22"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M46 52C36 48 30 39 32 30C42 31 49 39 46 52Z"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M54 44C64 41 72 47 73 56C63 57 56 52 54 44Z"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M36 64C26 61 19 67 20 75C29 76 36 71 36 64Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
        opacity="0.75"
      />
      <circle cx="74" cy="21" r="4.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
