# Offline Knowledge and Authenticated Communication

**The internet may go dark. Knowledge must remain accessible.**

A native capability track of ecOS >_ CogPOSIX, designed for communities,
individuals and organizations. No separate operating system or product brand is
required. The first implementation path uses existing computers and Meshtastic
radio boards, with an application bridge separate from upstream firmware.

## What exists in this increment

The [DIY hardware reference](../hardware/offline-community/README.md), component
list, wiring diagram, acceptance procedures and [message contract](../contracts/communication/v1/README.md)
are available as design artifacts. A dependency-free [software simulator](../examples/offline-community/README.md)
exercises signed messages, local enrollment, replay rejection, persistent receipts
and HumanAPI transitions. It does not establish radio coverage, energy autonomy,
secure production deployment or integration into the runtime daemon.

## End-to-end architecture

```mermaid
flowchart LR
    Person[Person / terminal] <--> Radio[Meshtastic / LoRa transport]
    Radio <--> Bridge[Bounded application bridge]
    Bridge <--> Journal[Authenticated message journal]
    Journal <--> Policy[Local policy and identity registry]
    Policy <--> Work[Knowledge retrieval / controlled inference]
    Policy <--> Human[HumanAPI / enabled human node]
    Journal --> Evidence[Portable evidence records]
```

The radio carries compact requests, answers and receipts. Models, indexes, large
documents and database replication use appropriate local storage or a separate
high-capacity connection. LoRa is not treated as broadband. A radio acknowledgement
is distinct from application receipt, human acceptance and completed execution.

The authoritative inbox/outbox is durable local storage; a portable spreadsheet
is an evidence export, not a shared mutable queue. Applications can display the
same signed original messages and recompute trust against their own registry.

## Trust and continuity

- Enroll identity keys locally, verifying fingerprints outside the radio channel.
- Separate origin authentication, authorization, transport confidentiality and
  factual correctness. A valid signature does not make a claim true.
- Reject malformed, oversized, expired, wrong-recipient, revoked and replayed
  messages before inference or any action.
- Persist pending work and replay evidence across restart; bound queue size,
  retries, reassembly memory, lifetime and airtime.
- Provision models, corpus, packages, trust roots and manuals before disconnecting.
  Verify that no login, DNS lookup or license renewal is needed for the advertised
  offline path.
- Keep direct document browsing usable when inference is unavailable.

Meshtastic channel configuration alone is not the application identity model.
The initial simulator signs messages but does not encrypt them. Sensitive radio
traffic remains blocked from qualification until application confidentiality,
key lifecycle and adversarial tests pass.

## HumanAPI

A HumanAPI request asks an authorized person to answer or intervene. An enabled
node presents the request, identity, deadline and allowed actions. The person may
accept, decline, report inability, answer or report completion. The system keeps
requests pending while disconnected and avoids repeated assignment or alerts.

For example, a deterministic local power rule can ask a person to turn a
generator's crank while the model service is off. A reported action and a measured
charging result are separate evidence. See [the energy reference](../hardware/offline-community/energy.md).
HumanAPI never treats a generated answer as a human decision or an actuator command.

## Independent community use and supported deployment

The community reference provides original software, interface contracts and DIY
assembly documentation under their stated licenses. Core offline use is designed
to continue without a mandatory service subscription. Users obtain radio hardware
from compatible suppliers. Optional commercial offerings may include assembled
kits, tested infrastructure, installation, curated knowledge, training and support.
Those services do not grant rights to third-party models, firmware or content.

## Delivery gates

| Gate | Acceptance evidence |
| --- | --- |
| OC0 — contracts and simulator | Identity, tamper, replay, restart, expiry and HumanAPI tests |
| OC1 — local knowledge | Named local model and corpus; source-backed answer with networking disabled |
| OC2 — real radio bridge | Two exact board revisions; bounded fragmentation, loss and duplicate tests |
| OC3 — application evidence | Original messages, receipts and source references survive export/import |
| OC4 — autonomous deployment | Measured power, outage/recovery, key recovery, installation and rollback |

OC0 is a reference prototype, not a security certification. OC1–OC4 require
separate implementation and measured evidence. This track does not imply that
the planned general multi-node compute fabric is already implemented.

## Upstream references

The existing [ETE-X developer integration](ete-x.md) provides a local CPU retrieval
path with separate component/model terms and recorded Linux qualification. Using
it with a new emergency corpus, message service and radio transport requires an
additional end-to-end profile test. Retrieval is distinct from generative inference.

- [Meshtastic firmware](https://github.com/meshtastic/firmware)
- [Official Python SDK](https://github.com/meshtastic/python)
- [Protocol definitions](https://github.com/meshtastic/protobufs)
- [Meshtastic security documentation](https://meshtastic.org/docs/overview/encryption/)
- [JWS specification](https://www.rfc-editor.org/rfc/rfc7515)
- [EdDSA JOSE algorithms](https://www.rfc-editor.org/rfc/rfc8037)

Original documentation: CC BY 4.0. Upstream components retain their own licenses.

## Building and checking the TX/RX pair

The [complete assembly reference](../hardware/offline-community/tx-rx.md) explains
that each complete board both transmits and receives. It includes a detailed
connection diagram, component schedule, firmware/channel setup and physical bench
procedure. Initial generated profiles leave transmission disabled until the
operator checks antennas, applicable region and channel configuration.

The [radio framing reference](../contracts/communication/v1/radio-transport.md)
passes software tests with exact signed-byte preservation. The combined 48-test
suite covers the simulator, framing, private profile handling and publication/site
boundaries. It does not establish a working RF adapter or a qualified radio link.
