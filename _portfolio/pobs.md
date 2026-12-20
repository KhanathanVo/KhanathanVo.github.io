---
title: "Positive Operative Buoyancy Submersible (POBS)"
excerpt: "Design Lead for a 3D-printed autonomous underwater vehicle with 5-DOF thruster control, a 10 m-rated pressure vessel, and CFD-optimized chassis.<br/><span class='glow-stack' style='display:inline-block; position:relative; line-height:0;'><img class='glow no-click' src='/images/portfolioImages/pobs/cadRender/cadRenderGlow.png' alt='' style='position:absolute; left:-1.871%; top:-3.726%; width:103.743%; height:107.452%; max-width:none; opacity:0; transition:opacity 0.5s; pointer-events:none;'><img class='glow-target' src='/images/portfolioImages/pobs/cadRender/cadRender.png' alt='CAD render of the POBS submersible' width='500' style='position:relative;'></span>"
collection: portfolio
date: 2026-09-01 # sets the order on the Portfolio page (newest first)
timeline: "September 2026 – Present"
---

{% include model-viewer.html src="/images/portfolioImages/pobs/chassisModel/chassisModel.glb"
   poster="/images/portfolioImages/pobs/chassisModel/chassisModelPoster.png"
   alt="3D model of the POBS chassis" orbit="-40deg 65deg 125%" %}
<p align="center"><em>3D model of the chassis (drag to rotate)</em></p>

**Role:** Design Lead · Texas A&M University Robotics Team & Leadership Experience (TURTLE)  
**Tools:** SolidWorks CAD, ANSYS Fluent, 3D printing, Machining

## Overview

POBS is a cost-effective, resilient, and energy-efficient **autonomous underwater vehicle (AUV)** being developed by TURTLE to create detailed maps of the bottom of bodies of water. As Design Lead, I'm responsible for the vehicle's chassis, pressure vessel, and hydrodynamic design.

The vehicle is designed to be **positively buoyant**: when its position estimate drifts too far, it can rise to the surface, re-localize with GPS, and dive again.

Currently, the project is in its early design phases; electronics, design, and manufacturing are still going through review

## Concept Art

<div class="img-row" style="margin-bottom:0;">
  <div class="img-cell" style="flex:1.3003 1 0;">
    <img src="/images/portfolioImages/pobs/conceptDrawing.png" alt="Original POBS conceptual design drawing with dimensioned views of the hull" class="img-fill">
    <em class="cap">Original concept drawing by an earlier POBS team member</em>
  </div>
  <div class="img-cell" style="flex:1.9911 1 0;">
    <img src="/images/portfolioImages/pobs/cadRender/cadRender.png" alt="CAD Render of the current POBS CAD assembly" class="img-fill">
    <em class="cap">Current POBS assembly</em>
  </div>
</div>

- The original concept art was inspired by a **stingray**; I inherited this concept image when I joined POBS and was given the opportunity to take the mechanical team and use them to create whatever aesthetic vision I had in my head
- The pinched midsection adds some pressure drag to the vehicle due to the increased surface area. The widening angle is shallow, and the total surface area is not increased by a large amount, so I decided to keep it due to its aesthetic value.
- Later wind tunnel testing and CFD simulation will be used to determine if the increase in drag is worth the aesthetic value  

## Chassis and Thruster Layout

- 3D-printed AUV chassis that mounts **6 Blue Robotics T200 thrusters**: 4 vertical and 2 horizontal
- The thruster arrangement gives **5 independently actuated degrees of freedom**
- The hull shape was developed using **SolidWorks surface modeling tools** and is currently being refined using **ANSYS Fluent CFD** for better fluid-dynamic performance
- The chassis doubles as a **modular test bed**: its shape leaves room to mount sensors and hardware along both the outer surface and the interior

## 3D-Printed Shell: Section View

![Section view of one of the POBS chassis wings, showing the internal rib structure](/images/portfolioImages/pobs/wingSection.png)

Each wing of the chassis is a 3D-printed part with a **thin outer skin (5mm thick)** stiffened by an **internal grid of ribs**:

- Every part of the shell is **optimized for 3D-printing**. All overhangs and bridges are sized/angled to allow the parts to print without the need for supports. 
- The **cross-braced rib pattern** carries loads across the wing while leaving most of the volume hollow, keeping the part light and cutting print time and material
- The shell is purposely left open to allow water to freely flow through it, preventing the shell from being crushed under external pressure
- The row of **through holes** along the outer edge is used to mount modular attachments to the outside of the vehicle, such as the fins, a sonar mount, or ballast
- Two long holes run through the part, allowing every shell component to be mounted along **4 5/16" threaded rods** which act as the vehicle's external skeleton

