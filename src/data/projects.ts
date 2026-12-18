// Project content for /projects. Array order is display order. Layout lives in src/pages/projects.astro.
import type { ImageMetadata } from "astro";

import rf1 from "../assets/projects/rf-1-bare.jpg";
import rf2 from "../assets/projects/rf-2-assembled.jpg";
import rf3 from "../assets/projects/rf-3-assembled-top.jpg";
import rf4 from "../assets/projects/rf-4-final.jpg";
import rf4Wide from "../assets/projects/rf-4-final-wide.jpg";
import rf5 from "../assets/projects/rf-5-vna.jpg";
import rfSch from "../assets/projects/rf-sch.png";
import rfSmith from "../assets/projects/rf-smith.png";
import rfAdsIn from "../assets/projects/rf-ads-in.png";
import rfAdsOut from "../assets/projects/rf-ads-out.png";
import rfSim from "../assets/projects/rf-sim.png";
import auxlightFinal2 from "../assets/projects/auxlight-final-2.png";
import auxlightOld from "../assets/projects/auxlight-old.png";
import auxlightTestPcb from "../assets/projects/auxlight-test-pcb.png";
import auxlightTestSetup from "../assets/projects/auxlight-test-setup.png";
import auxlightTestingOn from "../assets/projects/auxlight-testing-on.png";
import auxlightPcb from "../assets/projects/auxlight-pcb.png";
import auxlightFinal from "../assets/projects/auxlight-final.png";
import gripperRender from "../assets/projects/gripper-render.png";
import gripperPcb from "../assets/projects/gripper-pcb.png";
import bmsRender from "../assets/projects/bms-render.png";
import bmsRouting from "../assets/projects/bms-routing.png";
import bmsRework from "../assets/projects/bms-rework.png";
import bmsOnRobot from "../assets/projects/bms-on-robot.png";
import kenaiKoda from "../assets/projects/kenai-koda.png";
import chairFull from "../assets/projects/chair-full.png";
import chairBattery from "../assets/projects/chair-battery.png";
import chairSpotweld from "../assets/projects/chair-spotweld.png";
import chairMotor from "../assets/projects/chair-motor.png";
import chairInternals from "../assets/projects/chair-internals.png";
import morseBreadboard from "../assets/projects/morse-breadboard.png";
import morseSchematic from "../assets/projects/morse-schematic.png";

export interface Pic {
  src: ImageMetadata;
  caption: string;
  /** Defaults to the caption. */
  alt?: string;
}

export interface Section {
  heading: string;
  text?: string;
  items?: string[];
  table?: { head: string[]; rows: string[][] };
}

export interface Project {
  /** Also the /projects#anchor. */
  slug: string;
  /** Old anchors that should open this project. */
  aliases?: string[];
  title: string;
  context: string;
  status: "complete" | "wip";
  tags: string[];
  /** Two sentences, shown on the tile and at the top of the case study. */
  summary: string;
  /** Build order. */
  photos: Pic[];
  /** Index into photos for the tile. */
  cover: number;
  /** Tile image when the cover photo crops badly to the tile's 4:3. */
  thumb?: ImageMetadata;
  stats: { value: string; label: string }[];
  tech: string[];
  /** Path to a PDF write-up in public/. */
  report?: string;
  tabs: { name: string; sections: Section[] }[];
  quote?: { text: string; who: string };
}

