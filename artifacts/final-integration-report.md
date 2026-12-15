# Warehouse Management — Final Integration Report

**Generated:** 2026-12-15
**Scope:** Central, Hanoi HN01, Da Nang DN01, Ho Chi Minh HCM01
**Verdict:** **NOT READY FOR ACCEPTANCE**

## Summary

The isolated `warehouse-validation` Docker stack is running. All eight backend/frontend health routes returned HTTP 200. The guarded HN history migration was applied and verified in the isolated HN database, and a complete HN01 → DN01 Saga finished successfully: Central recorded `COMPLETED`/`SUCCESS`, HN stock changed 20 → 17, DN stock changed 0 → 3, and the accepted/shipped/received events were stored in MongoDB. Central and regional PostgreSQL backup APIs and the MongoDB backup API also returned successful validated results.

The Kafka outage recovery defect is fixed and passed a fresh isolated runtime test. With Kafka stopped, a synthetic HN Outbox event returned to `PENDING` with one retry; after Kafka recovered, the still-running worker automatically published it and marked it `PROCESSED`, without a worker restart or manual requeue. Central stored exactly one MongoDB event with the same event ID. Overall acceptance remains **NOT READY** because fresh-database initialization and browser flows are unverified; concurrent-write Mongo backup consistency also remains unresolved.

## 1. Completed in source

- Added the HN daily stock-history uniqueness constraint for fresh database initialization and an idempotent migration for existing databases. The migration checks for duplicates and fails without deleting or rewriting rows.
- Added deterministic master-data initialization for HN, DN, and HCM. It does not create inventory or operational transactions; seed conflicts are left unchanged.
- Updated Central PostgreSQL tool resolution to support executables found on `PATH`.
- Changed Central MongoDB backup to use `mongodump`/`mongorestore` directly through `MONGO_URI`, with credentials kept in a restricted temporary config file. Central's Docker image installs the MongoDB Database Tools.
- Changed regional Outbox retry handling so transient Kafka/network errors remain `PENDING` beyond `max_retry_count`; exponential backoff remains capped at 32 seconds. Permanent/non-retryable errors still reach `FAILED` after the configured limit.
- Bounded regional Kafka connection/request waits and producer retries; producer cleanup no longer blocks propagation of a send failure to the Outbox retry handler.
- Kept remote restore disabled; no restore is reported as successful.
- Kept the Nginx restart/recreate workaround documented below; dynamic DNS behavior was not changed.

## 2. Files changed

- `nodes/node_hn/04_create_constraints.sql`
- `nodes/node_hn/11_add_lstk_unique_constraint.sql` (new)
- `nodes/node_hn/05_insert_hn_data.sql`
- `nodes/node_dn/05_insert_dn_data.sql`
- `nodes/node_hcm/05_insert_hcm_data.sql`
- `central/backend/src/services/backupService.ts`
- `central/backend/src/services/backupService.test.ts`
- `central/backend/src/services/restoreService.ts`
- `deployment/Dockerfile.backend`
- `deployment/compose/central.yml`
- `deployment/compose/hanoi.yml`
- `hanoi/backend/src/workers/localOutboxWorker.ts`
- `hanoi/backend/src/workers/outboxStatus.ts`
- `hanoi/backend/src/workers/outboxStatus.test.ts` (new)
- `hanoi/backend/src/kafka/kafkaClient.ts`
- `hanoi/backend/src/kafka/producer.ts`
- `hanoi/backend/tests/outboxWorker.test.ts`
- `hanoi/backend/tests/kafkaProducer.test.ts` (new)
- `danang/backend/src/workers/localOutboxWorker.ts`
- `danang/backend/src/workers/outboxStatus.ts`
- `danang/backend/src/workers/outboxStatus.test.ts` (new)
- `danang/backend/src/kafka/kafkaClient.ts`
- `danang/backend/src/kafka/producer.ts`
- `hochiminh/backend/src/workers/localOutboxWorker.ts`
- `hochiminh/backend/src/workers/outboxStatus.ts`
- `hochiminh/backend/src/workers/outboxStatus.test.ts` (new)
- `hochiminh/backend/src/kafka/kafkaClient.ts`
- `hochiminh/backend/src/kafka/producer.ts`
- `artifacts/final-integration-report.md`

No production database or volume was touched. The isolated validation volume received the guarded HN uniqueness constraint, a successful synthetic Saga transfer, and synthetic Outbox/Mongo events; these test records were retained. No Git commit was made.

## 3. Build and test results

| Check | Result | Evidence |
|---|---|---|
| Central backend tests | PREVIOUS PASS; NOT RERUN | Earlier result: 4 test files, 13 tests; Central code was not changed in the Kafka recovery fix. |
| Hanoi backend tests | PASS (current recovery fix) | Full `npm test`: 6 test files, 15 tests; exit 0, including producer error propagation and retry-after-recovery cases. |
| Da Nang backend tests | NOT RERUN | Earlier result: 5 test files, 13 tests; this prior run does not verify the current Kafka client/producer changes. |
| Ho Chi Minh backend tests | NOT RERUN | Earlier result: 5 test files, 13 tests; this prior run does not verify the current Kafka client/producer changes. |
| Regional backend TypeScript builds | PASS (current recovery fix) | `npm run build` passed for Hanoi, Da Nang, and Ho Chi Minh; exit 0. Central was not rebuilt in this fix. |
| Four frontend builds | PREVIOUS PASS; NOT RERUN | Earlier `npm run build` passed; existing bundle-size warnings remain. |
| Compose configuration | PASS | The isolated multi-file configuration parsed successfully before rebuilding only the Hanoi Outbox worker. |
| Docker runtime | PASS | Docker daemon available; isolated validation containers are running. |
| Runtime health | PASS | All four API and all four frontend `/health` routes returned HTTP 200. |
| Browser E2E | NOT TESTED | No browser flow was run; UI login/dashboard behavior is not verified. |

