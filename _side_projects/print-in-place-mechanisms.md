---
title: "Print In Place Mechanisms"
excerpt: "3D Print In-Place Items.<br/><span class='glow-stack' style='display:inline-block; position:relative; line-height:0; margin-right:10px;'><img class='glow no-click' src='/images/sideProjectImages/printInPlaceMechanisms/pumpkinCad/pumpkinCadGlow.png' alt='' style='position:absolute; left:-4.097%; top:-6.026%; width:108.195%; height:112.052%; max-width:none; opacity:0; transition:opacity 0.5s; pointer-events:none;'><img class='glow-target' src='/images/sideProjectImages/printInPlaceMechanisms/pumpkinCad/pumpkinCad.png' alt='CAD render of a print-in-place mechanism with a pumpkin-shaped top' style='height:150px; width:auto; position:relative; display:block;'></span> <span class='glow-stack' style='display:inline-block; position:relative; line-height:0; margin-right:10px;'><img class='glow no-click' src='/images/sideProjectImages/printInPlaceMechanisms/mechanismCad/mechanismCadGlow.png' alt='' style='position:absolute; left:-2.728%; top:-6.235%; width:105.456%; height:112.47%; max-width:none; opacity:0; transition:opacity 0.5s; pointer-events:none;'><img class='glow-target' src='/images/sideProjectImages/printInPlaceMechanisms/mechanismCad/mechanismCad.png' alt='CAD render of a blue print-in-place mechanism' style='height:150px; width:auto; position:relative; display:block;'></span>"
collection: side_projects
date: 2026-10-01 # sets the order on the Side Projects page (newest first)
timeline: "October 2026"
---

<div style="display:flex; gap:15px; align-items:center; margin-bottom:1em;">
  <div style="flex:1.4707 1 0; min-width:0;">
    <img src="/images/sideProjectImages/printInPlaceMechanisms/pumpkinCad/pumpkinCad.png" alt="CAD render of a print-in-place mechanism with a pumpkin-shaped top" style="display:block; width:100%; height:auto;">
  </div>
  <div style="flex:2.2854 1 0; min-width:0;">
    <img src="/images/sideProjectImages/printInPlaceMechanisms/mechanismCad/mechanismCad.png" alt="CAD render of a blue print-in-place mechanism" style="display:block; width:100%; height:auto;">
  </div>
</div>

**Role:** Team Lead  
**Tools:** SolidWorks CAD, 3D printing, print-in-place design, Geometric Design & Tolerance (GD&T), Design For Manufacturing & Assembly (DFMA)

## Overview

- There was a time when I was interested in creating print-in-place designs
- These require somewhat **tight tolerances** to prevent play, while also needing **loose enough tolerances** to prevent parts from fusing
- Both designs require **no support material** and are assembled as printed.

## ASME x TURTLE Pumpkin CAD Competition

 - To compete in the **TURTLE Robotics x ASME Pumpkin CAD Competition**, I needed to design something cool using a provided pumpkin-shaped 3D model.

![The first prototype of the print-in-place pumpkin tank next to the final version](/images/sideProjectImages/printInPlaceMechanisms/pumpkinTankPrototypeVsFinal.jpg)
<p align="center"><em>First prototype of the PIP pumpkin tank next to the final version</em></p>

- The first prototype missed the living hinge and snap-fit joint that was used to hold the final version in place, thus this one was **plastic welded** together in order to keep its shape.
- Additionally, the roller bearing was **under-toleranced**, allowing the head to break free from its constraints, causing all the rollers to fall out onto the floor

<div style="display:flex; gap:15px; align-items:flex-start; margin-bottom:1.5em;">
  <div style="flex:0.51 1 0; min-width:0; text-align:center;">
    <img src="/images/sideProjectImages/printInPlaceMechanisms/snapFitJoint.png" alt="Section view of a print-in-place joint with a snap fit" style="display:block; width:100%; height:auto;">
    <em style="font-size:0.85em;">Snap-fit joint</em>
  </div>
  <div style="flex:1.687 1 0; min-width:0; text-align:center;">
    <img src="/images/sideProjectImages/printInPlaceMechanisms/rollerBearing.png" alt="Section view of a print-in-place roller bearing" style="display:block; width:100%; height:auto;">
    <em style="font-size:0.85em;">Roller bearing</em>
  </div>
</div>

<div style="display:flex; gap:15px; align-items:flex-start; margin-bottom:1.5em;">
  <div style="flex:1.82 1 0; min-width:0; text-align:center;">
    <img src="/images/sideProjectImages/printInPlaceMechanisms/livingHinge.png" alt="CAD view of a living hinge with an end piece that slots into a hole" style="display:block; width:100%; height:auto;">
    <em style="font-size:0.85em;">Living hinge</em>
  </div>
  <div style="flex:1.16 1 0; min-width:0; text-align:center;">
    <img src="/images/sideProjectImages/printInPlaceMechanisms/coneJoint.png" alt="Section view of a print-in-place joint made from a positive and negative cone" style="display:block; width:100%; height:auto;">
    <em style="font-size:0.85em;">Cone hinge</em>
  </div>
</div>

- **Snap-fit joint:** a print-in-place joint that snaps together once folded into place
- **Roller bearing:** a print-in-place roller bearing that can roll immediately after printing
- **Living hinge:** a living hinge that bends, the end piece slots into a hole to lock the assembly together
- **Cone hinge:** another print-in-place hinge, made from a positive cone and a negative cone

![The final print-in-place pumpkin tank next to the pumpkin CAD competition trophy](/images/sideProjectImages/printInPlaceMechanisms/pumpkinTankTrophy.jpg)
<p align="center"><em>Final PIP pumpkin tank placed next to the CAD Competition Trophy</em></p>

- I **won the competition vote** and got this cool trophy

## Print In Place Combat Robot

<img src="/images/sideProjectImages/printInPlaceMechanisms/combatRobot.jpg" alt="A gray 3D-printed print-in-place combat robot model with a vertical spinner" style="display:block; width:100%; max-width:480px; margin:0 auto;">
<p align="center"><em>A print in place combat robot model developed using the same techniques as the pumpkin</em></p>

- This was created as a **prototype trophy** for our Mechanical Incubator Tournament Winners. They competed against each other using Plastic Antweight class combat robots
- It uses **living hinges** to fold the frame down after printing, a **snap-fitted joint** to lock the frame together, and a **cone hinge** to allow the vertical spinner to spin freely
