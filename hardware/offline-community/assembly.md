# Assembly and First Start

1. Record each board's exact revision, frequency variant, serial identity and
   supplied antenna. Use the [profile and BOM](README.md) as the purchasing reference.
2. With power disconnected, attach the matching antenna carefully to the LoRa
   U.FL/IPEX connector. Do not confuse it with the Wi-Fi antenna. Attach antennas
   before transmitting. Protect the small coax connectors from strain.
3. Connect each board to a different computer using a tested USB data cable.
   Identify the serial device without changing permissions globally. Keep serial
   access restricted to the service account or local operator.
4. Obtain an approved official firmware bundle. Verify its stored digest and
   select the **heltec-v3** image for V3/V3.1. Do not flash V4 firmware onto V3.
   Follow upstream flashing instructions; this guide does not prescribe destructive
   flash offsets. Record firmware version and image digest.
5. Configure the legally applicable region, modem preset and a dedicated test
   channel on both nodes using official tools. Replace default public channel
   secrets. Confirm compatible settings; do not assume radio delivery proves
   application identity or confidentiality.
6. Exchange a short non-sensitive test message using the official client first.
   Record RSSI, SNR, hops, delivery/receipt times and channel settings. Establish a
   controlled baseline before testing an application bridge.
7. Enroll application identity fingerprints out of band. Then test authorized,
   altered, repeated and wrong-recipient application messages with the simulator
   and subsequently the radio bridge when available.
8. Provision the local model, corpus, dependencies and trust registry. Disconnect
   internet, Wi-Fi and cellular connectivity on both computers. USB remains the
   host-to-radio link. Verify a real question, local inference and radio answer.
9. Repeat after host restart and recipient outage. Preserve measured results in
   the [qualification record](qualification.md); do not mark unperformed steps passed.

Step 8 is the target hardware acceptance test. The supplied software simulator
alone does not complete it. Do not transmit personal or sensitive content using
the signature-only prototype.
