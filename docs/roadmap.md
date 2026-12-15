# Roadmap and Evidence Gates

This is a dependency plan, not a delivery-date promise. Every implementation gate
starts unverified. Runtime, OS, commercial and learning work have different
acceptance criteria. A milestone passes only with an attached reproducible report.

As of 13 September 2026, an experimental R0/R1 subset is implemented and tested
on macOS and in a non-root, offline Linux x86-64 container. See the
[evidence report](implementation-r1.md). Bounded cancellation stress and global
memory-pressure tests pass; broader adversarial coverage and interface review
remain required before full gate sign-off. The experimental
[R2 sealed-input/snapshot-output subset](shared-memory.md) also passes Linux
validation with measured control/data separation. General mutable mappings remain
unimplemented. As of 14 September 2026, the experimental
[R3 ONNX CPU subset](onnx-worker.md) passes reference agreement, worker failure
recovery and pinned-artifact rejection tests. Independent security review, model
quality evaluation and distributable packaging remain open. As of 17 October
2026, an initial R4 subset adds local per-session round-robin dispatch and
session-scoped elapsed-time/outcome accounting. macOS evidence and remaining
Linux, priority, latency and application-identity gates are recorded in the
[development guide](development.md#local-scheduling-and-accounting-subset).
This is not full R4 sign-off; R5 onward remain planned.

As of 23 October 2026, the optional [ETE-X retrieval integration](ete-x.md) adds a
persistent CPU worker, compact local encoder/reranker models and real C ABI
acceptance tests. A fresh non-root offline Linux run passed. This is a bounded
developer profile with explicit model/corpus paths, not completion of the R5
package manager, live CogSheet application bridge or graphical OS preview.

## Next Delivery: Graphical Live Preview

Decision recorded 18 September 2026. The next customer-facing artifact is an
ecOS >_ Live ISO with XFCE, built with Debian Live/live-build and bootable in
QEMU. Start with one x86-64 VM profile and CPU inference, without GPU passthrough.
QEMU is the virtual machine, not the graphical environment. This is planned work;
no ISO, installer or validated VM configuration exists yet.

1. Select one useful demo workflow and its acceptance dataset. The existing digit
   classifier validates execution plumbing, not a complete document workflow.
2. Build the Live ISO with project branding, automatic runtime startup in the
   logged-in user's context, one graphical application calling CogPOSIX and a
   local model approved for redistribution.
3. Verify cold boot, desktop login, real inference and understandable errors with
   networking disabled. Record image checksum, package/model inventory and the
   exact QEMU/host configuration, including acceleration or emulation mode.
4. Only then add installation to a disposable VM disk. Remove the ISO and verify
   installed-system boot, persistent data and recovery before calling it an
   installable preview.
5. Validate a named physical machine before claiming bare-metal support. Keep
   VM performance measurements separate from native hardware measurements.

The first live session is nonpersistent unless a separately tested persistence
mode is supplied. It must not silently write to host disks. One genuine local
workflow is sufficient; the broader multi-application milestone remains separate.
Docker remains build/test infrastructure, not the customer-facing OS artifact.
Distributed execution, automatic learning, kernel tuning and mobile support do
not block this preview. No delivery date is committed.

## 1. Milestones

| ID | Deliverable | Acceptance evidence | Dependency |
| --- | --- | --- | --- |
| D0 | Expanded documentation repository | Coherent contracts, references and recorded open decisions | Current documentation task |
| R0 | ABI/protocol design | Headers/schema, ownership diagrams, error rules, chosen dynamic-output strategy | D0 |
| R1 | Mock runtime | Concurrent clients, handle isolation, cleanup, cancel races and bounded queues | R0 |
| R2 | Shared host memory | Descriptor validation, bounds/race tests, measured control/data separation | R1 |
| R3 | ONNX CPU worker | Reference output agreement, worker crash containment, no unrestricted model loading | R2 |
| R4 | Scheduling/accounting | Priority authorization, starvation policy, overload behavior and overhead report | R3 |
| R5 | Local model packages | Manifest/hash checks, approved activation, malformed package rejection | R3 |
| R6 | Graph/stream prototype | Two-model pipeline, dependency failure and buffer lifetime correctness | R4, R5 |
| R7 | One accelerator profile | Same contract, measured transfers/quality, reset and memory-pressure behavior | R4, R5 |
| F1 | Opt-in two-node execution | Authenticated enrollment, locality/egress denial, placement visibility, replay/revocation/partition tests | R4, R5, C1 |
| F2 | Governed knowledge services | Scoped DuckDB/Qdrant evaluation, provenance, freshness, deletion and tenant isolation | F1 and data-access policy |
| F3 | Optional distributed improvement research | Eligible data, held-out benefit, poisoning/privacy checks and independent promotion/rollback | F2 and separate learning approval |
| C1 | Controlled capability catalogue | Semantic profiles, pinned artifacts, quality reports and substitution tests | R5 |
| A1 | Independent applications | Three integrations spanning at least three model classes | R6, C1 |
| O1 | Graphical Live ISO preview | Debian Live + XFCE boots in QEMU; automatic runtime startup, one GUI workflow through CogPOSIX, bundled approved model and offline execution report | R3, selected workflow and redistribution review |
| O2 | Disk-installable developer preview | Install to disposable VM disk; boot without ISO, offline demo, persistent data and recovery evidence | O1 |
| O3 | Supported OS pilot | Bare-metal hardware matrix, signed updates, isolation and support procedures | O2, R7 if accelerator advertised |
| L1 | Optimization observation | Scoped telemetry, static/heuristic baseline and no control mutation | R4 |
| L2 | Bounded automatic tuning | Held-out benefit, policy enforcement, watchdog and rollback tests | L1, O3 |
| S1 | Security advisory research | Labeled evaluation, false-alert/overhead report, poisoning tests | Security baseline established |
| M1 | Mobile feasibility | Named device, service isolation, boot/update and power report | Stable contracts and funded use case |

The original mock, shared-memory, CPU, scheduler, registry and graph sequence is
preserved conceptually. Worker isolation moves ahead of untrusted real-model use.
An early accelerator benchmark follows CPU correctness to test buyer value before
the project builds the full OS experience.

F1-F3 are the planned [distributed intelligence track](distributed-intelligence.md).
They do not block a standalone local OS preview. F1 starts with whole-job dispatch,
not arbitrary cross-node model parallelism; F2 does not imply permission for F3.

## 2. Performance Protocol

Record hardware/firmware, kernel, runtime versions, model and adapter digests,
precision, input distribution, arrival rates, thread settings and thermal/power
state. Separate cold-load and warm-run measurements. Report repeated-run variation,
sample counts and unsupported configurations.

Compare direct runtime use, a competent existing shared inference configuration
where appropriate, and ecOS. Maintain equivalent model quality and preprocessing.
Measure P50/P95/P99 latency, throughput, queue delay, peak host/device memory,
copy/transfer volume, energy when instrumentation exists, and failure rate.

Include small jobs where IPC overhead may dominate, mixed-priority workloads and
nonparticipating background load. Report regressions as well as wins. Agree on
customer acceptance thresholds before claiming savings.

## 3. Mandatory Failure Tests

- Client crash during input mapping, queueing and execution.
- Worker crash or device reset with outstanding jobs.
- Cancellation racing dispatch and completion.
- Descriptor exhaustion, bounded queue overflow and memory pressure.
- Malformed tensor extents, stale handles and cross-client access.
- Interrupted package activation and incompatible model/runtime versions.
- Lost telemetry during an optimization experiment.
- Network disconnected before all advertised offline workflows.
- Interrupted OS update and insufficient staging storage.
- Recovery boot with daemon and learning services disabled.

## 4. OS Release Checklist

For O1, publish live-boot instructions after the ISO passes its QEMU tests; state
that live boot is not disk installation and does not promise persistence. Publish
O2 installation instructions only after installation to a disposable VM disk
succeeds. Before bare-metal support, test boot verification,
encryption/recovery, graphics, networking, audio, sleep/resume, selected accelerator,
model activation and user-data preservation through update/rollback.

Installer destructive actions require explicit target confirmation. Release tests
use designated disposable disks; do not use an operator's workstation as an
unattended installer target. Offline installation must include all assets needed
for the advertised initial capabilities.

## 5. Learning Release Checklist

Record the approved parameter envelope, predictor version, baseline, evaluation
set and rollback rules. Show that invalid/stale proposals are rejected, security
controls cannot be relaxed, and the watchdog functions independently of the model.
Learned cybersecurity responses need separate false-containment evaluation.

Kernel scheduling experiments are not a prerequisite for a useful runtime or OS.
Keep them out of production release criteria until measured value justifies them.

## 6. Evidence Record Template

```text
Milestone:
Commit / image digest:
Hardware and software profile:
Model / capability versions:
Baseline and input dataset:
Commands and reproducibility instructions:
Results and variation:
Failures and limitations:
Acceptance criteria passed / failed:
Reviewer and date:
```

## 7. Open Implementation Decisions

The prototype selects a [binary protocol](protocol.md), per-user deployment,
experimental C layouts and caller-sized fixed outputs. Before interface freeze,
review these choices and resolve dynamic output allocation, worker isolation
granularity, model candidates and initial device. After prototypes, choose OS base version, installer, update trust
roots, desktop and storage layout. Before public distribution, decide naming,
third-party asset rights, specification IP governance and support lifecycle.
Community licenses are selected in [LICENSE-SCOPE.md](../LICENSE-SCOPE.md).
These remain future decisions, not capabilities established by the mock runtime.

## 8. Offline Community Capability Track

Added 12 December 2026. This native track reuses the existing execution and
capability boundaries; it does not introduce another OS or replace F1–F3.

| Gate | Deliverable | Evidence required |
| --- | --- | --- |
| OC0 | Draft contract, DIY reference and single-writer simulator | Signature, identity, tamper, replay, restart, expiry and HumanAPI tests |
| OC1 | Provisioned local knowledge worker | Real local inference with cited sources and networking disabled |
| OC2 | Meshtastic bridge on named boards | Regional profile, confidentiality, bounded fragmentation and loss/recovery tests |
| OC3 | Application evidence exchange | Signed originals, receipts and sources survive portable import/export |
| OC4 | Qualified autonomous installation | Power measurements, backup, update/rollback and outage test |

OC0 is a reference implementation, not production release qualification. No radio
or energy measurement is claimed. See [the complete design](offline-community.md)
and [hardware acceptance record](../hardware/offline-community/qualification.md).

### TX/RX reference increment — 12 December 2026

The build guide now includes a two-transceiver diagram, external/factory connection
schedule, private-channel procedure, initial TX-disabled profile helper and a blank
A→B / B→A bench record. The original vendor schematic is linked with separate rights.
Bounded software framing handles reordering, duplicates, expiry and cancellation;
complete messages still pass the independent cryptographic verifier. The combined
suite passes 48 tests. These results do not qualify physical radios, confidentiality,
energy autonomy or a complete local-inference radio path.

Next: supervised local knowledge service and confidential message service, official
Meshtastic adapter, physical two-direction trials, application evidence exchange,
then a measured supported deployment. General distributed compute remains separate.

## Verification across milestones

The [AI Engineering Reliability Layer proposal](reliability.md) separates worker completion from acceptance. Start with local evidence and independent negative tests. Distributed verification depends on trusted nodes and the same acceptance rules.
