# Warehouse Management — Final Integration Report

**Generated:** 2026-12-13  
**Scope:** Central, Hanoi HN01, Da Nang DN01, Ho Chi Minh HCM01  
**Validation environment:** isolated Docker Compose stack with separate `warehouse_integration_*` database volumes and ports 53000–53003 (frontends), 55000–55003 (APIs), 55433–55436 (PostgreSQL), 9094 (Kafka), and 57018 (MongoDB).

## Summary

The four APIs, frontends, PostgreSQL instances, Kafka broker, MongoDB, and Central event consumer ran in the isolated validation stack. Authenticated dashboard APIs returned HTTP 200 for all four warehouse scopes. Synthetic Outbox events from HN01, DN01, and HCM01 were each published by that node's worker, consumed by Central, and persisted to MongoDB with the correct source node. Republishing the HN event did not create duplicate documents.

Remote PostgreSQL backup through Central's HTTP API succeeded for all three regions; each archive was validated and returned a checksum. Central PostgreSQL backup failed because the container's backup service checks `fs.existsSync('pg_dump')` while Compose supplies a PATH command name. MongoDB Event Store backup failed because Central's backup implementation invokes Docker from inside the backend container, where the Docker client/socket is not configured; it also defaults to a Mongo container name different from the Compose service. Remote restore returned HTTP 501 and was not attempted.

For a Saga attempt, a synthetic product was added to the isolated Central, HN, and DN databases and 20 units were seeded in HN01. Central successfully created and approved transfer `SGT261213083435`, and HN01 confirmed a reservation for 3 units. Shipping then failed in HN with PostgreSQL error `42P10`: `sp_ship_transfer` targets `ON CONFLICT (ma_kho, ma_sp, ngay)`, but the HN `lich_su_ton_kho` table has no matching unique constraint. The transaction rolled back with source stock unchanged at 20. Pre-shipment compensation succeeded: the reservation was released and Central recorded `COMPENSATION_COMPLETED` / `CANCELLED`; the transfer is `DA_HUY`. A complete successful Saga remains unverified.

**Acceptance: NOT MET.** The system is not ready for cleanup or acceptance while database seed initialization, Central/Mongo backup, Saga, and retry/recovery gaps remain unresolved.

## 1. Completed and verified

- Confirmed runtime API/database association using the four Compose configurations and authenticated dashboard requests.
- Loaded all four frontend login pages in Chromium. Invalid login credentials were rejected with HTTP 401 and the expected UI message.
- Authenticated dashboard requests through each frontend proxy returned HTTP 200 with the expected warehouse code. Responses contained empty stock arrays.
- Exercised HN01, DN01, and HCM01 Outbox → Kafka → Central consumer → MongoDB using unique synthetic events. All were marked `PROCESSED`, and MongoDB stored the expected `source_node`.
- Republished the HN01 event; MongoDB retained one document for that event in each relevant collection.
- Central called each regional internal backup API over HTTP. HN, DN, and HCM PostgreSQL backups returned HTTP 200, `validated: true`, non-zero archive sizes, and SHA-256 checksums.
- Remote PostgreSQL restore was refused with HTTP 501. No restore was run against any database.
- Exercised Central API create → approve → HN source-confirm for a 3-unit HN01 → DN01 Saga. HN01 created the reservation and its `TRANSFER_ACCEPTED` Outbox event was marked `PROCESSED`.
- HN source-ship failed with PostgreSQL `42P10` because its daily stock-history table lacks the unique key required by `sp_ship_transfer`. The failed transaction left stock unchanged; pre-shipment compensation released the reservation and cancelled the transfer.
- Refreshed the validation frontends after backend container replacement; all four `/health` proxy routes then returned HTTP 200 and all four authenticated dashboard proxies returned HTTP 200.
- Added only synthetic test fixtures to the isolated Central, HN, and DN validation databases; HCM and all non-validation databases were untouched. No schema, stored procedure, source code, or Compose configuration was changed.

## 2. Files changed

This is the only Markdown file retained as the current integration/status reference. At the user's request, the other 32 Markdown files in the workspace inventory—including older plans, reports, and reference documents—were removed to avoid conflicting guidance. This validation updated this report and inserted synthetic test fixtures only into the isolated Central, HN, and DN validation databases. No source code, Compose configuration, schema, or stored procedure was changed; existing non-Markdown local changes were preserved.

## 3. Build and test results

