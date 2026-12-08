---
title: "HERC Lab Open-Source Leg"
excerpt: "Undergraduate Researcher developing a transfemoral prosthetic leg, focusing on sensor integration and an impedance controller for the robotic knee.<br/><img src='/images/portfolioImages/hercOpenSourceLeg/openSourceLeg.jpg' alt='The HERC open-source prosthetic leg mounted on a bench test stand' style='height:300px; width:auto; display:inline-block'>"
collection: portfolio
date: 2026-05-01 # sets the order on the Portfolio page (newest first)
timeline: "May 2026 – December 2026"
---

<img src="/images/portfolioImages/hercOpenSourceLeg/openSourceLeg.jpg" alt="The HERC open-source prosthetic leg mounted on a bench test stand" style="display:block; width:100%; max-width:480px; margin:0 auto;">

**Role:** Undergraduate Researcher · Human-Empowering Robotics & Control (HERC) Lab  
**Tools:** Onshape CAD, MATLAB, CAN bus, IMUs and force-sensitive resistors (FSRs), Plot Juggler, Geometric Design & Tolerance (GD&T)

## Overview

- The HERC Open-Source Leg is an **above-knee prosthetic leg** based on the Open Source Leg developed at the University of Michigan. My work focuses on **sensor integration** to aid in joint flexion data collection
- Began development of an **impedance controller** for the robotic knee to control up to **22 N·m of peak torque** from an AK80-9 actuator over CAN using current-based torque sensing
- Designed **hardware test stands** and **experimental fixtures** for controller validation and bench testing
- Collected attitude and force data from a human leg over a 10-minute walking period using IMUs and FSRs, processed it in MATLAB, and streamed it **live over UDP to Plot Juggler** for real-time monitoring

<video src="/images/portfolioImages/hercOpenSourceLeg/legTest.mp4" poster="/images/portfolioImages/hercOpenSourceLeg/legTestThumbnail.jpg" controls autoplay loop muted playsinline aria-label="The HOSL mounted on a bench test stand, swinging its knee and ankle under actuator control" style="display:block; width:100%; max-width:360px; margin:0 auto;"></video>
<p align="center"><em>Actuator test of the HOSL</em></p>

## Electronics Mounting/Covers

<div style="display:flex; gap:15px; margin-bottom:15px;">
  <div style="flex:1 1 0; min-width:0; text-align:center;">
    <img src="/images/portfolioImages/hercOpenSourceLeg/ankleElectronicsCover.png" alt="CAD model of the ankle electronics cover" style="display:block; width:100%; aspect-ratio:1/1; object-fit:contain;">
    <em style="font-size:0.85em;">1. Ankle Electronics Cover</em>
  </div>
  <div style="flex:1 1 0; min-width:0; text-align:center;">
    <img src="/images/portfolioImages/hercOpenSourceLeg/kneeCover.png" alt="CAD model of the knee cover" style="display:block; width:100%; aspect-ratio:1/1; object-fit:contain;">
    <em style="font-size:0.85em;">2. Knee Cover</em>
  </div>
  <div style="flex:1 1 0; min-width:0; text-align:center;">
    <img src="/images/portfolioImages/hercOpenSourceLeg/ankleEncoderMount.png" alt="CAD model of the ankle encoder mount" style="display:block; width:100%; aspect-ratio:1/1; object-fit:contain;">
    <em style="font-size:0.85em;">3. Ankle Encoder Mount</em>
  </div>
</div>

<div style="display:flex; gap:15px; margin-bottom:15px;">
  <div style="flex:1 1 0; min-width:0; text-align:center;">
    <img src="/images/portfolioImages/hercOpenSourceLeg/kneeEncoderMount.png" alt="CAD model of the knee encoder mount" style="display:block; width:100%; aspect-ratio:1/1; object-fit:contain;">
    <em style="font-size:0.85em;">4. Knee Encoder Mount</em>
  </div>
  <div style="flex:1 1 0; min-width:0; text-align:center;">
    <img src="/images/portfolioImages/hercOpenSourceLeg/magnetHolder.png" alt="CAD model of the magnet holder" style="display:block; width:100%; aspect-ratio:1/1; object-fit:contain;">
    <em style="font-size:0.85em;">5. Magnet Holder</em>
  </div>
  <div style="flex:1 1 0; min-width:0;"></div>
