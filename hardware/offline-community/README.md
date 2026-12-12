# DIY Radio Reference — Two Computers, Two Nodes

An initial hardware profile for the [offline community capability](../../docs/offline-community.md).
This reference uses commercially available boards without a custom PCB. It is an
assembly design, not a completed RF or energy test.

![Two-computer USB radio reference](wiring.svg)

## Profile OC-USB-868-01

| Item | Selection |
| --- | --- |
| Computers | Two existing machines with USB data and a supported local environment |
| Radio | Two Heltec WiFi LoRa 32 V3 or V3.1, exact revisions recorded |
| Regional variant | 863–870 MHz hardware for an applicable EU deployment |
| Radio chip / MCU | SX1262 / ESP32-S3 |
| Antenna interface | U.FL/IPEX, matched antenna and optional matching pigtail |
| Host connection | USB-A to USB-C data cable, one per node |
| Position | Manually configured if needed; this board has no built-in GPS |
| Initial power | USB from the host; no autonomous energy claim |

Choose region, channel settings and antenna according to the actual deployment
country. This profile does not authorize an arbitrary transmit power or duty cycle.
Other frequency variants are separate profiles, not interchangeable parts.

## Build documents

- [Complete TX/RX assembly guide](tx-rx.md) and [detailed connection diagram](tx-rx.svg).
- [Bill of materials](BOM.csv) — quantities and purchasing specifications; no invented prices.
- [Connection schedule](connections.csv) — external assembly versus factory wiring.
- [Assembly and first start](assembly.md).
- [Firmware, private channel and radio setup](radio-setup.md).
- [Two-direction bench test](bench-test.md) and [blank measurement record](bench-record.json).
- [Energy and human assistance](energy.md).
- [Qualification checklist](qualification.md).
- [Original connection diagram](wiring.svg).

The diagram documents external connections, not the board's PCB design. Vendor
schematics remain subject to their own rights; no open hardware license for a
vendor board is inferred from this guide. A future original custom design requires
its own published CAD, fabrication files, license and compliance review.

Both nodes transmit and receive. The first pair uses complete commercially
available boards; no separate TX-only/RX-only circuit, GPIO breadboard or custom
RF PCB is required. The exact manufacturer electrical schematic is linked in
the TX/RX guide. It is not relicensed or bundled as original project artwork.

Official references, reviewed 12 December 2026:
[Meshtastic Heltec guide](https://meshtastic.org/docs/hardware/devices/heltec-automation/lora32/),
[Heltec documentation](https://docs.heltec.org/en/node/esp32/wifi_lora_32/index.html),
[Meshtastic flashing documentation](https://meshtastic.org/docs/getting-started/flashing-firmware/).

Original documentation and diagram: CC BY 4.0. Hardware purchasing, RF testing
and regulatory qualification have not been performed by this reference.