| Check | Result | Evidence |
|---|---|---|
| Central backend tests and TypeScript build | PASS | `npm test`: 4 files / 12 tests; `npm run build`; both exit 0 |
| Hanoi backend tests and TypeScript build | PASS | `npm test`: 4 files / 10 tests; `npm run build`; both exit 0 |
| Da Nang backend tests and TypeScript build | PASS | `npm test`: 4 files / 10 tests; `npm run build`; both exit 0 |
| Ho Chi Minh backend tests and TypeScript build | PASS | `npm test`: 4 files / 10 tests; `npm run build`; both exit 0 |
| Four frontend builds | PASS | Central, Hanoi, Da Nang, and Ho Chi Minh `npm run build`, exit 0 |
| Compose configuration | PASS (prior check) | All standalone Compose files and the isolated-volume override passed `docker compose config --quiet` |
| Runtime health | PASS | All four API and frontend health endpoints returned HTTP 200 after refreshing the validation frontends |

## 4. PASS / FAIL / NOT TESTED

| Area | Status | Result / evidence |
|---|---|---|
| Four backend-to-PostgreSQL connections | PASS (limited) | Authenticated dashboard requests reached the expected warehouse scope and returned HTTP 200; Compose assigns each backend its own PostgreSQL service. No cross-node DB access was used by these probes. |
| Four frontend-to-backend routes | PASS after frontend refresh | Nginx configs point to the matching backend service. Authenticated dashboard requests through all four frontends returned HTTP 200. |
| Login and JWT | PASS (limited) | All login pages rendered; invalid-credential flow correctly returned 401. A short-lived test ADMIN JWT signed inside the isolated Central container was used for API integration checks. Positive interactive login was not repeated for each region. |
| RBAC / warehouse scope | PASS (limited) | Previous API checks verified ADMIN/DIEU_PHOI cross-region access and HN-role access to HN01 only (foreign-node requests returned 403). |
| Internal HTTP API | PASS (limited) | Central successfully invoked all three regional PostgreSQL backup endpoints over HTTP with authentication. Transfer internal commands were not exercised end-to-end. |
| Outbox → Kafka → Consumer → MongoDB | PASS (synthetic events) | One synthetic event from each regional Outbox reached MongoDB with its correct source node. Duplicate HN event remained one document per target collection. |
| Outbox retry on broker failure | NOT TESTED | Broker was kept available; no outage was induced during this run. |
| Regional database initialization / seed data | FAIL | Fresh disposable DBs lacked operational seed rows. A test-only product/warehouse fixture and HN stock were inserted for this run; the earlier `10_create_slotting_bins.sql` initialization failure remains unresolved. |
| Saga progression | FAIL / blocked | Central create, approve, and HN source-confirm succeeded. HN source-ship failed with PostgreSQL `42P10` because `lich_su_ton_kho` lacks a unique constraint on `(ma_kho, ma_sp, ngay)`, required by `sp_ship_transfer`. No stock deduction or shipped event occurred; full Saga did not reach Kafka shipped-event processing or DN receive. |
| Saga compensation | PASS (pre-shipment only) | Central compensation completed, HN reservation changed to `RELEASED`, source stock remained 20, Saga status is `CANCELLED`, and transfer status is `DA_HUY`. Post-shipment compensation remains unsupported by the node API. |
| Central PostgreSQL backup | FAIL | API returned `success: false`: `PG_DUMP_PATH=pg_dump` is treated as a filesystem path by `fs.existsSync`, so the executable is rejected before use. |
| Regional PostgreSQL backup | PASS | HN, DN, and HCM archives were generated by each node's own API, validated with `pg_restore --list`, and returned checksums. |
| MongoDB Event Store backup | FAIL | API returned `success: false` (`mongodump exited -1`). Central invokes `docker exec` from its backend container; the deployment image/config does not provide the required Docker client/socket, and the default container name differs from the Compose service name. |
| PostgreSQL / MongoDB restore | NOT TESTED | Remote PostgreSQL restore safely returned HTTP 501. No restore was attempted; MongoDB restore was not attempted. |
| Full browser dashboard and transfer journey | NOT TESTED | SPA/login rendering and authenticated dashboard APIs were checked. The partial Saga test used REST APIs; full authenticated browser journeys were not completed for all regions. |
| Full-system acceptance | FAIL / NOT MET | Full Saga is blocked by the HN history-table constraint gap; retry and Central/Mongo backup gaps also remain. |

### Nginx observation

