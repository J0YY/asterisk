import React from 'react';
import { AsteriskButton } from '@asterisk/ui';

export default function Home(): React.JSX.Element {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-2 text-2xl font-semibold">Asterisk</h1>
      <p className="mb-6 text-gray-600">Whispers & Footnotes — local-first annotations with shared spaces.</p>
      <div className="flex gap-3">
        <AsteriskButton>Get Started</AsteriskButton>
        <AsteriskButton variant="ghost">Open Timeline</AsteriskButton>
      </div>
    </main>
  );
}


