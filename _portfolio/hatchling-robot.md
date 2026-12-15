---
title: "Hatchling Development Program: Cube-Stacking Robot"
excerpt: "Team Lead for a cube-stacking robot with mecanum drive and a four-bar lift. Won 1st place out of 20 teams and set the program's stack height record of 6 cubes (15\").<br/><span class='glow-stack' data-run-to='0.333' style='display:inline-block; position:relative; line-height:0;'><img class='glow no-click' src='/images/portfolioImages/hatchlingRobot/cadRender/cadRenderGlow.png' alt='' style='position:absolute; left:-1.812%; top:-2.494%; width:103.624%; height:104.989%; max-width:none; opacity:0; transition:opacity 0.5s; pointer-events:none;'><img class='glow-target' src='/images/portfolioImages/hatchlingRobot/cadRender/cadRender.png' alt='CAD render of the Hatchling cube-stacking robot' width='500' style='position:relative;'></span>"
collection: portfolio
date: 2025-08-01 # sets the order on the Portfolio page (newest first)
timeline: "August 2025 – December 2025"
---

{% include model-viewer.html src="/images/portfolioImages/hatchlingRobot/robotModel/robotModel.glb"
   poster="/images/portfolioImages/hatchlingRobot/robotModel/robotModelPoster.png"
   alt="3D model of the Hatchling cube-stacking robot" orbit="-40deg 65deg 125%" lighting="studio" %}
<p align="center"><em>3D model of the robot (drag to rotate)</em></p>

**Role:** Team Lead · TURTLE Hatchling Development Program  
**Tools:** SolidWorks CAD, 3D printing, laser cutting, ESP32

## Overview

The Hatchling Development Program is TURTLE's 10-week program that teaches new members core robotics and mechanical engineering skills. I led a **team of 3** to design and build a robot that picks up foam cubes and stacks them as high as possible. This was my first SolidWorks design project and my opening entry into TURTLE Robotics.

<img src="/images/portfolioImages/hatchlingRobot/stacking.gif" alt="The robot picking up foam cubes and stacking them into a tower during testing" class="img-center" style="max-width:560px;">
<p align="center"><em>The robot stacking cubes in test conditions, up to a max height of 8 cubes</em></p>

## Design

- The goal of this year's Hatchling game was to design a robot that can collect foam cubes and deposit them into a team zone, while also stacking them to gain bonus points 
- **Mecanum wheels** were created for omnidirectional driving, so the robot can line up with the stack without turning
- A **four-bar parallel lifting mechanism** keeps the end of the arm level as it raises the cube
- A **25:1 gear reduction** is used to allow cheap TT motors to drive the arm while also enabling precise control of the manipulator's height

## Four-Bar Lift and Gear Reduction

![CAD render of the four-bar lift with its TT motor and 25:1 gear reduction](/images/portfolioImages/hatchlingRobot/fourBarLiftCad.png)

- The arm is a **four-bar parallel linkage** that uses 2 parallel links to connect the tower to the end of the arm, so the end effector stays level through the whole range of motion and the cube doesn't tip as it's lifted
- A small TT motor drives the arm through a **25:1 gear reduction**
- The reduction gives the cheap TT motor enough torque to lift the arm and a cube, and lets the driver (me) set the manipulator's height precisely when lining up with the top of the stack
- The links are laser-cut out of plywood with **triangular pockets** to reduce the arm's weight, which reduces the load on the motor

## Holonomic Drivetrain

<div style="display:flex; flex-wrap:wrap; justify-content:center; align-items:flex-start; gap:1.5em; margin-bottom:1.5em;">
  <div style="flex:0 1 auto; text-align:center;">
    <img src="/images/portfolioImages/hatchlingRobot/mecanumWheelCad.png" alt="CAD render of the mecanum wheel" style="display:block; height:260px; width:auto; max-width:100%; object-fit:contain; margin:0 auto;">
    <em class="cap">Mecanum wheel CAD Screenshot</em>
  </div>
  <div style="flex:0 1 auto; text-align:center;">
    <img src="/images/portfolioImages/hatchlingRobot/mecanumWheelPrototype.jpg" alt="3D-printed mecanum wheel prototype" style="display:block; height:260px; width:auto; max-width:100%; object-fit:contain; margin:0 auto;">
    <em class="cap">3D-printed prototype</em>
  </div>
</div>

