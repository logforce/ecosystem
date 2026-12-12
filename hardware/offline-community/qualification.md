# Hardware Qualification Record

Status: **not executed**. Fill this record with actual measurements.

| Test | Required evidence | Result |
| --- | --- | --- |
| Inventory | Board revisions, regional variants, antenna specifications, host OS | Pending |
| Software | Firmware/SDK versions, image hashes, local model/corpus inventory | Pending |
| RF configuration | Applicable country settings, frequency/preset, antenna, airtime rules | Pending |
| Offline cold start | No internet, Wi-Fi or cellular; no external auth or DNS requirement | Pending |
| End-to-end inference | Terminal request, received request, real local inference, returned answer | Pending |
| Identity | Out-of-band enrollment; unknown/revoked key, tamper, replay and expiry rejection | Pending |
| Confidentiality | Reviewed application encryption and key lifecycle; leakage analysis | Pending |
| Transport failures | Lost, reordered, repeated fragments; restart; recipient offline; bounded recovery | Pending |
| Capacity | Payload sizes, airtime, queue bounds, P50/P95 latency under measured load | Pending |
| HumanAPI | Accept/decline/cannot act; expiry, reassignment, cancellation; sensor distinction | Pending |
| Energy | Measured Wh, charging path, low-power recovery, autonomous runtime | Pending |
| Recovery | Backup/restore, key revocation, interrupted update, rollback | Pending |

Record date, operators, site conditions and failed cases. Software tests must be
reported separately from RF, physical safety and regulatory conformity.
