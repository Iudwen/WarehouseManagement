import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { BackupService, findExecutable } from './backupService';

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

  it('resolves executable names through PATH instead of treating them as file paths', () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'warehouse-backup-path-'));
    const fileName = process.platform === 'win32' ? 'pg_dump.EXE' : 'pg_dump';
    const executablePath = path.join(directory, fileName);

    try {
      fs.writeFileSync(executablePath, '');
      if (process.platform !== 'win32') fs.chmodSync(executablePath, 0o755);

      expect(findExecutable('pg_dump', directory)).toBe(executablePath);
      expect(findExecutable('missing-tool', directory)).toBeUndefined();
    } finally {
      if (fs.existsSync(executablePath)) fs.unlinkSync(executablePath);
      fs.rmdirSync(directory);
    }
  });
});
