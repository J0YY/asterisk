import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { db } from '../db/indexed';
import { resolveOnPage } from '@asterisk/shared';

const mountOverlay = (): void => {
  const container = document.createElement('div');
  container.id = 'asterisk-overlay-root';
  container.style.position = 'fixed';
  container.style.zIndex = '2147483646';
  container.style.top = '0';
  container.style.left = '0';
  container.style.width = '100%';
  container.style.height = '100%';
  container.style.pointerEvents = 'none';
  document.documentElement.appendChild(container);
  createRoot(container).render(<Overlay />);
};

type Marker = { id: string; rect: DOMRect; text: string };

const Overlay: React.FC = () => {
  const [markers, setMarkers] = useState<Marker[]>([]);

  const refresh = async () => {
    const url = location.href;
    const all = await db.annotations.where('urlHash').equalsAnyOf([]).toArray();
    // Fallback: just scan all and filter by plain url match in selectors
    const matches = (await db.annotations.toArray()).filter((a) => a.selectors.url === url);
    const ms: Marker[] = [];
    for (const a of matches) {
      const res = resolveOnPage(a.selectors as any);
      if (res) ms.push({ id: a.id, rect: res.rect, text: (a.content as any)?.text ?? '' });
    }
    setMarkers(ms);
  };

  useEffect(() => {
    void refresh();
    const obs = new MutationObserver(() => void refresh());
    obs.observe(document.body, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, []);

  return (
    <div>
      {markers.map((m) => (
        <div
          key={m.id}
          style={{
            position: 'absolute',
            top: `${m.rect.top + window.scrollY - 8}px`,
            left: `${m.rect.left + window.scrollX - 8}px`,
            width: 10,
            height: 10,
            background: '#7c3aed',
            borderRadius: '9999px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.3)'
          }}
          title={m.text}
        />
      ))}
    </div>
  );
};

export { mountOverlay };


