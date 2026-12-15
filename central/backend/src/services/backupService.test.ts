import { afterEach, describe, expect, it } from 'vitest';
import { BackupService } from './backupService';

describe('Central backup targets', () => {
  afterEach(() => {
    delete process.env.POSTGRES_DB_HN;
    delete process.env.POSTGRES_DB_DN;
    delete process.env.POSTGRES_DB_HCM;
  });

  it('returns only the configured Central PostgreSQL target', () => {
    process.env.POSTGRES_DB_HN = 'warehouse_hn';
    process.env.POSTGRES_DB_DN = 'warehouse_dn';
    process.env.POSTGRES_DB_HCM = 'warehouse_hcm';
    process.env.POSTGRES_DB_CENTRAL = 'central_test';

    const targets = new BackupService().getPostgresBackupTargets();

    expect(targets).toHaveLength(1);
    expect(targets[0]).toMatchObject({
      nodeId: 'CENTRAL',
      database: 'central_test',
      host: process.env.POSTGRES_HOST_CENTRAL || 'localhost',
    });
  });
});
