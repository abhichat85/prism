import { describe, expect, it } from 'vitest';
import {
  generateTotpSecret,
  generateRecoveryCodes,
  generateTotp,
  verifyTotp,
  generateTotpUri,
} from './totp';

describe('TOTP', () => {
  describe('generateTotpSecret', () => {
    it('generates a base32 string of 32 characters', () => {
      const secret = generateTotpSecret();
      expect(secret).toMatch(/^[A-Z2-7]+$/);
      expect(secret.length).toBe(32);
    });

    it('generates unique secrets', () => {
      const s1 = generateTotpSecret();
      const s2 = generateTotpSecret();
      expect(s1).not.toBe(s2);
    });
  });

  describe('generateRecoveryCodes', () => {
    it('generates 8 codes by default', () => {
      const codes = generateRecoveryCodes();
      expect(codes).toHaveLength(8);
    });

    it('generates hex codes of length 8', () => {
      const codes = generateRecoveryCodes();
      for (const code of codes) {
        expect(code).toMatch(/^[0-9a-f]{8}$/);
      }
    });

    it('generates unique codes', () => {
      const codes = generateRecoveryCodes();
      const unique = new Set(codes);
      expect(unique.size).toBe(8);
    });

    it('accepts custom count', () => {
      const codes = generateRecoveryCodes(4);
      expect(codes).toHaveLength(4);
    });
  });

  describe('generateTotp / verifyTotp', () => {
    it('generates a 6-digit code', () => {
      const secret = generateTotpSecret();
      const code = generateTotp(secret);
      expect(code).toMatch(/^\d{6}$/);
    });

    it('verifies a correct code', () => {
      const secret = generateTotpSecret();
      const time = Math.floor(Date.now() / 1000);
      const code = generateTotp(secret, time);
      expect(verifyTotp(secret, code, time)).toBe(true);
    });

    it('rejects an incorrect code', () => {
      const secret = generateTotpSecret();
      expect(verifyTotp(secret, '000000')).toBe(false);
    });

    it('allows 1-period time drift', () => {
      const secret = generateTotpSecret();
      const time = Math.floor(Date.now() / 1000);
      // Generate code for 30s ago
      const code = generateTotp(secret, time - 30);
      expect(verifyTotp(secret, code, time)).toBe(true);
    });

    it('rejects code from 2+ periods ago', () => {
      const secret = generateTotpSecret();
      const time = Math.floor(Date.now() / 1000);
      // Generate code for 90s ago (3 periods)
      const code = generateTotp(secret, time - 90);
      expect(verifyTotp(secret, code, time)).toBe(false);
    });

    it('produces deterministic codes for same secret and time', () => {
      const secret = 'JBSWY3DPEHPK3PXP'; // well-known test vector
      const time = 59; // RFC 6238 test vector time
      const code1 = generateTotp(secret, time);
      const code2 = generateTotp(secret, time);
      expect(code1).toBe(code2);
    });
  });

  describe('generateTotpUri', () => {
    it('generates valid otpauth URI', () => {
      const uri = generateTotpUri('JBSWY3DPEHPK3PXP', 'user@example.com');
      expect(uri).toContain('otpauth://totp/');
      expect(uri).toContain('PRISM');
      expect(uri).toContain('user%40example.com');
      expect(uri).toContain('secret=JBSWY3DPEHPK3PXP');
      expect(uri).toContain('algorithm=SHA1');
      expect(uri).toContain('digits=6');
      expect(uri).toContain('period=30');
    });

    it('accepts custom issuer', () => {
      const uri = generateTotpUri('ABC', 'x@y.com', 'MyApp');
      expect(uri).toContain('MyApp');
    });
  });
});
