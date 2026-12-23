import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';

interface CloseBackButtonProps {
  /** Fallback route when there is no in-app browser history to step back to */
  fallbackTo?: string;
  /** Accessible label describing where the button returns */
  label?: string;
  /** Visual surface variant */
  variant?: 'light' | 'dark';
  className?: string;
}

export function CloseBackButton({
  fallbackTo = '/',
  label = 'Close and go back',
  variant = 'light',
  className = '',
}: CloseBackButtonProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    // React Router stores history index in window.history.state?.idx
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (historyIndex > 0) {
      navigate(-1);
    } else {
      navigate(fallbackTo);
    }
  };

  const styles =
    variant === 'dark'
      ? 'border-white/20 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-[#E8A0BF]'
      : 'border-[#EBDDD4] bg-white text-[#6D5B63] hover:border-[#DFCFC5] hover:bg-[#F7E7CE]/55 hover:text-[#3D3035] focus-visible:outline-[#D989AC]';

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={label}
      title={label}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${styles} ${className}`}
    >
      <X className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