The first proxy probes to Central and Hanoi returned 502 because their backend containers had been replaced after the Nginx frontends started; Nginx had resolved the old container IPs at startup. Restarting only the isolated frontend containers refreshed the upstream resolution, after which all four frontends passed health and authenticated API checks. No application source was changed.

## 5. Remaining issues and minimum remediation

| Issue | Root cause → related files → minimum remediation |
|---|---|
| Fresh regional DBs lack required warehouse seed rows | Regional seed files do not establish the `kho` rows required by slotting/bin initialization (`nodes/node_hn/05_insert_hn_data.sql`, `nodes/node_dn/05_insert_dn_data.sql`, `nodes/node_hcm/05_insert_hcm_data.sql`, and each `10_create_slotting_bins.sql`). Current Saga fixtures are test-only, not a reproducible initialization fix. |
| Central PostgreSQL backup fails | `backupService.ts` checks `fs.existsSync(PG_DUMP_PATH)` while `deployment/compose/central.yml` sets `PG_DUMP_PATH: pg_dump`. Use an absolute installed path such as `/usr/bin/pg_dump` (and `/usr/bin/pg_restore`) or resolve executable names through `PATH`; then rerun the Central backup API. |
| MongoDB Event Store backup fails | `central/backend/src/services/backupService.ts` uses `docker exec` and defaults to `warehouse_mongodb`; `deployment/Dockerfile.backend` installs no Docker client and `deployment/compose/shared.yml` names the service `shared-mongodb`. Minimum safe remedy: run backup in a dedicated backup sidecar or use a direct MongoDB URI/tooling path. Do not mount the Docker socket into the Central API without an explicit security review. |
| HN Saga shipment fails | `sp_ship_transfer` in `nodes/node_hn/08_create_transaction_support.sql` uses `ON CONFLICT (ma_kho, ma_sp, ngay)`, but `nodes/node_hn/04_create_constraints.sql` does not define the matching unique key. Da Nang's counterpart defines `uq_lstk_kho_sp_ngay`; Hanoi's does not. Review and align HN schema initialization/migration with the intended daily-history uniqueness, then rerun the full Saga only in the isolated validation stack. No schema change was made during this test. |
| Retry behavior lacks runtime proof | No Kafka outage/recovery was induced. Test with disposable broker/network isolation and verify retry counters, backoff, and eventual processing before claiming retry PASS. |
| Remote restore unsupported | Controller explicitly returns HTTP 501 for non-Central targets. Keep it disabled until an isolated staging restore path and safety checks are implemented and verified. |
| Nginx upstream can become stale after backend recreation | The frontend's Nginx upstream is resolved at startup from `BACKEND_HOST` in `deployment/nginx/region.conf.template`. For routine backend replacement, recreate/restart the matching frontend or add an approved dynamic-DNS configuration and test it. |
| Persistent JWT keys | The validation environment used ephemeral test keys. Configure persistent deployment key material before relying on tokens across restarts or regions. No key material was written to files or included in this report. |

## 6. Starting the system

From the repository root, configure real deployment values for `POSTGRES_PASSWORD`, `MONGO_ROOT_PASSWORD`, `JWT_PRIVATE_KEY`, and `JWT_PUBLIC_KEY`, then start shared infrastructure followed by each service stack:

```powershell
docker compose -f deployment/compose/shared.yml up -d
docker compose -f deployment/compose/central.yml up -d --build
docker compose -f deployment/compose/hanoi.yml up -d --build
docker compose -f deployment/compose/danang.yml up -d --build
docker compose -f deployment/compose/hochiminh.yml up -d --build
```

Default frontends: Central `http://localhost:3000`, Hanoi `http://localhost:3001`, Da Nang `http://localhost:3002`, Ho Chi Minh `http://localhost:3003`. Default APIs: ports 5000–5003. Review existing production volumes and deployment keys before starting; do not use test placeholders for real deployments.

## Verdict

**NOT READY FOR ACCEPTANCE OR LEGACY-SOURCE CLEANUP.** The isolated stack proves the three regional Outbox paths, MongoDB event idempotency, frontend proxying, and remote regional PostgreSQL backup. The Saga test reached source confirmation but shipment failed on the missing HN daily-history unique constraint; pre-shipment compensation was verified, but a full Saga was not. Central PostgreSQL backup and MongoDB backup currently fail, broker retry has not been exercised, and remote restore is intentionally unsupported. Only isolated validation data received test fixtures; production data and existing local source changes were preserved.
