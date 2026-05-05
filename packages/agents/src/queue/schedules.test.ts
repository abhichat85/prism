import { describe, expect, it, vi } from 'vitest';

const scheduleMock = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
const unscheduleMock = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));

vi.mock('./client', () => ({
  createQueueClient: vi.fn(async () => ({
    schedule: scheduleMock,
    unschedule: unscheduleMock,
  })),
}));

import { registerSchedules } from './schedules';

function fakePayload(
  tenants: Array<{ id: string; dailyStrategyScan: boolean; strategyScanCron: string }>,
) {
  const find = vi.fn().mockResolvedValue({ docs: tenants });
  return { payload: { find } as never };
}

describe('registerSchedules', () => {
  it('schedules strategy-scan for tenants with dailyStrategyScan=true', async () => {
    scheduleMock.mockClear();
    const { payload } = fakePayload([
      { id: 't1', dailyStrategyScan: true, strategyScanCron: '0 6 * * *' },
      { id: 't2', dailyStrategyScan: false, strategyScanCron: '0 6 * * *' },
      { id: 't3', dailyStrategyScan: true, strategyScanCron: '0 12 * * 1' },
    ]);
    await registerSchedules({ payload, connectionString: 'postgres://x' });
    expect(scheduleMock).toHaveBeenCalledTimes(2);
    expect(scheduleMock).toHaveBeenCalledWith(
      'strategy-scan',
      '0 6 * * *',
      { tenantId: 't1' },
      expect.objectContaining({ tz: 'UTC' }),
    );
    expect(scheduleMock).toHaveBeenCalledWith(
      'strategy-scan',
      '0 12 * * 1',
      { tenantId: 't3' },
      expect.objectContaining({ tz: 'UTC' }),
    );
  });
});
