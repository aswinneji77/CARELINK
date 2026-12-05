import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const port = Number(env.VITE_PORT || env.PORT);

  if (command === 'serve' && (!Number.isInteger(port) || port <= 0)) {
    throw new Error('Missing valid VITE_PORT or PORT in frontend/.env');
  }

  return {
    plugins: [react()],
    ...(Number.isInteger(port) && port > 0 ? { server: { port } } : {}),
  };
});
