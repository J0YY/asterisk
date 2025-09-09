import React from 'react';

export type AsteriskButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost';
};

export const AsteriskButton: React.FC<AsteriskButtonProps> = ({
  className,
  variant = 'primary',
  children,
  ...rest
}) => {
  const base =
    'inline-flex items-center justify-center rounded-2xl px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';
  const styles =
    variant === 'primary'
      ? 'bg-asterisk-purple text-white hover:bg-purple-600 focus-visible:ring-purple-500'
      : 'bg-transparent text-asterisk-purple hover:bg-purple-50 focus-visible:ring-purple-300';
  return (
    <button className={[base, styles, className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </button>
  );
};


