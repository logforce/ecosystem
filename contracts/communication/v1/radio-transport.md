# Radio Framing Reference v1

Status: software reference, not a radio-qualified transport.

The [implementation](../../../examples/offline-community/frames.mjs) preserves
the exact signed message bytes across bounded frames. The bench profile limits
each complete message to 2,048 bytes and each application frame to 180 bytes,
including its 60-byte header. The adapter must independently verify the actual
SDK/firmware payload limit and account for airtime before transmission.

| Byte offset | Length | Field |
| --- | --- | --- |
| 0 | 4 | ASCII `ECF1` |
| 4 | 16 | Random transfer identifier |
| 20 | 2 | Zero-based fragment index, unsigned big-endian |
| 22 | 2 | Fragment count, unsigned big-endian |
| 24 | 4 | Total original byte length, unsigned big-endian |
| 28 | 32 | SHA-256 of the complete original bytes |
| 60 | 1–120 | Original byte segment |

The receiver bounds total in-flight transfers, message length, fragment extents
and lifetime. It accepts reordering and identical duplicate fragments, rejects
conflicting fragments and removes cancelled/expired partial state. Partial
reassembly is memory-only; a durable sender/outbox remains a separate service.

A SHA-256 digest detects mixed or altered reassembly; **it does not authenticate
the sender**. Complete messages still require signature, identity, authorization,
expiry and replay checks before any application effect. The reference bridge
retains the accepted original and replay evidence across restart.

This reference does not implement application confidentiality, RF scheduling,
acknowledged retransmission, signed receipts or a Meshtastic SDK adapter. A shared
channel key does not replace enrolled application identities. Do not equate
software fragmentation tests with delivery or capacity measurements.

Long answers must use bounded summaries and local source references rather than
streaming models, full documents or vector indexes over the radio. A separate
high-capacity path can transfer eligible larger artifacts when available.
