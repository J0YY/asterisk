import React from 'react';

export type ModeToggleProps = {
  value: 'private' | 'shared';
  onChange: (v: 'private' | 'shared') => void;
};

export const ModeToggle: React.FC<ModeToggleProps> = ({ value, onChange }) => (
  <div role="group" aria-label="Mode" style={{ display: 'inline-flex', border: '1px solid #e5e7eb', borderRadius: 8 }}>
    <button
      aria-pressed={value === 'private'}
      onClick={() => onChange('private')}
      style={{ padding: '6px 10px', background: value === 'private' ? '#f3f4f6' : 'transparent', borderRadius: 8 }}
    >
      Private
    </button>
    <button
      aria-pressed={value === 'shared'}
      onClick={() => onChange('shared')}
      style={{ padding: '6px 10px', background: value === 'shared' ? '#f3f4f6' : 'transparent', borderRadius: 8 }}
    >
      Space
    </button>
  </div>
);


