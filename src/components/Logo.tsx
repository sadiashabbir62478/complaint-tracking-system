import { Link } from 'react-router-dom';

interface LogoProps {
  variant?: 'dark' | 'light';
  to?: string;
  showIcon?: boolean;
  className?: string;
}

export function Logo({
  variant = 'dark',
  to = '/',
  showIcon = true,
  className = '',
}: LogoProps) {
  const textColor = variant === 'light' ? 'text-white' : 'text-[#3D3035]';
  const markBg = variant === 'light' ? 'bg-[#E8A0BF]/25 text-[#E8A0BF] border-[#E8A0BF]/40' : 'bg-[#3D3035] text-[#E8A0BF] border-[#3D3035]';

  const content = (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      {showIcon && (
        <span
          aria-hidden="true"
          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${markBg}`}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 12l2 2 4-4" />
            <path d="M12 3a9 9 0 1 0 9 9" />
          </svg>
        </span>
      )}
      <span className={`font-display text-lg font-bold tracking-tight ${textColor}`}>
        ResolveIt
      </span>
    </span>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="inline-flex items-center whitespace-nowrap shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC]"
      >
        {content}
      </Link>
    );
  }

  return content;
}
