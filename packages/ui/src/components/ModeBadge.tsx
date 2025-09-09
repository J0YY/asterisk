import React from 'react';

export type ModeBadgeProps = {
  mode: 'private' | 'ghost' | 'ping' | 'chain';
};

const emoji: Record<ModeBadgeProps['mode'], string> = {
  private: '🔒',
  ghost: '👻',
  ping: '🟣',
  chain: '🔗'
};

export const ModeBadge: React.FC<ModeBadgeProps> = ({ mode }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
    <span>{emoji[mode]}</span>
    <span className="capitalize">{mode}</span>
  </span>
);