## 4. PASS / FAIL / NOT TESTED

| Area | Status | Evidence / limitation |
|---|---|---|
| Backend/frontend compilation | PASS (recorded builds) | Current: all three regional backends built successfully. Central backend and four frontend builds passed in earlier validation; they were not rebuilt for this Kafka-only fix. |
| Compose syntax | PASS | All five Compose configurations parsed offline. |
| Regional PostgreSQL ownership | PASS (configuration) | Each regional backend is configured for its own regional PostgreSQL service. No live connection was checked this run. |
| Regional seed initialization | NOT TESTED | Fresh-database initialization and slotting scripts were not exercised. |
| HN Saga shipment constraint | PASS (isolated DB) | Duplicate check passed; the guarded migration added and verified `UNIQUE (ma_kho, ma_sp, ngay)`. |
| Full HN01 → DN01 Saga | PASS (isolated DB) | Transfer completed; Central state/status and monitoring were `COMPLETED`/`SUCCESS`, transfer status `HOAN_THANH`; source/destination stock deltas matched 3 units. Three Saga events were present in MongoDB. |
| Saga compensation | PARTIAL | Pre-shipment compensation was tested previously; controlled failure/compensation after this successful full Saga was not exercised. |
| Central and regional PostgreSQL backups | PASS | Central PostgreSQL and HN, DN, HCM backup APIs returned HTTP 200 with `success=true` and `validated=true`. |
| MongoDB backup | PASS (API/archive validation) | Central MongoDB backup returned HTTP 200 with `success=true` and `validated=true`; standalone MongoDB still provides no point-in-time guarantee during concurrent writes. |
| Remote restore | NOT TESTED / intentionally disabled | Remote PostgreSQL restore continues to return HTTP 501. No restore was attempted. |
| Outbox retry logic | PASS (unit and runtime) | Retryable broker failure becomes `PENDING` even at the configured attempt limit; next delivery marks the row `PROCESSED`. |
| Kafka outage/recovery | PASS (isolated runtime) | Synthetic event was retried after broker recovery with no worker restart or manual requeue. |
| Outbox → Kafka → Consumer → MongoDB | PASS (isolated runtime) | Recovered event was consumed and stored in MongoDB exactly once by `event_id`. |
| Frontend runtime/API health | PASS (health only) | All eight health routes returned HTTP 200; login/dashboard/transfer browser journeys were not tested. |
| Nginx after backend recreation | PASS (recovery workaround) | Restarting the affected Hanoi frontend restored its 502 proxy response; all frontend health routes now return 200. |
| Overall acceptance | NOT READY | Kafka outage/recovery passes. Fresh-database initialization and browser E2E remain unverified; MongoDB point-in-time consistency and remote restore remain unresolved or disabled. |

## 5. Remaining gaps and blockers

1. **Topology artifact unavailable.** `artifacts/project-topology.md` was not present in the workspace; integration work was based on the existing report and source configuration.
2. **Verify fresh-database initialization.** Run the ordered initialization and slotting scripts against disposable databases; the live check applied only the guarded HN migration to an existing isolated database.
3. **Browser/runtime validation.** Exercise login, dashboard, and transfer flows through the frontends; health checks alone do not verify UI behavior.
4. **MongoDB backup consistency.** The API/archive validated, but standalone MongoDB does not guarantee point-in-time consistency during concurrent writes.
5. **Nginx recovery workaround.** Backend recreation can leave Nginx with a stale resolved IP. Restart the matching frontend after backend replacement until dynamic DNS behavior is implemented and tested.
6. **Remote restore remains intentionally unsupported.** Keep HTTP 501 until a safe isolated restore workflow is implemented and validated.

## 6. Starting the system

From the repository root, configure the required deployment environment values (including PostgreSQL/MongoDB passwords and JWT keys) in a protected environment file. Do not use the report's parse-only values for a real deployment.

```powershell
docker compose -f deployment/compose/shared.yml up -d
docker compose -f deployment/compose/central.yml up -d --build
docker compose -f deployment/compose/hanoi.yml up -d --build
docker compose -f deployment/compose/danang.yml up -d --build
docker compose -f deployment/compose/hochiminh.yml up -d --build
```

Default frontends: Central `http://localhost:3000`, Hanoi `http://localhost:3001`, Da Nang `http://localhost:3002`, Ho Chi Minh `http://localhost:3003`. Default APIs use ports 5000–5003. Review existing volumes and deployment keys before starting; do not remove volumes.

If a backend container is recreated and its frontend proxy begins returning 502, restart only that region's frontend to refresh Nginx's resolved backend address, for example:

```powershell
docker compose -f deployment/compose/hanoi.yml restart hanoi-frontend
```

Equivalent service names are `central-frontend`, `danang-frontend`, and `hochiminh-frontend` in their corresponding Compose files.

## Verdict

**NOT READY FOR ACCEPTANCE.** The Docker runtime, all health routes, the complete HN→DN Saga, backup APIs, and Kafka outage→recovery flow were verified in the isolated stack. Fresh-database initialization and browser flows remain unverified; MongoDB point-in-time consistency and remote restore remain unresolved/disabled.
