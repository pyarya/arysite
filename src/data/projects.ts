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
import bmsOnRobotThumb from "../assets/projects/bms-on-robot-thumb.jpg";
import kenaiKoda from "../assets/projects/kenai-koda.png";
import chairFull from "../assets/projects/chair-full.png";
import chairBattery from "../assets/projects/chair-battery.png";
import chairSpotweld from "../assets/projects/chair-spotweld.png";
import chairMotor from "../assets/projects/chair-motor.png";
import chairInternals from "../assets/projects/chair-internals.png";
import morseBreadboard from "../assets/projects/morse-breadboard.png";
import morseSchematic from "../assets/projects/morse-schematic.png";
import iffPcb3d from "../assets/projects/iff-pcb-3d.png";
import iffPcb3dThumb from "../assets/projects/iff-pcb-3d-thumb.png";
import iffHfss from "../assets/projects/iff-hfss.png";
import iffAntennaBoards from "../assets/projects/iff-antenna-boards.png";
import iff3dGain from "../assets/projects/iff-3d-gain.png";
import iffSparams from "../assets/projects/iff-sparams.png";
import iffPdoa from "../assets/projects/iff-pdoa.png";
import iffCavityStudy from "../assets/projects/iff-cavity-study.png";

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
  /** A source link shown after the text. */
  link?: { href: string; label: string };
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
  /** Index into photos for the tile: the real thing, not a render, when there is a photo. */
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
      "A single-stage 2.5 GHz amplifier on FR-4 microstrip, built around a CE3512K2 GaAs FET. It measured 16.0 dB of gain at 2.5 GHz; the input and output match came in low, traced in part to the board’s higher permittivity, and was re-tuned by hand on the VNA.",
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
    aliases: ["high-power-aux-light", "serial-gripper", "thruster-driver"],
    title: "SEAMOR: Subsea LED Driver + Motor Drivers",
    context: "SEAMOR Marine · Electrical Design Engineer Intern",
    status: "complete",
    tags: ["pcb design", "power", "embedded"],
    summary:
      "Three boards for SEAMOR’s ROVs: a 72 W subsea LED driver for the Orca’s auxiliary light, and DRV8262 H-bridge drivers for a 48 V / 200 W thruster and an underwater gripper. The LED driver runs a 36 V COB at 2 A off the 48 V bus with full 0–100% dimming over Modbus RTU, at a $100 board BOM against a $1,500 electromechanical budget.",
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
      { value: "72 W", label: "subsea LED driver" },
      { value: "0–100%", label: "dimming over Modbus RTU" },
      { value: "$100", label: "board BOM vs. $1,500 budget" },
    ],
    tech: ["LP8868Z-Q1", "STM32G4", "Modbus RTU (RS-485)", "I²C", "DRV8262", "Thermal testing"],
    tabs: [
      {
        name: "Overview",
        sections: [
          {
            heading: "What was built",
            text: "Electrical design work from a summer internship at SEAMOR Marine.",
            items: [
              "Aux light LED driver: a 72 W driver PCBA for the Orca ROV, de-risked on a test PCB before the final round board",
              "Thruster driver: a DRV8262 H-bridge board design for a 48 V / 200 W brushed DC thruster",
              "Gripper driver: a redesigned serial gripper board that fits its housing and monitors its own power and environment",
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
              "The Orca needed a higher power auxiliary light",
              "The existing serial aux light lacked the capability",
            ],
          },
          {
            heading: "Design",
            items: [
              "LP8868Z-Q1 buck driving a 36 V COB at 2 A off the 48 V bus",
              "STM32G4 control with full-range 0–100% dimming over Modbus RTU (RS-485)",
              "Round PCB that mounts directly in the light housing",
              "$100 board BOM against a $1,500 electromechanical budget",
            ],
          },
          {
            heading: "Test PCB & bring-up",
            items: [
              "Built an evaluation board first to test driver thermals and dimming methods",
              "Used it to set the fault and shutdown thresholds before the final design",
              "Also allowed quick colour temperature comparisons",
              "Brought up power, MCU and I²C on the driver and the test PCB",
              "Thermally tested in air at continuous full load, peaking at 60°C against an 80°C limit",
            ],
          },
        ],
      },
      {
        name: "Motor Drivers",
        sections: [
          {
            heading: "Thruster driver",
            items: [
              "DRV8262 H-bridge driver designed for a 48 V / 200 W brushed DC thruster",
              "Current limiting and fault recovery",
            ],
          },
          {
            heading: "Gripper driver",
            text: "The old serial gripper board did not fit its housing because of connector placement, had no internal monitoring and used a legacy MCU.",
            items: [
              "DRV8262 H-bridge with current limiting and fault recovery",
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
    slug: "iff-capstone",
    title: "Covert IFF System for Infantry",
    context: "ECE 490 Capstone · DRDC Valcartier, Sept 2026 – Apr 2027",
    status: "wip",
    tags: ["rf", "antenna design", "pcb design"],
    summary:
      "A covert friend-or-foe system: a rifle-mounted interrogator challenges a soldier's transponder over ultra-wideband radio, and only a friend can answer. I designed the interrogator's directional antenna, a stacked patch pair in a metal cavity, and took it from HFSS simulation to fabricated boards.",
    photos: [
      { src: iffHfss, caption: "The antenna in HFSS, with its azimuth gain" },
      { src: iff3dGain, caption: "3D gain at 6.49 GHz: almost nothing goes out the back" },
      { src: iffSparams, caption: "Match and coupling across UWB Channel 5" },
      { src: iffPdoa, caption: "Phase difference vs angle: smooth and one-to-one over ±60°" },
      { src: iffCavityStudy, caption: "Cavity size sweep: 58 × 32 mm (green) won" },
      { src: iffAntennaBoards, caption: "Antenna board layout, driven (left) and parasitic (right)", alt: "Dimensioned top views of the 58 by 32 mm driven and parasitic antenna boards" },
      { src: iffPcb3d, caption: "Main board, 3D render" },
    ],
    cover: 0,
    thumb: iffPcb3dThumb,
    stats: [
      { value: "4% → 7.7%", label: "bandwidth, plain vs stacked" },
      { value: "5.7–6.4 dBi", label: "simulated gain on Ch5" },
      { value: "20.4 mm", label: "patch spacing, no aliasing" },
    ],
    tech: ["Ansys HFSS", "Altium", "Murata Type 2AB (UWB + nRF52840)", "PDoA", "Python"],
    tabs: [
      {
        name: "Overview",
        sections: [
          {
            heading: "Problem",
            text: "For my Electrical Engineering capstone project, my team is building a covert identify-friend-or-foe (IFF) system for infantry. Our client was DRDC Valcartier, Defence Research and Development Canada's centre near Québec City. Night vision made passive IR markers easy to spot, so they're no longer covert, and DRDC asked for an active system that identifies friends at 30 m or more without giving anyone's position away.",
          },
          {
            heading: "Why RF",
            text: "We built it as an RF take on a tag system, based on a laser-based one from a Cornell student project. None of us knew RF well going in so it threw us head first into RF matching, antenna design, PCB layout, and the board-level decisions that came with a client's hard requirements.",
            link: { href: "https://people.ece.cornell.edu/land/courses/ece4760/FinalProjects/f2012/wl378_as889/index.html", label: "The Cornell project that inspired it" },
          },
          {
            heading: "How it works",
            items: [
              "Pull the trigger and the rifle unit sends an encrypted challenge. The transponder only answers a valid one and never transmits on its own",
              "UWB radio times the round trip, so a recorded reply relayed from farther away gets rejected, with no extra hardware",
              "Two antennas compare the reply's phase, so anyone outside a ±30° cone is rejected too",
              "We started at 5.8 GHz, then found a Murata module with the UWB radio and processor in one package. That turned a risky RF front-end design into an antenna design problem, which became my part",
            ],
          },
        ],
      },
      {
        name: "Antenna design",
        sections: [
          {
            heading: "The goal",
            text: "Transmit power is capped by regulation, so more antenna gain doesn't buy more range. The antenna's real job is pointing: give a clean phase difference between two patches, and leak as little as possible to the sides and back.",
          },
          {
            heading: "What I built",
            items: [
              "Two probe-fed patches, 20.4 mm apart, in a 58 × 32 mm metal cavity mounted 5 mm off the rifle rail",
              "A plain patch on cheap FR-4 only reaches about 4% bandwidth, and UWB Channel 5 needs 7.7%. Stacking a second patch above each one got there without paying for Rogers",
              "The first spec spaced the patches 46 mm apart, which would make someone at 90° read as straight ahead. At 20.4 mm every angle reads uniquely",
            ],
          },
          {
            heading: "How I got there",
            items: [
              "Swept the cavity in HFSS: wall height, width, then height. 6 mm walls at 58 × 32 mm gave the best balance of side rejection, front-to-back and match",
              "Simulated it as it would actually be mounted. A plastic radome detuned the band and a shell ruined the side rejection, so neither made it in",
              "The full model was too big for the student HFSS licence, so I solved half of it against a symmetry plane and combined the results",
              "Lengthened the patch to 9.7 mm so it still passes across FR-4's permittivity range, and ordered 9.5 and 9.9 mm boards as backups",
            ],
          },
          {
            heading: "Simulated results (per patch)",
            table: {
              head: ["", "Target", "HFSS"],
              rows: [
                ["Match (S11)", "Below −10 dB", "−16.3 dB"],
                ["Gain", "5 dBi or more", "5.7-6.4 dBi"],
                ["Sides (±90°)", "15 dB down", "15-17 dB"],
                ["Front-to-back", "20 dB", "17-19 dB (miss)"],
                ["Phase vs angle", "One-to-one, ±60°", "Yes"],
              ],
            },
          },
        ],
      },
      {
        name: "Results & my role",
        sections: [
          {
            heading: "Where it stands",
            items: [
              "In simulation the antenna meets every target except front-to-back, which is 1-3 dB short. It's logged as a deviation, and the firmware also rejects replies that come back suspiciously weak",
              "Antenna boards are fabricated. Next is building the copper-lined cavity and tuning on a VNA in January",
              "Protocol simulator: 0 of 1000 replayed and 0 of 1000 forged messages accepted",
              "Main board order goes in January 2027",
            ],
          },
          {
            heading: "My role",
            items: [
              "Designed, simulated and laid out the interrogator antenna",
              "RF routing on the main board",
              "Designed the challenge–response protocol and built a Python simulator to attack it",
              "Project management and client meetings",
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
      "A fault-tolerant 4-layer power board for ARVP’s underwater robots Kenai and Koda, with 5-channel protection, hot-swap and CAN telemetry. It held ripple under 5% at full load on the bench, and the team placed 9th of 60 and best Canadian team at RoboSub 2025.",
    photos: [
      { src: bmsRender, caption: "3D render of the assembled PCB" },
      { src: bmsRouting, caption: "PCB routing, GND hidden" },
      { src: bmsRework, caption: "Rev 1 PCB rework test", alt: "Close-up of a bodge wire on the rev 1 board" },
      { src: bmsOnRobot, caption: "On-robot", alt: "Board installed in the AUV's electronics enclosure" },
      { src: kenaiKoda, caption: "Kenai & Koda", alt: "Renders of the AUVs Kenai and Koda" },
    ],
    cover: 3,
    thumb: bmsOnRobotThumb,
    stats: [
      { value: "9th / 60", label: "RoboSub 2025" },
      { value: "#1", label: "Canadian team" },
      { value: "<5%", label: "ripple at full load" },
    ],
    tech: ["Altium", "4-layer PCB", "LTC4368", "LTC4421", "INA3221", "TCAN1042", "Teensy 4.0", "CAN bus", "I²C"],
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
              "5-channel reverse-polarity, overvoltage, undervoltage and overcurrent protection (LTC4368/LTC4421)",
              "Voltage and current sensing (INA3221) with telemetry over I²C and CAN",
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
              "Bench-tested sustained load on the 12 V and 16.8 V battery rails, with under 5% ripple at full load",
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
      "An armchair on an electric powertrain: two custom 8S2P Li-ion packs driving dual 270kV BLDC motors. In progress: the electrical and embedded side, with differential steering from a tilted Wii Remote via a Raspberry Pi.",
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
