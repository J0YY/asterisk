import React, { useMemo, useState } from 'react';
import { AsteriskButton } from './AsteriskButton';
import { ModeBadge } from './ModeBadge';

export type ComposerValue = {
  text: string;
  emojis: string[];
  tags: string[];
  mode: { kind: 'private' } | { kind: 'shared'; spaceId: string; subMode: 'ghost' | 'ping' | 'chain' };
  createdAt: string;
};

export type ComposerPopoverProps = {
  selectionRect: DOMRect;
  url: string;
  onCancel: () => void;
  onSave: (value: ComposerValue) => void;
  spaces?: Array<{ id: string; name: string }>; // provided by app
};

export const ComposerPopover: React.FC<ComposerPopoverProps> = ({
  selectionRect,
  onCancel,
  onSave,
  spaces = []
}) => {
  const [text, setText] = useState('');
  const [tags, setTags] = useState<string>('');
  const [mode, setMode] = useState<'private' | 'shared'>('private');
  const [subMode, setSubMode] = useState<'ghost' | 'ping' | 'chain'>('ghost');
  const [spaceId, setSpaceId] = useState<string>(spaces[0]?.id ?? '');

  const style: React.CSSProperties = useMemo(
    () => ({
      position: 'fixed',
      top: Math.min(window.innerHeight - 260, Math.max(8, selectionRect.bottom + 8)),
      left: Math.min(window.innerWidth - 320, Math.max(8, selectionRect.left)),
      width: 304,
      background: 'white',
      border: '1px solid #e5e7eb',
      borderRadius: 16,
      boxShadow: '0 10px 20px rgba(0,0,0,0.08)',
      padding: 12,
      zIndex: 2147483647
    }),
    [selectionRect]
  );

  const save = () => {
    onSave({
      text: text.trim(),
      emojis: [],
      tags: tags
        .split(/[,\s]+/)
        .map((t) => t.trim())
        .filter(Boolean),
      mode: mode === 'private' ? { kind: 'private' } : { kind: 'shared', spaceId, subMode },
      createdAt: new Date().toISOString()
    });
  };

  return (
    <div style={style} role="dialog" aria-label="Add Asterisk">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <strong>Compose</strong>
        <ModeBadge mode={mode === 'private' ? 'private' : subMode} />
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Leave a footnote..."
        rows={4}
        style={{ width: '100%', border: '1px solid #e5e7eb', borderRadius: 8, padding: 8, marginBottom: 8 }}
      />
      <input
        value={tags}
        onChange={(e) => setTags(e.target.value)}
        placeholder="tags (comma or space separated)"
        style={{ width: '100%', border: '1px solid #e5e7eb', borderRadius: 8, padding: '6px 8px', marginBottom: 8 }}
      />
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
        <select value={mode} onChange={(e) => setMode(e.target.value as 'private' | 'shared')}>
          <option value="private">Private</option>
          <option value="shared">Shared</option>
        </select>
        {mode === 'shared' && (
          <>
            <select value={subMode} onChange={(e) => setSubMode(e.target.value as any)}>
              <option value="ghost">Ghost 👻</option>
              <option value="ping">Ping 🟣</option>
              <option value="chain">Chain 🔗</option>
            </select>
            <select value={spaceId} onChange={(e) => setSpaceId(e.target.value)}>
              {spaces.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </>
        )}
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <AsteriskButton variant="ghost" onClick={onCancel}>
          Cancel
        </AsteriskButton>
        <AsteriskButton onClick={save} disabled={!text.trim()}>
          Save
        </AsteriskButton>
      </div>
    </div>
  );
};