- The robot drives on four **custom mecanum wheels**. Each wheel pushes diagonally at a 45° angle, so by spinning the wheels in different combinations, the robot can drive forward, turn, or **strafe sideways** without changing its heading. This made it much easier to line up with the stack.
- Each Mecanum wheel is printed in 3 parts: 2 nearly identical halves and a shaft adapter.
- 8 3D-printed rollers are affixed around the circumference of the wheels to vector thrust. They have a PLA-printed core and a TPU outer shell. They were originally printed in two separate pieces, then assembled by hand. However, due to equipment improvements, the rollers are now printed together as a **composite TPU/PLA structure** using an IDEX 3D printer

<video controls autoplay muted loop playsinline class="img-center" style="max-width:360px;">
  <source src="/images/portfolioImages/hatchlingRobot/strafing.mp4" type="video/mp4">
  Your browser does not support embedded video. <a href="/images/portfolioImages/hatchlingRobot/strafing.mp4">Download the video</a>.
</video>
<p align="center"><em>The robot strafing sideways on its mecanum drivetrain</em></p>

## Electronics and Software

<div style="display:flex; flex-wrap:wrap; justify-content:center; align-items:flex-start; gap:1.5em; margin-bottom:1.5em;">
  <div style="flex:0 1 auto; text-align:center;">
    <img src="/images/portfolioImages/hatchlingRobot/electronics.jpg" alt="Back of the robot showing the ESP32 on a breadboard, L298N motor drivers and TT motors" style="display:block; height:420px; width:auto; max-width:100%; object-fit:contain; margin:0 auto;">
    <em class="cap">Electronics mounted on the robot</em>
  </div>
</div>

- The robot is controlled by an **ESP32-WROOM-32** microcontroller mounted on a breadboard
- **3 L298N dual H-bridge motor drivers** run **5 TT motors**
- The drivetrain drivers have **PWM speed control** enabled. The speed of each drivetrain motor was manually calibrated in code to keep the speed between motors consistent
- The arm driver has its **ENA pin bridged**, which turns off PWM control; this is disabled in order to increase the max current that the motor receives
- An **MG90 micro servo** acts as the end effector
- An **ultrasonic sensor** acts as a rearview camera on the robot that detects when cubes are nearby (this was made in order to receive bonus points during the tournament), and an **LED** is controlled by its readings

[![Wiring diagram of the Hatchling robot](/images/portfolioImages/hatchlingRobot/wiringDiagram.svg)](/images/portfolioImages/hatchlingRobot/wiringDiagram.svg)
<p align="center"><em>Wiring diagram (click to enlarge)</em></p>

### Software

- The robot was driven with a **custom controller** designed by the TURTLE development team at the time
- The ESP32 uses the **NetController** library to receive inputs from the controller and drive the robot
- Drivetrain speed is set with **PWM duty cycle** on each motor's enable pin, using the calibrated value for each wheel so the robot drives straight

## Results

- **1st place out of 20 teams** in the Hatchling competition
- Set the current program **stack height record of 6 cubes (15")**
- While the max height that the robot can stack is 8 cubes, tournament time constraints and pressure from opponents reduced the maximum number of cubes we were able to stack

<div style="display:flex; flex-wrap:wrap; justify-content:center; align-items:flex-start; gap:1.5em;">
  <div style="flex:1 1 280px; text-align:center;">
    <img src="/images/portfolioImages/hatchlingRobot/tournamentWin.jpg" alt="Our team with the robot and the winner's trophy after the Hatchling competition" class="img-center" style="height:auto;">
    <em class="cap">Our team after winning 1st place in the Hatchling competition</em>
  </div>
  <div style="flex:1 1 280px; text-align:center;">
    <img src="/images/portfolioImages/hatchlingRobot/stackRecord.jpg" alt="Our team kneeling behind the record 6-cube stack, with the robot on the field" class="img-center" style="height:auto;">
    <em class="cap">Setting the program stack height record of 6 cubes (15")</em>
  </div>
</div>

## Program Poster

Poster for TURTLE's Hatchling development program, the beginner robotics program this robot was built in.

[![TURTLE Hatchling development program poster](/images/portfolioImages/hatchlingRobot/programPoster.jpg)](/images/portfolioImages/hatchlingRobot/programPoster.jpg)
<p align="center"><em>Program poster (click to enlarge)</em></p>
