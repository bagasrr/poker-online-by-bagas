import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canEquipBombFx, canEquipTheme } from '@/lib/shop/catalog';
import { verifyMidtransSignature } from '../midtrans';

describe('Midtrans QRIS webhook signature & shop entitlements', () => {
  it('verifies valid SHA-512 Midtrans signature and rejects tampered payload', () => {
    const serverKey = 'SB-Mid-server-test-secret';
    const orderId = 'FC-ORDER-001';
    const statusCode = '200';
    const grossAmount = '25000.00';
    const validSig = createHash('sha512')
      .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
      .digest('hex');

    expect(
      verifyMidtransSignature({
        orderId,
        statusCode,
        grossAmount,
        serverKey,
        signatureKey: validSig,
      }),
    ).toBe(true);

    expect(
      verifyMidtransSignature({
        orderId,
        statusCode,
        grossAmount: '1000.00',
        serverKey,
        signatureKey: validSig,
      }),
    ).toBe(false);
  });

  it('enforces theme and bomb FX ownership while unlocking all for active Club Pass VIP', () => {
    expect(canEquipTheme('classic-green', [], false)).toBe(true);
    expect(canEquipTheme('royal-gold', [], false)).toBe(false);
    expect(canEquipTheme('royal-gold', ['theme-royal-gold'], false)).toBe(true);
    expect(canEquipTheme('neon-cyber', [], true)).toBe(true);

    expect(canEquipBombFx('default', [], false)).toBe(true);
    expect(canEquipBombFx('golden-blast', [], false)).toBe(false);
    expect(canEquipBombFx('golden-blast', [], true)).toBe(true);
  });
});