## Pressure Vessel

- A **7 L thin-wall polycarbonate tube** was selected as the pressure vessel to house electronics and non-waterproof components
- Wall thickness and internal stiffening rings were sized using **critical buckling** and **end-cap load** calculations to be rated for at least a **10 m depth**
- A clear polycarbonate tube was chosen as the material for the pressure vessel due to its tighter internal tolerances (compared to an aluminum tube) and for its optical properties, allowing a **downward-facing camera** to be placed inside
  
## External Interface

<div class="img-row">
  <div class="img-cell" style="flex:1.2630 1 0;">
    <img src="/images/portfolioImages/pobs/rearEndCap.png" alt="CAD render of the POBS rear end cap" class="img-fill">
    <em class="cap">POBS Rear End Cap</em>
  </div>
  <div class="img-cell" style="flex:1.2628 1 0;">
    <img src="/images/portfolioImages/pobs/frontEndCap.png" alt="CAD render of the POBS front end cap with a window for the camera" class="img-fill">
    <em class="cap">POBS Front End Cap, with window for camera view</em>
  </div>
</div>

- The end cap will be machined from an **aluminum pipe** and filled with an aluminum round that is sealed using **flexible marine epoxy**
- It seals against the pressure vessel using a **double radial O-ring seal**
- Multiple **WetLink penetrators** pass through the end cap to connect the internal electronics to the external thrusters and electronics
- To help manage thermal runaway inside the vessel, the aluminum pipe is thermally bridged to the internal electronics (Raspberry Pi 5 & Battery Pack) with **heat pipes**. Since the end cap is in contact with the surrounding water, it acts as a heat sink and helps dissipate heat out of the vessel

## Modular Internals

![Animation of the modular internal tray sliding out of the POBS chassis](/images/portfolioImages/pobs/internalTray.gif)

- The electronics and internal hardware sit on a **modular tray that slides out** of the central bay as one unit.
- Instead of disassembling the hull to reach a component, the whole internal skeleton can be pulled out, worked on, and slid back in. This makes iteration much faster while electrical and software teams manage the layout.
- A line of 3D-printed polycarbonate rings (green) is placed along the interior walls of the tube as **internal stiffening rings**, splitting the tube into smaller 10 cm sections to increase its resistance to buckling. The current supported tube was calculated to have a **Factor of Safety of 9.08**

## CFD

[![ANSYS Fluent body pressure contour on the POBS chassis](/images/portfolioImages/pobs/cfdBodyPressure.png)](/images/portfolioImages/pobs/cfdBodyPressure.png)
<p align="center"><em>Surface pressure on POBS at 4 m/s in Ansys Fluent (click to enlarge)</em></p>

- Placeholder bullet
- Placeholder bullet

<div class="img-row" style="margin-bottom:0;">
  <div class="img-cell" style="flex:1.4204 1 0;">
    <a href="/images/portfolioImages/pobs/cfdWakeSideView.png"><img src="/images/portfolioImages/pobs/cfdWakeSideView.png" alt="Side view of the low-speed wake behind the POBS chassis, shown as a velocity isovolume" class="img-fill"></a>
    <em class="cap">Low-speed wake (below 3 m/s), side view (click to enlarge)</em>
  </div>
  <div class="img-cell" style="flex:1.4176 1 0;">
    <a href="/images/portfolioImages/pobs/cfdWakeTopView.png"><img src="/images/portfolioImages/pobs/cfdWakeTopView.png" alt="Top view of the low-speed wake behind the POBS chassis, shown as a velocity isovolume" class="img-fill"></a>
    <em class="cap">Low-speed wake (below 3 m/s), top view (click to enlarge)</em>
  </div>
</div>

- Placeholder bullet
- Placeholder bullet
- Placeholder bullet
- Placeholder bullet

## Future Plans

- **CFD simulations in ANSYS Fluent** to model flow around the chassis and reduce hydrodynamic drag
- Wind Tunnel Tests using **TecQuipment AF1300 Subsonic Wind Tunnel**, located in Zachry Common Labs, to validate Reynolds number and drag coefficient.
- Manufacturing of Chassis parts

## Project Poster

Team poster summarizing the mechanical, electrical, and software work on POBS.

[![POBS project poster](/images/portfolioImages/pobs/projectPoster.jpg)](/images/portfolioImages/pobs/projectPoster.jpg)
<p align="center"><em>Project poster (click to enlarge)</em></p>
