import React from 'react';

export type OverlayTagProps = {
  label?: string;
} & React.HTMLAttributes<HTMLDivElement>;

export const OverlayTag: React.FC<OverlayTagProps> = ({ label = '✳', className, ...rest }) => (
  <div
    className={[
      'inline-flex h-5 w-5 items-center justify-center rounded-full bg-asterisk-purple/90 text-white shadow',
      'transition-opacity duration-150',
      className
    ]
      .filter(Boolean)
      .join(' ')}
    role="img"
    aria-label="Asterisk marker"
    {...rest}
  >
    <span className="text-[10px] leading-none">{label}</span>
  </div>
);


