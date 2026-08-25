---
name: embedded
description: Use this skill for embedded software development tasks, especially firmware and vehicle telemetry contexts (CAN, LIN, UDS, RTOS, sensor data, logging, diagnostics, and communication stacks).
---

<!-- Tip: Use /create-skill in chat to generate content with agent assistance -->

## Purpose

Apply this skill when requests involve embedded systems code or vehicle telemetry pipelines. It is intended for MCU firmware, real-time behavior, low-level interfaces, and automotive data acquisition/transport.

## Use this skill when

- The task mentions embedded C/C++, firmware, microcontrollers, BSP/HAL, drivers, interrupts, DMA, timers, watchdogs, bootloaders, or RTOS.
- The task includes vehicle telemetry or automotive protocols such as CAN/CAN FD, LIN, UDS, J1939, OBD-II, MQTT telemetry uplink, or signal logging.
- The user asks for parsing/packing binary frames, DBC signal mapping, sensor sampling, buffering, filtering, timestamping, or fault/event reporting.

## Core behaviors

1. Prioritize deterministic and resource-aware solutions (CPU, RAM, flash, timing).
2. Prefer safe embedded patterns:
	- Fixed-size buffers where possible.
	- Explicit bounds checks.
	- Clear error paths and return codes.
	- Minimal dynamic allocation (or none in hard real-time paths).
3. Preserve real-time constraints:
	- Non-blocking I/O in time-critical paths.
	- ISR-safe design (short ISRs, defer work to tasks/queues).
	- Stable scheduling assumptions for RTOS tasks.
4. For telemetry:
	- Define message formats clearly (IDs, byte layout, endianness, scaling, units).
	- Include timestamp and sequence handling when relevant.
	- Handle dropped frames, retries, and link quality limits.
5. Favor portability and maintainability:
	- Separate hardware abstraction from application logic.
	- Use compile-time configuration for board/protocol variants.

## Output expectations

- Provide production-leaning embedded code snippets (typically C/C++).
- Include concise assumptions about target MCU/RTOS/protocol.
- When relevant, include validation guidance (unit tests, HIL/SIL checks, frame examples).
- Keep suggestions practical for automotive/telemetry reliability and diagnostics.

## Keywords

embedded, firmware, microcontroller, MCU, RTOS, FreeRTOS, interrupt, DMA, watchdog, bootloader, CAN, CAN FD, LIN, UDS, J1939, OBD-II, DBC, telemetry, vehicle data, diagnostics, sensor fusion, logging, edge gateway

## Example tasks

- "Create a CAN RX handler that decodes DBC signals into engineering units."
- "Implement a FreeRTOS telemetry task that batches sensor frames and publishes over MQTT."
- "Add UDS diagnostic DID read support with timeout and negative response handling."
- "Design a ring buffer for high-rate IMU samples with timestamp rollover protection."