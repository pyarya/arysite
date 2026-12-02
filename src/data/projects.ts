// Project content for /projects. Edit text here; layout lives in src/pages/projects.astro.
import type { ImageMetadata } from "astro";

import kenaiKoda from "../assets/projects/kenai-koda.png";
import bmsRender from "../assets/projects/bms-render.png";
import bmsOnRobot from "../assets/projects/bms-on-robot.png";
import bmsRouting from "../assets/projects/bms-routing.png";
import bmsRework from "../assets/projects/bms-rework.png";
import auxlightFinal2 from "../assets/projects/auxlight-final-2.png";
import auxlightFinal from "../assets/projects/auxlight-final.png";
import auxlightOld from "../assets/projects/auxlight-old.png";
import auxlightTestPcb from "../assets/projects/auxlight-test-pcb.png";
import auxlightTestSetup from "../assets/projects/auxlight-test-setup.png";
import auxlightTestingOn from "../assets/projects/auxlight-testing-on.png";
import auxlightPcb from "../assets/projects/auxlight-pcb.png";
import gripperRender from "../assets/projects/gripper-render.png";
import gripperPcb from "../assets/projects/gripper-pcb.png";
import morseBreadboard from "../assets/projects/morse-breadboard.png";
import morseSchematic from "../assets/projects/morse-schematic.png";
import chairFull from "../assets/projects/chair-full.png";
import chairBattery from "../assets/projects/chair-battery.png";
import chairSpotweld from "../assets/projects/chair-spotweld.png";
import chairMotor from "../assets/projects/chair-motor.png";
import chairInternals from "../assets/projects/chair-internals.png";

// RF amplifier photos are optional: any of these files present in src/assets/projects/ get shown, in order.
const rfFiles = import.meta.glob<{ default: ImageMetadata }>("../assets/projects/rf-*.{png,jpg,jpeg,webp}", { eager: true });
const RF_CAPTIONS: Record<string, string> = {
  "rf-1-bare": "1. Bare FR-4 board",
  "rf-2-assembled": "2. Assembled",
  "rf-3-assembled-top": "3. Assembled, top view",
  "rf-4-final": "4. Final, hand-tuned board",
  "rf-5-vna": "VNA: 16.0 dB gain at 2.5 GHz (S11, S21, S22, 1–6 GHz)",
};
const rfGallery = Object.keys(rfFiles)
  .sort()
  .map((path) => {
    const key = path.split("/").pop()!.replace(/\.\w+$/, "");
    const caption = RF_CAPTIONS[key] ?? "RF amplifier";
    return { src: rfFiles[path].default, alt: caption, caption };
  });
const rfHero = rfGallery.find((g) => g.caption === RF_CAPTIONS["rf-4-final"]);

export interface Pic {
  src: ImageMetadata;
  alt: string;
  caption?: string;
}

export interface Section {
  heading: string;
  text?: string;
  items?: string[];
  table?: { head: string[]; rows: string[][] };
}

export interface Project {
  slug: string;
  title: string;
  org: string;
  status: "complete" | "wip" | "competed";
  /** One line a recruiter should remember. */
  hook: string;
  stats: { value: string; label: string }[];
  tech: string[];
  /** Filter categories. */
  tags: string[];
  hero?: Pic;
  gallery: Pic[];
  sections: Section[];
  quote?: { text: string; who: string };
}

