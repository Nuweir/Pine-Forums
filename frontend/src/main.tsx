import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './index.css';
import App from './App';

export function isMockingEnabled(): boolean {
  if (import.meta.env.VITE_USE_MOCKS === 'true') return true;
  if (import.meta.env.VITE_USE_MOCKS === 'false') return false;
  return Boolean(import.meta.env.DEV);
}

export async function startMocking(): Promise<void> {
  if (!isMockingEnabled()) return;
  const { worker } = await import('./mocks/browser');
  await worker.start();
}

async function bootstrap(): Promise<void> {
  await startMocking();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrap();