</div>

- Many of the parts that were developed for the HOSL were designed with CNC machining in mind and had tapped holes. Due to limited budget and available parts, one of my jobs was to identify and adapt non-load-bearing parts from an aluminum construction into **3D-printed parts**
- Due to the change in manufacturing methods and hardware, I also usually had to change **hole patterns, part thickness, and design tolerances**
- Increasing space requirements in the ankle and knee dictated an increase in the amount of available space in the leg's shell. The covers over the shell were lifted away from the cavity; this was difficult as I also needed to try to maintain the outer aesthetic silhouette of the leg

## Impedance Controller

<video src="/images/portfolioImages/hercOpenSourceLeg/impedanceController.mp4" poster="/images/portfolioImages/hercOpenSourceLeg/impedanceControllerThumbnail.jpg" controls autoplay loop muted playsinline aria-label="The AK80-9 actuator with a 3D-printed arm being pushed by hand and springing back to its setpoint" style="display:block; width:100%; max-width:360px; margin:0 auto;"></video>
<p align="center"><em>Impedance controller test on the AK80-9 actuator</em></p>

- This semester I started work on developing an **impedance controller** for the **AK80-9 Actuators** used on the HOSL
- The impedance controller makes the actuator behave like a **virtual spring and damper**.
- I worked in a team of 2 to design a **test fixture** for the controller
- The **Raspberry PI 5** is connected to and controls the actuator using a **USB-to-CAN adapter**

[![Wiring diagram: a laptop powers a Raspberry Pi 5 over USB-C, the Pi connects over USB to a USB-to-CAN adapter, which drives the AK80-9 actuator over CAN H and CAN L with a 120 ohm termination resistor at each end of the bus; a Kobalt 24 V battery powers the actuator](/images/portfolioImages/hercOpenSourceLeg/wiringDiagram.svg)](/images/portfolioImages/hercOpenSourceLeg/wiringDiagram.svg)
<p align="center"><em>Wiring diagram (click to enlarge)</em></p>

- The actuator is powered by a **24 V Kobalt battery**, while the Raspberry Pi is powered over USB-C from a laptop
- The CAN bus has a **120 Ω termination resistor** at each end, across CAN H and CAN L, to prevent signal reflections

### Mass-Spring-Damper Model

<img src="/images/portfolioImages/hercOpenSourceLeg/massSpringDamper.png" alt="Mass-spring-damper diagram: a mass m on a spring k and damper c, with displacement x" style="display:block; width:100%; max-width:360px; margin:0 auto;">
<p align="center"><em>Mass-spring-damper system</em></p>

- The equation of motion for a mass-spring-damper system, where $$m$$ is the mass, $$c$$ is the damping coefficient, $$k$$ is the spring stiffness, and $$F$$ is the applied force:

$$m\ddot{x} + c\dot{x} + kx = F$$

- The impedance controller applies this model to the rotating joint, commanding a torque $$\tau$$ based on the joint angle $$\theta$$, its equilibrium angle $$\theta_{eq}$$, and the joint velocity $$\dot{\theta}$$:

$$\tau = k\left(\theta_{eq} - \theta\right) - c\,\dot{\theta}$$

- The stiffness and damping set how the joint responds, through its natural frequency and damping ratio, where $$J$$ is the joint's moment of inertia:

$$\omega_n = \sqrt{\frac{k}{J}} \qquad \zeta = \frac{c}{2\sqrt{kJ}}$$

- The controller still requires some tuning. Unfortunately, I was not personally able to finish it or get it to work correctly before this semester's finals season
- I'm planning to take on more responsibilities within TURTLE, so I am not planning to continue at the HERC Lab in Spring 2027; this controller has been handed off to a peer 
- Due to timeline shifts, the project has now moved on past the Open Source Leg and is now simply Called the HERC Leg
