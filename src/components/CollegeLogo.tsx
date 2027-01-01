import { OFFICIAL_LOGO_SRC } from '../lib/i18n';

interface CollegeLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-9 h-9',
  md: 'w-12 h-12',
  lg: 'w-28 h-28',
  xl: 'w-40 h-40 sm:w-48 sm:h-48',
} as const;

export function CollegeLogo({ size = 'md', className = '' }: CollegeLogoProps) {
  return (
    <div
      className={`${SIZE_MAP[size]} aspect-square rounded-full overflow-hidden bg-white shrink-0 ring-1 ring-slate-200/80 shadow-xs ${className}`}
    >
      <img
        src={OFFICIAL_LOGO_SRC}
        alt="Official logo of Ramachandra College of Engineering (Autonomous), Eluru"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    </div>
  );
}
