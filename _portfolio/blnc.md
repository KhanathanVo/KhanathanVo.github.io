---
title: "Self Balancing Rovers (BLNC)"
excerpt: "Drivetrain Lead for a wheeled double inverted pendulum robot designed to balance and transport 3 kg under dynamic conditions.<br/><span class='glow-stack' style='display:inline-block; position:relative; line-height:0;'><img class='glow no-click' src='/images/portfolioImages/blnc/cadIsometric/cadIsometricGlow.png' alt='' style='position:absolute; left:-1.895%; top:-2.16%; width:103.79%; height:104.32%; max-width:none; opacity:0; transition:opacity 0.5s; pointer-events:none;'><img class='glow-target' src='/images/portfolioImages/blnc/cadIsometric/cadIsometric.png' alt='Isometric CAD model of the BLNC self-balancing rover' width='500' style='position:relative;'></span>"
collection: portfolio
date: 2026-01-01 # sets the order on the Portfolio page (newest first)
timeline: "January 2026 – Present"
---

{% include model-viewer.html src="/images/portfolioImages/blnc/roverModel/roverModel.glb"
   poster="/images/portfolioImages/blnc/roverModel/roverModelPoster.png"
   alt="3D model of the BLNC self-balancing rover" orbit="-40deg 65deg 110%" %}
<p align="center"><em>3D model of the rover (drag to rotate)</em></p>

**Role:** Drivetrain Lead · Texas A&M University Robotics Team & Leadership Experience (TURTLE)  
**Tools:** CAD, 3D printing, CNC milling

## Overview

- BLNC is a wheeled **double inverted pendulum** robot designed to balance and transport **3 kg** under dynamic conditions
- Designed multiple high-torque (30 N·m) power transmission systems: a **10:1 cycloidal drive**, a **24.3:1 gear and sprocket system**, and a **20:1 gear train**, fabricated via 3D printing and CNC-milled aluminum
- Constructed a chain and sprocket transmission system to transfer **30 N·m across 55 cm**

<img src="/images/portfolioImages/blnc/finalAssembly.jpg" alt="The finished BLNC mechanical assembly: white 3D-printed body on aluminum legs with wheels" style="display:block; width:100%; max-width:480px; margin:0 auto;">
<p align="center"><em>Finished mechanical assembly</em></p>

## Power Transmission

<div style="display:flex; gap:15px; align-items:flex-start;">
  <div style="flex:1.0 1 0; min-width:0; text-align:center;">
    <img src="/images/portfolioImages/blnc/gearboxCycloidal.png" alt="CAD model of a cycloidal gearbox" style="display:block; width:100%; height:auto;">
    <em style="font-size:0.85em;">CAD model of a cycloidal gearbox</em>
  </div>
  <div style="flex:0.9935 1 0; min-width:0; text-align:center;">
    <img src="/images/portfolioImages/blnc/gearboxPlanetary.png" alt="CAD model of a planetary gearbox" style="display:block; width:100%; height:auto;">
    <em style="font-size:0.85em;">CAD model of a planetary gearbox</em>
  </div>
  <div style="flex:0.7864 1 0; min-width:0; text-align:center;">
    <img src="/images/portfolioImages/blnc/gearboxGearSprocket.png" alt="CAD model of a spur gear and sprocket gearbox" style="display:block; width:100%; height:auto;">
    <em style="font-size:0.85em;">CAD model of a spur gearbox</em>
  </div>
</div>

- Multiple drivetrain reduction solutions were explored over the course of this project
- Initial plans were to use either planetary gearboxes or cycloidal drives
- However, it was decided to use a **spur gear train** that utilizes multiple different 20 DP gears to end in a **20:1 gear ratio**
- This is to facilitate the advancement of the project timeline to finish either this semester or next semester

<img src="/images/portfolioImages/blnc/gearboxAssembled.jpg" alt="The assembled spur gear train inside the 3D-printed gearbox housing" style="display:block; width:100%; max-width:432px; margin:0 auto;">
<p align="center"><em>Assembled spur gear train</em></p>

- So, spur gears were chosen due to their ease of assembly and iteration

### Chassis Visual Design

<img src="/images/portfolioImages/blnc/shoulder.jpg" alt="The 3D-printed shoulder section of the BLNC chassis with its bearings and wiring" style="display:block; width:100%; max-width:432px; margin:0 auto;">
<p align="center"><em>The shoulder</em></p>

- The shoulder is part of the chassis and was the first part designed for this robot; most of the chassis takes its angular design and visual elements from it

### Middle Chassis

