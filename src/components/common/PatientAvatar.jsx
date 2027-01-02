import React, { useState } from 'react';
import { cn } from '@/lib/utils';

function getInitials(name = 'PT') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

/**
 * Reusable circular / rounded profile picture (DP) for patients and users.
 * Automatically falls back to initials if no photo is set or an image fails to load.
 */
export function PatientAvatar({
  src,
  name,
  initials,
  size = 'md',
  shape = 'circle',
  active = false,
  className,
}) {
  const [imgError, setImgError] = useState(false);

  const sizeClass =
    size === 'xs'
      ? 'h-8 w-8 text-xs'
      : size === 'sm'
        ? 'h-10 w-10 text-xs'
        : size === 'lg'
          ? 'h-14 w-14 text-base'
          : size === 'xl'
            ? 'h-20 w-20 text-2xl'
            : 'h-11 w-11 text-sm';

  const shapeClass = shape === 'rounded' ? 'rounded-2xl' : 'rounded-full';

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name ? `${name} profile photo` : 'Profile photo'}
        onError={() => setImgError(true)}
        className={cn(
          'shrink-0 object-cover border',
          sizeClass,
          shapeClass,
          active ? 'border-primary ring-2 ring-primary/30' : 'border-border',
          className
        )}
      />
    );
  }

  return (
    <div
      aria-label={name ? `${name} avatar` : 'User avatar'}
      className={cn(
        'flex shrink-0 items-center justify-center font-display font-extrabold',
        sizeClass,
        shapeClass,
        active
          ? 'bg-primary text-primary-foreground shadow-sm'
          : 'bg-primary/15 text-primary',
        className
      )}
    >
      {initials || getInitials(name)}
    </div>
  );
}
