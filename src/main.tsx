import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';
import { configureServices } from './services/serviceConfig';

// Brief simulated UI latency only for Auth & Mock Payment feedback.
// Operational kitchen controls (+ Bot, - Bot, Quick Orders, Reject, Reconcile) stay instant (0ms).
configureServices({
  authLatencyMs: 220,
  paymentLatencyMs: 650,
  menuLatencyMs: 0,
});

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