<div style="display:flex; gap:15px; align-items:flex-start;">
  <div style="flex:1.3333 1 0; min-width:0; text-align:center;">
    <img src="/images/portfolioImages/blnc/chassisSupportTube.jpg" alt="Aluminum square tube passing through the 3D-printed middle chassis" style="display:block; width:100%; height:auto;">
    <em style="font-size:0.85em;">Aluminum square tube running through the middle chassis</em>
  </div>
  <div style="flex:0.7500 1 0; min-width:0; text-align:center;">
    <img src="/images/portfolioImages/blnc/chassisSprocketMount.jpg" alt="Machined aluminum sprocket bolted to the middle chassis with the drive chain" style="display:block; width:100%; height:auto;">
    <em style="font-size:0.85em;">Machined sprocket secured to the middle chassis</em>
  </div>
</div>

- An **aluminum square tube** runs through the middle chassis to support it against bending
- The machined sprocket is secured to the middle chassis, and the tube passes through it as a skeleton that also lets wires cross through the chassis

<img src="/images/portfolioImages/blnc/gearSprocketCad.png" alt="CAD model of the hybrid gear and sprocket reduction system inside the robot body" style="display:block; width:100%; height:auto;">
<p align="center"><em>CAD model of the hybrid gear/sprocket reduction system</em></p>

<img src="/images/portfolioImages/blnc/gearSprocketAssembled.jpg" alt="The assembled hybrid gear and sprocket reduction system with its chain running down the robot body" style="display:block; width:100%; max-width:432px; margin:0 auto;">
<p align="center"><em>Assembled hybrid gear/sprocket reduction system</em></p>

- The middle chassis utilizes a **24.3:1 reduction ratio** that uses a combination of a 4.25:1 gear ratio and a 5.7:1 sprocket reduction ratio
- It needs lots of torque to be able to lift the long **40 cm arm** that will need to carry up to **3 kg** on its end

<div style="display:flex; gap:15px; align-items:flex-start; max-width:600px; margin:0 auto;">
  <div style="flex:1.1516 1 0; min-width:0; text-align:center;">
    <img src="/images/portfolioImages/blnc/gt2PulleyCad.png" alt="CAD model of a 3D-printed GT2 timing belt pulley" style="display:block; width:100%; height:auto;">
    <em style="font-size:0.85em;">CAD of a 3D-Printed GT2 Pulley</em>
  </div>
  <div style="flex:0.75 1 0; min-width:0; text-align:center;">
    <img src="/images/portfolioImages/blnc/chainTransmission.jpg" alt="Roller chains running down the aluminum legs of the robot to the wheels" style="display:block; width:100%; height:auto;">
    <em style="font-size:0.85em;">Final Chain Transmission</em>
  </div>
</div>

- Originally, a belt and pulley system was designed to transfer torque between the shoulder and the wheels on the ground
- The design was adapted to a **chain drive** due to the adaptable length of chains and their higher torque capability; there was no closely sized pulley we could find, so the chain was a very attractive option

## Non-Power Transmission

- While my main role on this team was managing mechanical power transmission systems and the drivetrain, I also helped with working on a couple of other components


### Safety Struts

<div style="display:flex; gap:15px; align-items:flex-start;">
  <div style="flex:0.7500 1 0; min-width:0; text-align:center;">
    <img src="/images/portfolioImages/blnc/strutDetached.jpg" alt="A black safety strut on a table with a tennis ball on its foot" style="display:block; width:100%; height:auto;">
    <em style="font-size:0.85em;">Safety strut, detached</em>
  </div>
  <div style="flex:0.7500 1 0; min-width:0; text-align:center;">
    <img src="/images/portfolioImages/blnc/strutAttached.jpg" alt="Safety struts mounted on the robot, with tennis balls on their feet" style="display:block; width:100%; height:auto;">
    <em style="font-size:0.85em;">Safety strut attached to BLNC</em>
  </div>
</div>

- If the robot's software fails critically, a self-balancing robot can plummet into the ground. **Fixed safety struts** keep BLNC from crashing and breaking on a small child
- I helped with defining failure scenarios and use cases the struts had to handle, then diagnosing whether the finished struts actually did what they were needed to do
- We explored spring-loaded, pneumatic, and solenoid-actuated struts. All of those depend on software-controlled e-stops (which can't be relied on during a software or power failure) and required additional budget and systems that we did not have the time or money to include, so we chose **passive, fixed legs**
- The struts were built and tested on the robot using **hand validation** (picking up the robot and throwing it by hand)
- In the future, after our balancing algorithm is completed, tested, and verified, the struts can be removed, and a test of the robot balancing on its own without training wheels will be recorded
