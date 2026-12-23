import {Scissors} from 'lucide-react';
import {useState} from 'react';

export const BRAND_LOGO_SRC = '/src/assets/images/yosef_barber_logo_1798013756305.jpg';

interface BrandLogoProps {
  sizeClass?: string;
  className?: string;
  showHalo?: boolean;
}

export function BrandLogo({
  sizeClass = 'h-10 w-10',
  className = '',
  showHalo = false,
}: BrandLogoProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <span
        aria-hidden="true"
        className={`${sizeClass} rounded-full bg-sage text-[#F6EFE2] ring-1 ring-[#DEC699]/70 flex items-center justify-center shrink-0 ${className}`}
      >
        <Scissors className="h-[46%] w-[46%]" strokeWidth={1.75} />
      </span>
    );
  }

  return (
    <span
      className={`${sizeClass} relative rounded-full overflow-hidden shrink-0 bg-[#FFFDF9] block ${
        showHalo
          ? 'ring-2 ring-[#C6A468]/45 shadow-[0_12px_28px_-12px_rgba(34,70,52,0.35),0_2px_8px_-2px_rgba(182,146,83,0.25)]'
          : 'ring-1 ring-[#C6A468]/50 shadow-xs'
      } ${className}`}
    >
      <img
        src={BRAND_LOGO_SRC}
        alt="לוגו יוסף נחמני — קופת המספרה"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="h-full w-full object-cover scale-[1.14] select-none pointer-events-none"
        draggable={false}
      />
    </span>
  );
}
