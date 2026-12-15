---
title: "Foam Cube Cutting Jig"
excerpt: "A jig for cutting foam cubes.<br/><span class='glow-stack' style='display:inline-block; position:relative; line-height:0;'><img class='glow no-click' src='/images/sideProjectImages/foamCubeCuttingJig/jigCad/jigCadGlow.png' alt='' style='position:absolute; left:-2.29%; top:-4.706%; width:104.58%; height:109.412%; max-width:none; opacity:0; transition:opacity 0.5s; pointer-events:none;'><img class='glow-target' src='/images/sideProjectImages/foamCubeCuttingJig/jigCad/jigCad.png' alt='CAD render of the foam cube cutting jig' width='400' style='position:relative;'></span>"
collection: side_projects
date: 2026-11-01 # sets the order on the Side Projects page (newest first)
timeline: "November 2026"
---

{% include model-viewer.html src="/images/sideProjectImages/foamCubeCuttingJig/jigModel/jigModel.glb"
   poster="/images/sideProjectImages/foamCubeCuttingJig/jigModel/jigModelPoster.png"
   alt="3D model of the foam cube cutting jig" orbit="-40deg 65deg 125%" lighting="studio" %}
<p align="center"><em>3D model of the jig (drag to rotate)</em></p>

**Role:** Team Lead · TURTLE Robotics  
**Tools:** SolidWorks CAD, jig and fixture design, hot wire foam cutting, 3D printing

## Overview

- A foam Cube Cutting Jig I designed to assist with the manufacturing of **at least 60 identical foam cubes**
- It uses a 14 Gauge (0.014") Ernie Ball Plain Steel Guitar string as a **hot wire** to easily melt through **XPS Foam**
- It was created in response to a logistics error encountered the day before our Hatchling Development Program Tournament

## Problem Statement

<img src="/images/sideProjectImages/foamCubeCuttingJig/smallCubes.jpg" alt="A pack of small foam dice cubes next to a ruler" class="img-center" style="max-width:480px;">
<p align="center"><em>Delivered Cubes were slightly out of tolerance</em></p>

- Due to a rule change that we implemented in the Hatchling Development Program's Tournament, our current stock of foam cubes was not enough to reliably manage **3 concurrent matches**
- In order to prevent this, we ordered another set of cubes; however, due to delivery delays, the cubes did not arrive until **two days before the competition**. Additionally, the cubes that arrived were **slightly undersized** compared to the box label
- To allow the competition to continue smoothly, a solution had to be devised **within the next day**

## Prototyping

<div class="img-row" style="margin-bottom:1em;">
  <div style="flex:0.75 1 0; min-width:0;">
    <img src="/images/sideProjectImages/foamCubeCuttingJig/wallInsulation.jpg" alt="Pink foam wall insulation panels at a hardware store" class="img-fill">
  </div>
  <div style="flex:0.5625 1 0; min-width:0;">
    <img src="/images/sideProjectImages/foamCubeCuttingJig/cubeSpinning.gif" alt="A prototype foam cube being turned in hand to show each face" class="img-fill">
  </div>
</div>

- I spent some time deliberating between creating the cubes out of different foams. The main candidates were **EVA, EPS, and XPS foams**
- I landed on **XPS foam** due to its slightly higher density and durability compared to EPS. Large amounts of this foam were widely available at a low cost compared to EVA Foam
- The first prototype was **hand-cut using a hacksaw** to validate physical properties and determine if current teams were able to stack homemade XPS cubes as reliably as the original COTS EVA foam cubes

## Manufacturing

<img src="/images/sideProjectImages/foamCubeCuttingJig/outsideCubeSetup.jpg" alt="The hot wire cutting setup outside, with foam blocks and freshly cut cubes" class="img-center" style="max-width:480px;">
<p align="center"><em>Foam Cutting Jig, Placed outside for Fume Ventilation</em></p>

- All materials used had to be found readily **off the shelf**. Due to time constraints, online shipping was not available. This is also why the glue is still not dry in the photo
- The cubes were created by gluing **2 x 1.5" thick XPS wall insulation panels** together with wood glue, then trimming each side using the guitar string
- The guitar string is plain steel and was chosen as an alternative to Nichrome heating wire due to its availability at a local guitar center

[![Wiring diagram of the hot wire cutter: a DC power supply connected across a 14 inch guitar string](/images/sideProjectImages/foamCubeCuttingJig/hotWireWiringDiagram.svg)](/images/sideProjectImages/foamCubeCuttingJig/hotWireWiringDiagram.svg)
<p align="center"><em>Wiring diagram (click to enlarge)</em></p>

- At 14 inches in length, the wire has a resistance of **slightly less than 1 Ohm**. A DC power supply, current-limited to **4 Amps**, was used to drive the wire at **3.2 volts**.

## Results

![Rows of foam cubes in different colors and sizes laid out on the floor](/images/sideProjectImages/foamCubeCuttingJig/varietyCubes.jpg)
<p align="center"><em>Variety of different foam cubes used in competition</em></p>

- I was able to finish **66 cubes** using 2 pieces of XPS wall insulation.
- Each cube had strict manufacturing tolerances and had a side length of **2.45" ± 0.01"**
- We also ordered another set of cubes (pictured right) in case the cubes were not able to be fabricated in time. However, these were rounded and were difficult for some teams to stack

## Program Poster

Poster for TURTLE's Hatchling development program, whose Turtle Towers game uses the foam cubes cut with this jig.

[![TURTLE Hatchling development program poster](/images/portfolioImages/hatchlingRobot/programPoster.jpg)](/images/portfolioImages/hatchlingRobot/programPoster.jpg)
<p align="center"><em>Program poster (click to enlarge)</em></p>
