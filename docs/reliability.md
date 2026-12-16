# AI Engineering Reliability Layer

**Design proposal · December 2026**
This proposal extends the [execution contract](cogposix.md) with a separate acceptance decision. The current runtime does not implement this interface. The example below uses illustrative data.

## One job, two questions

Did the worker finish? Did the result meet the agreed requirements? An execution receipt answers the first question. An independent check against criteria fixed before execution answers the second.

LOGFORCE Family 08, **AI Reliability & Drift Intelligence**, monitors changes in workflow outcomes. Family 09, **Agent Runtime Behavioral Intelligence**, monitors changes in the behavior of components. A stable runtime can produce an incorrect result. A drift alert calls for investigation. Neither signal alone establishes correctness.

## A local example

A receipt contains two charges, £17.99 and £5.00. The task requires an exact sum in pence, the currency GBP and references to both source rows. The verifier obtains the two rows from an approved snapshot independently of the worker.

| Worker output | Execution | Acceptance |
| --- | --- | --- |
| 2299, GBP, both references | Finished | Accept after all checks pass |
| 2299, USD, both references | Finished | Reject the currency mismatch |
| 2299, GBP, one missing reference | Finished | Hold for missing evidence |
| 2299, GBP, both references but a changed snapshot | Finished | Require a fresh check |

If the source image is ambiguous, ask an authorized reviewer to confirm the amounts. Arithmetic alone cannot establish that the image was read correctly.

## Proposed evidence contract

1. **Before execution** the requester fixes the scope, permitted inputs, output schema, units, tolerances, required checks and policy version. Bind the contract to a digest.
2. **During execution** bind the run to the worker identity, capability version, runtime, input snapshot and output digest. Record third-party inference separately from data retrieval.
3. **At verification** a separate verifier checks the actual output against trusted references. Record the verifier identity, version, time and evidence for each check. A worker cannot grant itself approval.
4. **Before reuse** require all mandatory checks to pass, valid permissions and any required human decision. Invalidate the decision when dependencies change or authorization expires. A single accepted output does not qualify a model for other tasks.

## Local by default

Checks should work offline with local evidence. Missing evidence leaves the result pending. Internet access requires explicit authorization. A local connector must enforce disclosure policy on every response. Connecting an external agent does not give the runtime control over actions outside its boundary.

The first proposed integration is [CogSheet™](cogsheet-integration.md). See the [roadmap](roadmap.md) for runtime milestones. Independent evaluation on unseen cases and repeatability tests must precede claims of improved reliability.
