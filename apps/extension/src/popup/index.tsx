import React from 'react';
import { createRoot } from 'react-dom/client';

const App: React.FC = () => {
  return (
    <div style={{ width: 320, padding: 12 }}>
      <h1 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Asterisk</h1>
      <p style={{ color: '#555' }}>Popup scaffold — Feed, Timeline, Spaces, Settings</p>
    </div>
  );
};

const container = document.getElementById('root')!;
createRoot(container).render(<App />);


