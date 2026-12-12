# Autonomous Energy and HumanAPI

The first USB prototype is powered by its computers. Computer batteries and the
radio board's small battery connector do not establish community-wide autonomy.

## Separate energy profile

```text
Manual or solar generator
        ↓
Qualified regulated charger
        ↓
Protected battery / energy buffer
        ↓
Rated DC or USB supply
        ↓
Radio node or explicitly sized computing host
```

Use a reviewed, rated power path. Do not connect an unregulated crank generator
directly to a lithium cell, board or computer. Record voltage/current compatibility,
protection, storage chemistry and charger behavior. No improvised cell wiring is
part of this reference.

Measure idle, inference, receive and transmit consumption separately. Record
usable stored Wh, conversion losses, battery temperature and recovery behavior.
Estimate runtime from **measured usable energy / measured average power**, then
validate it through a complete discharge/recharge trial. Measure human input and
actual delivered Wh before claiming useful hand-crank runtime. A crank may help
a low-power node; it is not assumed to power a large AI server.

## Human assistance example

An independently running local rule reads a qualified power sensor. On a threshold
crossing it creates one authenticated request: “Node A is low on power. Can you
turn the generator's crank?” A permitted human node may accept or decline.

Store the human's completion report separately from a sensor observation of
charging current. A human statement alone cannot mark charging as verified.
Apply hysteresis, cooldown, request expiry, cancellation and reassignment rules
to prevent repeated notifications. Preserve the request if the human node is offline.

The deterministic rule must be able to operate while model inference is suspended.
Sensor failure is reported as unknown, not as a valid battery measurement.