export const projects: Project[] = [
  {
    slug: "battery-monitoring-system",
    title: "Battery Monitoring System",
    org: "ARVP · RoboSub 2025",
    status: "competed",
    hook:
      "A fault-tolerant power board for the AUVs Kenai and Koda. It helped the team win best Canadian team and place 9th of 60 at RoboSub 2025.",
    stats: [
      { value: "9th / 60", label: "RoboSub 2025" },
      { value: "#1", label: "Canadian team" },
      { value: "<5%", label: "rail deviation" },
    ],
    tech: ["4-layer PCB", "LTC4368", "LTC4421", "TCAN1042", "Teensy 4.0", "CAN bus"],
    tags: ["pcb design", "power", "firmware"],
    hero: { src: bmsRender, alt: "3D render of the assembled battery monitoring PCB" },
    gallery: [
      { src: kenaiKoda, alt: "Renders of the AUVs Kenai and Koda", caption: "Kenai & Koda" },
      { src: bmsOnRobot, alt: "Board installed in the AUV's electronics enclosure", caption: "On-robot" },
      { src: bmsRouting, alt: "PCB layout screenshot with the ground plane hidden", caption: "PCB routing, GND hidden" },
      { src: bmsRework, alt: "Close-up of a bodge wire on the rev 1 board", caption: "Rev 1 PCB rework test" },
    ],
    sections: [
      {
        heading: "Problem",
        text:
          "The autonomous submersible needed a fault-tolerant, high-current power system. It had to reliably supply multiple subsystems and switch safely between power sources.",
      },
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
        text:
          "Provided stable, fault-tolerant power delivery during real testing time. Validated safe operation under simulated fault conditions and high current loads. Won best Canadian team (out of 7 Canadian teams) and placed 9th of 60 teams at RoboSub 2025.",
      },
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
  {
    slug: "high-power-aux-light",
    title: "High Power Aux Light",
    org: "SEAMOR · internship",
    status: "complete",
    hook:
      "A 100 W, ~8k lumen auxiliary light for the Orca, de-risked with a test PCB before the final round driver board.",
    stats: [
      { value: "100 W", label: "design target" },
      { value: "~8k lm", label: "output target" },
      { value: "2", label: "boards: test → final" },
    ],
    tech: ["LED driver", "PCB design", "Thermal testing", "Dimming"],
    tags: ["pcb design", "power"],
    hero: { src: auxlightFinal2, alt: "Finished aux light housing with its round driver PCB" },
    gallery: [
      { src: auxlightOld, alt: "The existing serial aux light and its small round boards", caption: "The old serial aux light" },
      { src: auxlightTestPcb, alt: "Aux light driver test board", caption: "Test PCB" },
      { src: auxlightTestSetup, alt: "Test setup with the LED mounted on a heatsink", caption: "Test setup" },
      { src: auxlightTestingOn, alt: "Bench test with the light on and a power supply readout", caption: "Testing, light on" },
      { src: auxlightPcb, alt: "Front and back of the final round driver PCB", caption: "Final PCB, front & back" },
      { src: auxlightFinal, alt: "Final aux light housing with the PCB above it", caption: "Final assembly" },
    ],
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
      {
        heading: "Final product",
        text: "A full round PCB that mounts directly in the light housing.",
      },
    ],
  },
  {
    slug: "serial-gripper",
    title: "Updated Serial Gripper",
    org: "SEAMOR · internship",
    status: "complete",
    hook:
      "Redesigned the gripper board so it actually fits its housing, and added internal monitoring and a modern MCU.",
    stats: [],
    tech: ["PCB redesign", "MCU migration", "Power monitoring", "Environment sensing"],
    tags: ["pcb design", "embedded"],
    hero: { src: gripperRender, alt: "Render of the updated serial gripper PCB" },
    gallery: [{ src: gripperPcb, alt: "Assembled serial gripper PCB", caption: "Assembled board" }],
    sections: [
      {
        heading: "Old version",
        items: [
          "Did not fit in the housing due to connector placement",
          "No internal monitoring",
          "Legacy MCU",
        ],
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
  {
    slug: "rf-amplifier",
    title: "2.5 GHz Microstrip RF Amplifier",
    org: "RF amplifier lab",
    status: "complete",
    hook:
      "A single-stage S-band amplifier that measured 16.0 dB of gain at 2.5 GHz. The match came in short of target, and I traced the miss to the FR-4's permittivity.",
    stats: [
      { value: "16.0 dB", label: "measured gain" },
      { value: "2.5 GHz", label: "centre freq" },
      { value: "1–6 GHz", label: "no oscillation" },
    ],
    tech: ["CE3512K2 GaAs HJ-FET", "ADS", "FR-4 microstrip", "VNA"],
    tags: ["rf", "pcb design"],
    hero: rfHero,
    gallery: rfGallery.filter((g) => g !== rfHero),
    sections: [
      {
        heading: "Problem",
        text:
          "Design, build and test a single-stage S-band amplifier at 2.5 GHz. Only 0805 kit parts and microstrip lines on FR-4 were allowed.",
      },
      {
        heading: "Design & approach",
        items: [
          "Common-source CE3512K2 GaAs HJ-FET, biased at 3 V / 30 mA",
          "L-section match at each port: a 50 Ω microstrip line plus a shunt capacitor, designed in ADS (Smith Chart tool and LineCalc)",
          "ADS optimizer and tuning to absorb capacitor parasitics and DC-block reactance",
          "2-layer PCB with via-stitched grounds, with the bias network kept off the RF path",
        ],
      },
      {
        heading: "Testing & validation",
        text: "Targets, simulation and measurement (Agilent PNA-L VNA), all at 2.5 GHz:",
        table: {
          head: ["Metric", "Target", "Simulated", "Measured"],
          rows: [
            ["Gain", "> 10 dB", "17.5 dB", "16.0 dB"],
            ["S11 (input match)", "< −30 dB", "−49.9 dB", "−12.8 dB"],
            ["S22 (output match)", "< −30 dB", "−30.9 dB", "−10.9 dB"],
            ["Bandwidth", "> 100 MHz", "≥ 200 MHz", "15.5–16.1 dB gain, 2.45–2.55 GHz"],
            ["Stability", "—", "—", "No oscillation, 1–6 GHz"],
          ],
        },
        items: [
          "Traced a 100–200 MHz downward shift in the match to the fab's εr: 4.5, against the 4.25 that was modelled",
          "Re-tuned the board by hand, moving and resizing the shunt capacitors, and used finger tests on the live VNA trace to decide each change",
        ],
      },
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
  {
    slug: "morse-messaging",
    title: "Light-Based Bidirectional Morse Messaging",
    org: "Embedded systems design project",
    status: "complete",
    hook:
      "A two-way infrared Morse messenger on an ATmega328P in bare-metal C. The TA said it exceeded expectations for a wireless implementation.",
    stats: [
      { value: "2-way", label: "IR link" },
      { value: "5", label: "input symbols" },
      { value: "2.5 W", label: "peak power" },
    ],
    tech: ["ATmega328P", "Bare-metal C", "IR link", "HD44780 LCD"],
    tags: ["embedded", "firmware"],
    hero: { src: morseBreadboard, alt: "Morse messaging prototype with two LCDs on a breadboard" },
    gallery: [{ src: morseSchematic, alt: "Microcontroller schematic", caption: "Schematic" }],
    quote: {
      text: "i was not expecting you to actually get wireless communication working this is really awesome",
      who: "Teaching Assistant",
    },
    sections: [
      {
        heading: "Problem",
        text:
          "The embedded system design project needed a reliable short-range wireless link, without expensive or complicated hardware.",
      },
      {
        heading: "Design & approach",
        items: [
          "Built with an ATmega328P, an IR emitter/receiver and an HD44780 LCD",
          "Bare-metal C at register level for real-time timing",
          "5-symbol Morse input system: dot, dash, end character, space, cancel",
          "Bidirectional mode switching for send and receive",
        ],
      },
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
        text:
          "Achieved fully functional IR Morse messaging with high decoding accuracy. Recognized by the TA as exceeding expectations for a wireless implementation.",
        items: [
          "Designed the hardware configuration and the translation and display logic",
          "Supported the timing and interrupt firmware",
        ],
      },
    ],
  },
  {
    slug: "motorized-chair",
    title: "Motorized Chair",
    org: "Personal build",
    status: "wip",
    hook:
      "An armchair with an electric powertrain, steered by tilting a Wii Remote. I'm building the electrical and embedded side; a peer is doing the mechanical design.",
    stats: [
      { value: "2× 8S2P", label: "Li-ion packs" },
      { value: "2× 270kV", label: "BLDC motors" },
      { value: "Wii", label: "remote steering" },
    ],
    tech: ["8S2P Li-ion", "BMS", "Dual ESC", "BLDC", "Raspberry Pi", "UART", "Bluetooth"],
    tags: ["power", "embedded"],
    hero: { src: chairFull, alt: "Patterned armchair on its motorized drive base" },
    gallery: [
      { src: chairBattery, alt: "Battery pack assembly", caption: "Battery pack assembly" },
      { src: chairSpotweld, alt: "Nickel strip spot welding on the cells", caption: "Nickel strip spot welding" },
      { src: chairMotor, alt: "Motor assembly", caption: "Motor assembly" },
      { src: chairInternals, alt: "Battery, BMS and ESC wiring inside the base", caption: "Battery-BMS-ESC connections" },
    ],
    sections: [
      {
        heading: "What it is",
        text:
          "A motorized chair with electronic steering. The system has custom lithium-ion battery packs and dual brushless motors. Differential steering is controlled by a Raspberry Pi using gyroscope telemetry.",
      },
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
];

export const allTags = Array.from(new Set(projects.flatMap((p) => p.tags)));
