# Offline Communication Contract — Draft v1

Status: reference prototype. Not a production security boundary.

An application message is a compact JWS with an Ed25519 signature (`alg: EdDSA`,
`typ: ecos-message+jws`, enrolled `kid`). The signature covers the exact encoded
header and payload bytes. Keys are resolved from a local registry, never accepted
from an untrusted message. Messages carry no private keys.

Required payload fields: `version` (1), UUID `id`, `sender`, `recipient`, `kind`,
integer Unix-second `issued_at` and `expires_at`, and object `body`.
The reference validates identity/key binding, explicit per-kind permission,
recipient, clock window, expiry, UUID and maximum encoded size before journaling.
It retains message IDs across restart and rejects a repeated message.

| Kind | Body / effect |
| --- | --- |
| `knowledge.request` | `text`; asks a permitted local knowledge service |
| `knowledge.answer` | `text`, `sources`; answer and cited reference records |
| `human.request` | `action`, `assignee`; creates a pending human request |
| `human.response` | `request_id`, `response`; accept, decline, cannot_act, reported_complete |
| `sensor.observation` | `request_id`, `outcome`; an enrolled sensor reports verified / not_verified |

Reference states: requested → accepted → reported_complete → verified, or
not_verified. Declined and cannot_act are separate outcomes. Only the assigned
identity can respond; a sensor observation requires its own permission and cannot
skip the human report. A person cannot assert a sensor-verified outcome.

The JSON [envelope schema](message.schema.json) is a wire-format reference.
The executable simulator additionally enforces semantic checks.

A separate [bounded radio framing reference](radio-transport.md) transports the
original signed bytes in software. It does not replace cryptographic validation
or establish RF interoperability.

## Production gates

The prototype has a single-writer atomic snapshot journal; it is not a distributed
database. Maximum payload size is not a radio packet size. Application encryption,
bounded radio fragmentation/reassembly, signed receipts, queue scheduling,
request cancellation/reassignment, trust synchronization and hardened storage are
separate implementation gates. Offline clocks require an explicit operating policy.
Do not use the signature-only example for confidential traffic.

Original contract and example code: Apache-2.0. Meshtastic is a separately licensed
transport implementation and is not included in this source example.
