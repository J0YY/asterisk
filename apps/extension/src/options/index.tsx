import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AsteriskButton } from '@asterisk/ui';

const App: React.FC = () => {
  const [code, setCode] = useState('');
  return (
    <div style={{ maxWidth: 480, margin: '24px auto', padding: 12 }}>
      <h1 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Asterisk Options</h1>
      <p style={{ color: '#555', marginBottom: 12 }}>Enter pairing code from web to link this device.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          // TODO: call /api/pair/exchange
          alert(`Pair with code: ${code}`);
        }}
      >
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="123-456"
          style={{
            border: '1px solid #ddd',
            borderRadius: 8,
            padding: '8px 10px',
            width: '100%',
            marginBottom: 12
          }}
        />
        <AsteriskButton type="submit">Pair Device</AsteriskButton>
      </form>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<App />);


