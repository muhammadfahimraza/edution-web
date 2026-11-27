'use client';

import { getInitial } from '@/lib/utils';

export type SchoolBrandMarkProps = {
  displayName: string;
  primaryColor: string;
  logoUrl?: string | null;
  size?: 'sm' | 'md';
  className?: string;
};

/**
 * School logo mark for shell chrome — falls back to initial on colored tile.
 */
export function SchoolBrandMark({
  displayName,
  primaryColor,
  logoUrl,
  size = 'md',
  className,
}: SchoolBrandMarkProps) {
  const dim = size === 'sm' ? 'size-9' : 'size-10';
  const text = size === 'sm' ? 'text-sm' : 'text-lg';

  if (logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logoUrl}
        alt=""
        className={`${dim} shrink-0 rounded-lg object-cover bg-white ${className ?? ''}`}
      />
    );
  }

  return (
    <div
      className={`flex ${dim} shrink-0 items-center justify-center rounded-lg font-bold text-white ${text} ${className ?? ''}`}
      style={{ backgroundColor: primaryColor }}>
      {getInitial(displayName)}
    </div>
  );
}