export const projects: Project[] = [
  {
    slug: "rf-amplifier",
    title: "2.5 GHz Microstrip RF Amplifier",
    context: "RF amplifier lab",
    status: "complete",
    tags: ["rf", "pcb design"],
    summary:
      "A single-stage 2.5 GHz amplifier on FR-4 microstrip, built around a CE3512K2 GaAs FET. It measured 16.0 dB of gain; the match came in low, which I traced in part to the board’s higher permittivity, and I re-tuned it by hand on the VNA.",
    photos: [
      { src: rfSch, caption: "1. Topology: common-source FET with L-section matches", alt: "Schematic of the single-stage common-source amplifier with input and output matching networks" },
      { src: rfSmith, caption: "2. ADS Smith chart: ideal input match (91.2° line + 1.95 pF)", alt: "ADS Smith chart tool showing the input match moved to 50 ohms" },
      { src: rfAdsIn, caption: "3. Final ADS schematic, input side", alt: "ADS schematic of the input side: feed line, DC block, shunt capacitor, TL3 and gate bias" },
      { src: rfAdsOut, caption: "4. Final ADS schematic, output side", alt: "ADS schematic of the output side: drain choke, TL4, shunt capacitor, DC block and feed line" },
      { src: rfSim, caption: "5. Simulated: 17.5 dB gain, S11 −49.9 dB, S22 −30.9 dB at 2.5 GHz", alt: "ADS plot of simulated S21, S22 and S11 from 2 to 4 GHz" },
      { src: rf1, caption: "6. Bare FR-4 board" },
      { src: rf2, caption: "7. Assembled" },
      { src: rf3, caption: "8. Assembled, top view" },
      { src: rf4, caption: "9. Final, hand-tuned board" },
      { src: rf5, caption: "VNA: 16.0 dB gain at 2.5 GHz", alt: "VNA trace of S11, S21 and S22 from 1 to 6 GHz" },
    ],
    cover: 8,
    thumb: rf4Wide,
    stats: [
      { value: "16.0 dB", label: "measured gain" },
      { value: "2.5 GHz", label: "centre freq" },
      { value: "1–6 GHz", label: "no oscillation" },
    ],
    tech: ["CE3512K2 GaAs HJ-FET", "ADS", "FR-4 microstrip", "VNA"],
    report: "/reports/rf-amplifier-report.pdf",
    tabs: [
      {
        name: "Overview",
        sections: [
          {
            heading: "Problem",
            text: "Design, build and test a single-stage S-band amplifier at 2.5 GHz. Only 0805 kit parts and microstrip lines on FR-4 were allowed.",
          },
        ],
      },
      {
        name: "Design",
        sections: [
          {
            heading: "Design & approach",
            items: [
              "Common-source CE3512K2 GaAs HJ-FET, biased at 3 V / 30 mA",
              "L-section match at each port: a 50 Ω microstrip line plus a shunt capacitor, designed in ADS (Smith Chart tool and LineCalc)",
              "ADS optimizer and tuning to absorb capacitor parasitics and DC-block reactance",
              "2-layer PCB with via-stitched grounds, with the bias network kept off the RF path",
            ],
          },
        ],
      },
      {
        name: "Testing & Results",
        sections: [
          {
            heading: "Testing & validation",
            text: "Targets, simulation and measurement (Agilent PNA-L VNA), all at 2.5 GHz:",
            table: {
              head: ["Metric", "Target", "Simulated", "Measured"],
              rows: [
                ["Gain", "> 10 dB", "17.5 dB", "16.0 dB"],
                ["S11 (input match)", "< −10 dB (−30 dB in sim)", "−49.9 dB", "−12.8 dB"],
                ["S22 (output match)", "< −10 dB (−30 dB in sim)", "−30.9 dB", "−10.9 dB"],
                ["Bandwidth (both ports < −10 dB)", "> 100 MHz", "2.40–2.64 GHz", "≈ 2.1–2.5 GHz"],
                ["Gain flatness", "—", "—", "15.5–16.1 dB, 2.45–2.55 GHz"],
                ["Stability", "—", "—", "No oscillation, 1–6 GHz"],
              ],
            },
            items: [
              "The match landed 100–200 MHz low. The fab’s εr of 4.5, against the 4.25 that was modelled, explains about a third to half of that; capacitor tolerance, solder and via inductance likely account for the rest",
              "Re-tuned the board by hand, moving the shunt capacitors toward the transistor and increasing them to 0.8 and 0.7 pF, using finger tests on the live VNA trace to decide each change",
            ],
          },
        ],
      },
      {
        name: "My Role",
        sections: [
          {
            heading: "My role",
            items: [
              "Designed the input and output matching networks and ran the ADS optimization",
              "Laid out the RF PCB and chose the parts from the AVX kits",
              "Assembled, tuned and characterized the board on the VNA",
              "Did the root-cause analysis of the gap between simulation and measurement",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "seamor",
    aliases: ["high-power-aux-light", "serial-gripper"],
    title: "SEAMOR: Aux Light + Serial Gripper",
    context: "SEAMOR Marine · Internship",
    status: "complete",
    tags: ["pcb design", "power", "embedded"],
    summary:
      "Two boards for SEAMOR’s ROVs: a 100 W, ~8,000-lumen auxiliary light for the Orca, and a redesigned serial gripper controller. The light was de-risked on a test PCB before the final round driver; the gripper now fits its housing and monitors its own power and environment.",
    photos: [
      { src: auxlightFinal2, caption: "Aux light: finished housing with round driver PCB" },
      { src: auxlightOld, caption: "Aux light: the old serial aux light" },
      { src: auxlightTestPcb, caption: "Aux light: test PCB" },
      { src: auxlightTestSetup, caption: "Aux light: test setup", alt: "Test setup with the LED mounted on a heatsink" },
      { src: auxlightTestingOn, caption: "Aux light: testing, light on" },
      { src: auxlightPcb, caption: "Aux light: final PCB, front & back" },
      { src: auxlightFinal, caption: "Aux light: final assembly" },
      { src: gripperRender, caption: "Gripper: render of the updated PCB" },
      { src: gripperPcb, caption: "Gripper: assembled board" },
    ],
    cover: 0,
    stats: [
      { value: "100 W", label: "aux light target" },
      { value: "~8k lm", label: "output target" },
      { value: "2", label: "boards shipped" },
    ],
    tech: ["LED driver", "Thermal testing", "Dimming", "PCB redesign", "MCU migration", "Power monitoring", "Environment sensing"],
    tabs: [
      {
        name: "Overview",
        sections: [
          {
            heading: "What I built",
            text: "Two hardware projects from my internship at SEAMOR Marine.",
            items: [
              "High Power Aux Light: a brighter light for the Orca ROV, taken from test board to a final round driver PCB",
              "Updated Serial Gripper: a board redesign that fits the housing and adds monitoring and a modern MCU",
            ],
          },
        ],
      },
      {
        name: "Aux Light",
        sections: [
          {
            heading: "Problem",
            items: [
              "Wanted a higher power light for Orca",
              "Initial design requirements of 100 W and around 8k lumens",
              "The existing serial aux light lacked the capability",
            ],
          },
          {
            heading: "Getting there: test PCB",
            items: [
              "Built an evaluation board first",
              "Tested driver thermals and dimming methods",
              "Used it to set the fault and shutdown thresholds before creating the final product",
              "Also allowed quick colour temperature comparisons",
            ],
          },
          { heading: "Final product", text: "A full round PCB that mounts directly in the light housing." },
        ],
      },
      {
        name: "Serial Gripper",
        sections: [
          {
            heading: "Old version",
            items: ["Did not fit in the housing due to connector placement", "No internal monitoring", "Legacy MCU"],
          },
          {
            heading: "My updates",
            items: [
              "Internal environment sensors",
              "Voltage and current monitoring",
              "Updated MCU",
              "Connector moved so the board fits in the housing",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "battery-monitoring-system",
    title: "Battery Monitoring System",
    context: "ARVP · RoboSub 2025",
    status: "complete",
    tags: ["pcb design", "power", "firmware"],
    summary:
      "A fault-tolerant 4-layer power board for ARVP’s underwater robots Kenai and Koda, with 5-channel protection, hot-swap and CAN telemetry. It held rail deviation under 5% on the bench, and the team placed 9th of 60 and best Canadian team at RoboSub 2025.",
    photos: [
      { src: bmsRender, caption: "3D render of the assembled PCB" },
      { src: bmsRouting, caption: "PCB routing, GND hidden" },
      { src: bmsRework, caption: "Rev 1 PCB rework test", alt: "Close-up of a bodge wire on the rev 1 board" },
      { src: bmsOnRobot, caption: "On-robot", alt: "Board installed in the AUV's electronics enclosure" },
      { src: kenaiKoda, caption: "Kenai & Koda", alt: "Renders of the AUVs Kenai and Koda" },
    ],
    cover: 0,
    stats: [
      { value: "9th / 60", label: "RoboSub 2025" },
      { value: "#1", label: "Canadian team" },
      { value: "<5%", label: "rail deviation" },
    ],
    tech: ["4-layer PCB", "LTC4368", "LTC4421", "TCAN1042", "Teensy 4.0", "CAN bus"],
    tabs: [
      {
        name: "Overview",
        sections: [
          {
            heading: "Problem",
            text: "The autonomous submersible needed a fault-tolerant, high-current power system. It had to reliably supply multiple subsystems and switch safely between power sources.",
          },
        ],
      },
      {
        name: "Design",
        sections: [
          {
            heading: "Design & approach",
            items: [
              "Compact 11.5 × 10.5 cm 4-layer PCB, developed for 12-hour underwater testing",
              "5-channel reverse-polarity and overcurrent protection (LTC4368/LTC4421)",
              "Power-priority hot-swapping",
              "CAN bus integration (TCAN1042 + Teensy 4.0) for real-time telemetry",
              "Dual DC/DC converters: 12 V @ 20 A and 5 V @ 2 A outputs",
              "Safety shutdown circuit tied to leak detection",
            ],
          },
        ],
      },
      {
        name: "Testing & Results",
        sections: [
          {
            heading: "Testing & validation",
            items: [
              "Simulated OV/OC events to confirm automatic shutdown and retry",
              "Verified functionality with an oscilloscope and I²C testing",
              "Bench-tested sustained load on the 12 V and 16.8 V battery rails, with under 5% voltage deviation",
              "Confirmed CAN message transmission and fault reporting with a USB CAN analyzer",
              "Validated safe source switching between battery and external power under load",
            ],
          },
          {
            heading: "Results",
            text: "Provided stable, fault-tolerant power delivery during real testing time. Validated safe operation under simulated fault conditions and high current loads. Won best Canadian team (out of 7 Canadian teams) and placed 9th of 60 teams at RoboSub 2025.",
          },
        ],
      },
      {
        name: "My Role",
        sections: [
          {
            heading: "My role",
            items: [
              "Contributed to the protection, converter and comms schematic designs",
              "PCB layout and physical board design, end to end",
              "Design for manufacturability",
              "High-current throughput design",
              "Board bring-up, testing and two revisions",
              "Firmware in Teensyduino, with voltage and current telemetry over CAN bus",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "motorized-chair",
    title: "Motorized Chair",
    context: "Personal build",
    status: "wip",
    tags: ["power", "embedded"],
    summary:
      "An armchair on an electric powertrain: two custom 8S2P Li-ion packs driving dual 270kV BLDC motors. I’m building the electrical and embedded side, with differential steering from a tilted Wii Remote via a Raspberry Pi.",
    photos: [
      { src: chairFull, caption: "Patterned armchair on its motorized drive base" },
      { src: chairBattery, caption: "Battery pack assembly" },
      { src: chairSpotweld, caption: "Nickel strip spot welding" },
      { src: chairMotor, caption: "Motor assembly" },
      { src: chairInternals, caption: "Battery-BMS-ESC connections" },
    ],
    cover: 0,
    stats: [
      { value: "2× 8S2P", label: "Li-ion packs" },
      { value: "2× 270kV", label: "BLDC motors" },
      { value: "Wii", label: "remote steering" },
    ],
    tech: ["8S2P Li-ion", "BMS", "Dual ESC", "BLDC", "Raspberry Pi", "UART", "Bluetooth"],
    tabs: [
      {
        name: "Overview",
        sections: [
          {
            heading: "What it is",
            text: "A motorized chair with electronic steering. The system has custom lithium-ion battery packs and dual brushless motors. Differential steering is controlled by a Raspberry Pi using gyroscope telemetry.",
          },
        ],
      },
      {
        name: "Build",
        sections: [
          {
            heading: "Process",
            items: [
              "Power system: assembled two custom 8S2P battery packs from INR-21700-P42B 4200 mAh cells, with a BMS for voltage monitoring, cell balancing, and over-charge and over-discharge protection",
              "Drivetrain: wired the battery system to a dual electronic speed controller (ESC) driving two 270kV motors",
              "Embedded steering: the Pi receives Bluetooth gyroscope data from a Wii Remote, parses the directional intent, and sends matching motor commands to the ESC over UART",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "morse-messaging",
    title: "IR Bidirectional Morse Messenger",
    context: "Embedded systems design project",
    status: "complete",
    tags: ["embedded", "firmware"],
    summary:
      "A two-way infrared Morse messenger on an ATmega328P, written in bare-metal C with an LCD for each side. The TA called it beyond expectations for a wireless implementation.",
    photos: [
      { src: morseBreadboard, caption: "Morse messaging prototype with two LCDs on a breadboard" },
      { src: morseSchematic, caption: "Schematic", alt: "Microcontroller schematic" },
    ],
    cover: 0,
    stats: [
      { value: "2-way", label: "IR link" },
      { value: "5", label: "input symbols" },
      { value: "2.5 W", label: "peak power" },
    ],
    tech: ["ATmega328P", "Bare-metal C", "IR link", "HD44780 LCD"],
    quote: {
      text: "i was not expecting you to actually get wireless communication working this is really awesome",
      who: "Teaching Assistant",
    },
    tabs: [
      {
        name: "Overview",
        sections: [
          {
            heading: "Problem",
            text: "The embedded system design project needed a reliable short-range wireless link, without expensive or complicated hardware.",
          },
        ],
      },
      {
        name: "Design",
        sections: [
          {
            heading: "Design & approach",
            items: [
              "Built with an ATmega328P, an IR emitter/receiver and an HD44780 LCD",
              "Bare-metal C at register level for real-time timing",
              "5-symbol Morse input system: dot, dash, end character, space, cancel",
              "Bidirectional mode switching for send and receive",
            ],
          },
        ],
      },
      {
        name: "Testing & Results",
        sections: [
          {
            heading: "Testing & validation",
            items: [
              "Verified IR transmission accuracy across variable input speeds",
              "Measured power at 2.5 W under peak load",
              "Validated mode switching with visual LCD feedback",
              "A custom PLA signal tube made IR testing reliable",
            ],
          },
          {
            heading: "Results & my role",
            text: "Achieved fully functional IR Morse messaging with high decoding accuracy. Recognized by the TA as exceeding expectations for a wireless implementation.",
            items: [
              "Designed the hardware configuration and the translation and display logic",
              "Supported the timing and interrupt firmware",
            ],
          },
        ],
      },
    ],
  },
];

export const allTags = Array.from(new Set(projects.flatMap((p) => p.tags)));
