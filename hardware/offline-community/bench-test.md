# Two-Direction TX/RX Bench Test

Status: procedure supplied; **not physically executed**.

## Record the test profile

Use [the record template](bench-record.json). Capture actual date, operators,
both board revisions and frequency variants, firmware/SDK versions and image
digests, host OS, antenna specifications, legal regional settings and test location.
Leave unknown measurements null. Private keys and channel secrets do not belong
in the shared record.

## A → B, then B → A

1. Use a controlled location and a deliberately small, non-sensitive message.
   Keep both antennas attached and account for nearby users of the same spectrum.
2. On B, run the official client with its exact serial port in receive/listen mode.
   Keep the resulting log local; it may contain device identifiers or positions.
3. On A, send `OC-A-B-001` specifically to B's observed node ID, not to an invented
   value. The pinned SDK supports `--dest`, `--sendtext` and `--ack`.
4. Record sender/receiver IDs, original payload, receive time and acknowledgement
   outcome. Record RSSI/SNR/hops only when actually supplied by the receiver.
5. Reverse roles and send `OC-B-A-001` from B to A. Repeat a small declared number
   of trials with pacing appropriate to the modem and airtime budget.

Example command shape; replace both placeholders:

```sh
meshtastic --port /dev/serial/by-id/BOARD_A --dest '!REPLACE_WITH_B_NODE_ID' --sendtext OC-A-B-001 --ack
```

An acknowledgement proves only the corresponding transport-level outcome. It
does not prove an authenticated application identity, AI execution or human action.

## Offline and failure checks

- Disable internet, host Wi-Fi/cellular, radio Wi-Fi/Bluetooth and MQTT. USB remains
  the host-to-radio link. Repeat both directions and record the actual interfaces.
- Disconnect B temporarily. The application must show pending/expired rather
  than completed work; a failed radio send is not a completed knowledge query.
- Reconnect B and verify bounded delivery behavior. Application duplicate/replay
  tests use the separate signed-message verifier, not just SDK packet IDs.
- Record loss, retries and elapsed time. Do not infer range, latency or capacity
  from the software simulator.

## What completes the next system milestone

The radio-only bench test precedes: a signed question transported in bounded
frames, a real local knowledge/inference response, verified application receipts,
HumanAPI response and independent power observation where a qualified sensor is
available. Encryption, identity lifecycle and real board tests remain separate
release gates. The software framing tests do not count as an RF test.
