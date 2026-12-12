# Offline Communication Software Simulator

Requires Node.js 20+. No downloads, model, cloud account or radio board is required.
From the repository root:

```sh
node --test tests/offline-community.test.mjs tests/offline-radio.test.mjs
```

The tests generate ephemeral Ed25519 keys, enroll identities in a local registry,
exchange signed messages and persist accepted evidence to temporary journals.
HumanAPI tests separate a person's completion report from an authorized sensor's
observation. No private key or runtime journal is committed to this repository.

This is a signature-only, single-writer reference for the
[draft communication contract](../../contracts/communication/v1/README.md).
It does not perform inference, use a real radio, encrypt content or implement a
multi-process database. Journal storage is bounded and fails closed at capacity;
it must not silently discard replay evidence. Protect its local directory.

The [framing reference](../../contracts/communication/v1/radio-transport.md)
adds bounded fragmentation, reordering/duplicate handling and cancellation tests.
It preserves the exact signed bytes but is not yet a radio SDK adapter. The
[profile helper](prepare-radio.mjs) creates local setup files with TX disabled;
its private-channel mode does not copy device identity keys or print the channel URL.

The [hardware acceptance test](../../hardware/offline-community/qualification.md)
remains separate. The bridge must gain bounded radio transport, confidentiality,
signed receipts and a supervised local knowledge worker before carrying sensitive
operational messages. No example response is represented as real AI inference.
