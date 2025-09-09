import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { OverlayTag, ComposerPopover } from '@asterisk/ui';
import { mountOverlay } from './overlay';
import { toSelectors } from '@asterisk/shared';
import { db } from '../db/indexed';
import { hashUrl } from '@asterisk/crypto';
import { v4 as uuidv4 } from 'uuid';

const mount = (): void => {
  const container = document.createElement('div');
  container.id = 'asterisk-root';
  container.style.position = 'fixed';
  container.style.zIndex = '2147483647';
  document.documentElement.appendChild(container);
  const root = createRoot(container);
  root.render(<Root />);
  // Mount overlay layer separately
  mountOverlay();
};

const Root: React.FC = () => {
  const [selectionRect, setSelectionRect] = useState<DOMRect | null>(null);
  const [showComposer, setShowComposer] = useState(false);

  useEffect(() => {
    const handler = () => {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        if (rect && rect.width > 0 && rect.height > 0) setSelectionRect(rect);
      }
    };
    document.addEventListener('selectionchange', handler);
    return () => document.removeEventListener('selectionchange', handler);
  }, []);

  useEffect(() => {
    const listener = (msg: unknown) => {
      if ((msg as { type?: string })?.type === 'OPEN_COMPOSER') {
        setShowComposer(true);
      }
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, [selectionRect]);

  if (!selectionRect) return null;
  const style: React.CSSProperties = {
    position: 'fixed',
    top: Math.max(8, selectionRect.top - 12),
    left: Math.min(window.innerWidth - 24, selectionRect.left - 24)
  };
  return (
    <>
      <div style={style}>
        <OverlayTag />
      </div>
      {showComposer && (
        <ComposerPopover
          selectionRect={selectionRect}
          url={location.href}
          onCancel={() => setShowComposer(false)}
          onSave={async (value) => {
            const sel = window.getSelection();
            if (!sel || sel.rangeCount === 0) return;
            const r = sel.getRangeAt(0);
            const selectors = toSelectors(r);
            const id = uuidv4();
            const now = new Date().toISOString();
            const urlHash = await hashUrl(selectors.url);
            await db.annotations.put({
              id,
              authorId: 'local-user',
              spaceId: value.mode.kind === 'shared' ? value.mode.spaceId : null,
              mode:
                value.mode.kind === 'shared'
                  ? { kind: 'shared', spaceId: value.mode.spaceId, subMode: value.mode.subMode }
                  : { kind: 'private' },
              selectors,
              urlHash,
              title: selectors.title,
              content: {
                text: value.text,
                emojis: value.emojis,
                tags: value.tags,
                toneSummary: undefined,
                createdAt: value.createdAt,
                chainId: undefined
              },
              version: 1,
              createdAt: now,
              updatedAt: now
            } as any);
            await db.pending.put({ id: uuidv4(), type: 'create', payload: { id }, createdAt: now });
            setShowComposer(false);
          }}
        />
      )}
    </>
  );
};

mount();


