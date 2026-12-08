---
layout: archive
title: "CV"
permalink: /cv/
author_profile: true
redirect_from:
  - /resume
---

{% include base_path %}

Education
======
**Texas A&M University** — College Station, TX  
*Bachelor of Science in Mechanical Engineering* · Expected May 2028 · GPA: 3.24 / 4.00

* **Honors:** National Merit Finalist, President's Endowed Scholarship recipient
* **Relevant Coursework:** Thermodynamics, Materials and Manufacturing, Solid Mechanics, Fluid Mechanics
* **Activities:** TAMU SASE, TAMU Skaters, Cloud-9 Run Club, Intramural Volleyball, TAMU CSA

Relevant Experience
======

## Human-Empowering Robotics & Control (HERC) Lab
*College Station, TX*

**Undergraduate Researcher** – HERC Open-Source Leg · *May 2026 – December 2026*
* Develop a transfemoral prosthetic leg, focusing on sensor integration to aid in joint flexion data collection
* Began development of an impedance controller for robotic knee to control peak 22 N·m torque from an AK80-9 actuator via CAN utilizing current-based torque sensing
* Designed hardware test stands and experimental fixtures to sustain controller validation and bench testing
* Collected attitude and force data from a human leg over a 10-minute walking period using IMUs and FSRs, processing sensor data in MATLAB, streaming live via UDP to Plot Juggler for real-time monitoring

## Texas A&M University Robotics Team & Leadership Experience (TURTLE)
*College Station, TX*

**Design Lead** – Positive Operative Buoyancy Submersible (POBS) · *September 2026 – Present*
* Design a 3D-printed AUV chassis to mount 6 T200 thrusters (4 vertical, 2 horizontal) for 5-DOF control
* Engineer 7 L thin-wall polycarbonate pressure vessel rated for 10 m depth using critical buckling and end-cap load calculations to size wall thickness and internal stiffening rings for a factor of safety of 9.08
* Design aluminum end cap with double radial seals, WetLink penetrators, and heat pipes for thermal management
* Simplify a 351-component assembly into a scaled, defeatured model for planned AF1300 Subsonic Wind Tunnel testing and Gazebo simulation
* Conduct CFD simulations with ANSYS Fluent to estimate drag coefficient across operating Reynolds numbers and refine chassis geometry for lower hydrodynamic drag

**Development Director** – Hatchling Development Program, Mechanical Incubator · *May 2026 – Present*
* Lead the Hatchling Development Program and Mechanical Incubator, two 10-week engineering development programs, instructing 150 students in core robotics and mechanical engineering skills
* Produce 6 FEA simulations (static structural, transient structural, explicit dynamic, modal, harmonic response, fatigue analysis) in ANSYS Workbench and Mechanical to teach FEA fundamentals to students
* Mentor 20 Hatchling teams in developing ESP32-powered ROV designs and 6 Incubator teams in designing plastic antweight combat robots for an end-of-semester tournament

**Drivetrain Lead** – Self Balancing Rovers (BLNC) · *January 2026 – Present*
* Fabricate a wheeled double inverted pendulum robot to balance and transport 3 kg under dynamic conditions
* Design multiple high-torque (30 N·m) power transmission systems (10:1 cycloidal drive and 24.3:1 gear and sprocket system, 20:1 gear train), fabricated via 3D printing and CNC-milled aluminum
* Construct chain and sprocket transmission system to transfer 30 N·m across 55 cm

**Committee Member** – Lab Quality Committee · *January 2026 – Present*
* Diagnose and resolve 3D print failures (clogs, adhesion, extrusion) across 6 Bambu Lab 3D printers, maintaining continuous operation for 22 concurrent project teams, enabling reliable iteration of robotics prototypes
* Coordinate with campus research labs to salvage usable supplies and equipment ahead of scheduled demolitions
* Analyze foot traffic over a 6-month period, identify congestion and redesign layout to improve flow and efficiency

**Team Lead** – Hatchling Development Program · *August 2025 – December 2025*
* Led a team of 3 to design and build a robot, using 3D-printed and laser-cut structures to stack foam cubes
* Designed mecanum wheels, a four-bar parallel lifting mechanism, and a 25:1 gear reduction for height control
* Achieved 1st place out of 20 in the Hatchling competition, setting the current stack height record of 6 cubes (15")

## Aggie Robotics
*College Station, TX*

**Intake Team Member** – "Whoop5" Competition Team · *August 2024 – April 2025*
* Co-developed a dual-mode VEX U robot (Autonomous and Controlled) that competed at VURC States and VEX Worlds 2025
* Designed and assembled 6 ramp-intake iterations in Fusion 360, combining 3D-printed parts, milled aluminum, and VEX hardware, capable of collecting plastic rings and depositing at a height of up to 25"

Work Experience
======

## Texas A&M University, College of Engineering
*College Station, TX*

**Peer Teacher** – ENGR 102, ENGR 216 · *August 2025 – December 2026*
* Instruct 100+ students in Python, guiding program design, debugging, and implementation strategies
* Teach mechanics concepts (kinematics, statics, rotational dynamics) through interactive problem-solving, emphasizing free-body diagrams and force equilibrium
* Provide one-on-one academic support, diagnosing learning barriers and coaching students to conceptual mastery

## DoorDash
*Houston, TX*

**Delivery Driver** – Independent Delivery Contractor · *May 2025 – August 2025*
* Completed 297 deliveries with a 4.95/5 rating while maintaining consistent service standards and Platinum driver status
* Achieved 100% order completion rate and 98% on-time/early delivery rate, demonstrating reliability and time management

Skills
======
* **Mechanical Design:** Fusion 360, SolidWorks, ANSYS FEA, ANSYS CFD, Onshape, GD&T, DFMA
* **Software:** Java, Python, C++, Git/GitHub, R, Linux, MATLAB, Multisim, LabVIEW
* **Hardware:** 3D Printing, Laser Cutting, Soldering, Power Tools, Manual Mill/Lathe
* **Electronics:** ESP32, Raspberry Pi, CAN bus

{% comment %}
Hidden for now: Publications, Talks and Teaching. Delete this line and the endcomment line below to show them again.

Publications
======
  <ul>{% for post in site.publications reversed %}
    {% include archive-single-cv.html %}
  {% endfor %}</ul>
  
Talks
======
  <ul>{% for post in site.talks reversed %}
    {% include archive-single-talk-cv.html  %}
  {% endfor %}</ul>
  
Teaching
======
  <ul>{% for post in site.teaching reversed %}
    {% include archive-single-cv.html %}
  {% endfor %}</ul>
{% endcomment %}
