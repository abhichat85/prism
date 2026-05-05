import { URL } from 'node:url';
import { isIP } from 'node:net';

const BLOCKED_RANGES = [
  /^127\./,
  /^10\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\./,
  /^::1$/,
  /^fc00:/i,
  /^fe80:/i,
  /^fd/i,
];

const BLOCKED_HOSTS = new Set([
  'localhost',
  'localhost.localdomain',
  'metadata.google.internal',
  '169.254.169.254',
]);

export class SSRFError extends Error {
  constructor(url: string) {
    super(`Blocked request to internal/private address: ${url}`);
    this.name = 'SSRFError';
  }
}

export function validateExternalUrl(urlString: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(urlString);
  } catch {
    throw new SSRFError(urlString);
  }

  // Only allow http(s)
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new SSRFError(urlString);
  }

  const hostname = parsed.hostname.toLowerCase();

  // Check blocked hostnames
  if (BLOCKED_HOSTS.has(hostname)) {
    throw new SSRFError(urlString);
  }

  // Strip brackets from IPv6 addresses (URL parser keeps them)
  const bare = hostname.startsWith('[') && hostname.endsWith(']')
    ? hostname.slice(1, -1)
    : hostname;

  // Check if hostname is a raw IP
  if (isIP(bare)) {
    for (const pattern of BLOCKED_RANGES) {
      if (pattern.test(bare)) {
        throw new SSRFError(urlString);
      }
    }
  }

  return parsed;
}
