# Building the TX/RX Pair

Each node is a **transceiver**: the same board transmits a request and receives
the reply. There is no separate transmitter-only board or receiver-only board.
The initial pair has two complete radio boards, not a radio front end assembled
from loose RF components. The same radio path supports both directions.

![TX/RX assembly and internal functional blocks](tx-rx.svg)

## What the builder connects

| Node A — terminal | Node B — local knowledge host |
| --- | --- |
| Existing computer A | Existing computer B |
| USB-A to USB-C data cable C1 | USB-A to USB-C data cable C2 |
| Complete Heltec V3.1 board R1 | Complete Heltec V3.1 board R2 |
| Matching antenna A1 on the LoRa U.FL connector | Matching antenna A2 on the LoRa U.FL connector |
| Protective enclosure / mounting | Protective enclosure / mounting |

V3.1 is the preferred documented revision because its original electrical
schematic is available. Record actual supplier/revision/frequency before ordering.
The existing V3 firmware target also covers V3.1; other revisions are separate
profiles. The [BOM](BOM.csv) and [connection schedule](connections.csv) describe
the assembly. Neither a soldered GPIO harness nor an external RF amplifier is
needed for this USB prototype.

## What is already on the board

The board contains its USB interface, USB-to-UART bridge, microcontroller, LoRa
transceiver and RF circuitry. The diagram's dashed internal boundary explains
those functions; it is **not** a new PCB layout or fabrication schematic.
The factory SPI/control wiring must not be re-created on an external breadboard.

The complete manufacturer drawing is
[Heltec V3.1 schematic, original PDF](https://resource.heltec.cn/download/WiFi_LoRa_32_V3/HTIT-WB32LA%28F%29_V3.1_Schematic_Diagram.pdf).
It identifies the ESP32-S3FN8, CP2102, SX1262 and LoRa IPEX connection. Vendor rights
remain separate from the original CC BY 4.0 assembly diagram in this repository.
This reference does not grant a license to manufacture the vendor's PCB.

## Assembly sequence

1. Compare both delivered boards with the recorded revision/frequency specification.
2. Leave power disconnected. Install insulating supports and strain relief.
3. Attach each matched LoRa antenna to its own board. Use a matching pigtail only
   when required by the enclosure; check connector gender and cable strain.
4. Connect each board to a different computer by USB data cable. The computers
   are not connected to one another by the USB cable.
5. Load the selected official firmware using the named serial port, then apply
   the [radio setup procedure](radio-setup.md).
6. Conduct the [two-direction bench test](bench-test.md) before introducing AI,
   encryption extensions, HumanAPI or an autonomous energy subsystem.

The boards are complete commercial RF devices, but assembling a pair does not
establish a certified end product, guaranteed range or measured energy autonomy.

## Out of scope for the first pair

Standalone keyboard/display terminals, custom PCBs, solar/crank power and repeaters
are subsequent profiles. The initial prototype uses the computers for user input,
storage and inference. Consult the [energy path](energy.md) for the separate
protected charging and storage design.
