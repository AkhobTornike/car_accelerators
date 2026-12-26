import { beforeEach, describe, expect, it } from 'vitest';
import { BLOCK_MS, blockedUntil, blockIp, resetSecurityStateForTests } from './security-state';

const T = 1_000_000_000_000;

describe('ip block', () => {
  beforeEach(() => resetSecurityStateForTests());

  it('blocks only that address, for 24 hours', async () => {
    await blockIp('1.1.1.1', T);
    expect(await blockedUntil('1.1.1.1', T + 1000)).toBe(T + BLOCK_MS);
    expect(await blockedUntil('2.2.2.2', T + 1000)).toBeNull();
    expect(await blockedUntil('1.1.1.1', T + BLOCK_MS + 1)).toBeNull();
  });
});
