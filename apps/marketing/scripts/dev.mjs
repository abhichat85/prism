#!/usr/bin/env node
/**
 * Dev server launcher that finds an available port starting from 3001.
 * Respects the MARKETING_PORT env var set by dev.sh so the port is known upfront.
 * Falls back to the next port up to 20 times if the base is busy.
 */
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';

const BASE_PORT = parseInt(process.env.MARKETING_PORT ?? '3001', 10);
const MAX_ATTEMPTS = 20;

function isPortFree(port) {
  return new Promise((resolve) => {
    const server = createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => {
      server.close(() => resolve(true));
    });
    server.listen(port, '0.0.0.0');
  });
}

async function findPort() {
  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const port = BASE_PORT + i;
    if (await isPortFree(port)) return port;
  }
  return null;
}

const port = await findPort();

if (!port) {
  console.error(
    `[marketing] No available port found in range ${BASE_PORT}–${BASE_PORT + MAX_ATTEMPTS - 1}. Free a port and try again.`,
  );
  process.exit(1);
}

if (port !== BASE_PORT) {
  console.log(`[marketing] Port ${BASE_PORT} is busy — using port ${port}`);
}

const child = spawn('next', ['dev', '--port', String(port)], {
  stdio: 'inherit',
  env: { ...process.env },
});

child.on('exit', (code) => process.exit(code ?? 0));
