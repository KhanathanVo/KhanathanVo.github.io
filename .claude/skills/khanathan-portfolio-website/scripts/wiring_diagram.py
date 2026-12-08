#!/usr/bin/env python3
"""Building blocks for the site's hand-drawn wiring diagrams (SVG), in the Hatchling style.

Write a small generator script per diagram that imports this module, places the parts with
explicit coordinates, and calls save(). Keep the generator next to your scratch files (it is not
part of the site); commit only the .svg it writes.

    import sys; sys.path.insert(0, ".claude/skills/khanathan-portfolio-website/scripts")
    from wiring_diagram import Diagram, RED, BLK, BLU, V5

    d = Diagram(900, 420)
    d.box(40, 40, 200, 70, "Battery pack", ("7.2 V NiMH",), kind="power")
    d.box(400, 40, 220, 90, "L298N", ("Motor driver",), kind="driver")
    d.wire([(240, 60), (400, 60)], RED); d.label(250, 52, "7.2 V to VS", RED)
    d.wire([(240, 90), (400, 90)], BLK)
    d.dot(320, 90, BLK)                                   # junction where wires connect
    d.resistor(500, 200, 600, 200, "220 Ω", PUR)           # zigzag between two points
    d.legend(40, 300, [(RED, False, "Battery +"), (BLK, False, "Ground"), (V5, True, "5 V")])
    d.save("images/portfolioImages/<project>/wiringDiagram.svg")   # trims the canvas height

Render it to PNG and look at it before using it (see SKILL.md, "Wiring diagrams").
"""

# Wire colours, by what the wire carries. Keep the meaning the same in every diagram.
RED = "#d62828"   # battery / motor + (unregulated supply)
BLK = "#222"      # ground
BLU = "#1d6fb8"   # logic signals (IN1-IN4, data)
ORG = "#e07a00"   # PWM (servo signal, ENA/ENB speed)
GRN = "#2a9d4b"   # sensor signals (TRIG/ECHO)
PUR = "#7b3fb0"   # single GPIO outputs (LED) / USB (HERC used #6a4c93 for USB)
V5 = "#c2185b"    # regulated 5 V rail   - drawn dashed
V33 = "#0f8b8d"   # regulated 3.3 V rail - drawn dashed
CANH = "#e0a100"  # CAN high
CANL = "#2a9d8f"  # CAN low
RES = "#555"      # resistors

# Box fill colours, by kind of part.
FILLS = {
    "motor": "#fff6cc",       # motors / actuators (HERC actuator used the power colour)
    "power": "#ffe3e3",       # batteries, power supplies
    "driver": "#ffe9e0",      # motor drivers
    "controller": "#e6f0fb",  # microcontrollers / computers
    "computer": "#e3f4e3",    # e.g. Raspberry Pi
    "adapter": "#fff4d6",     # USB-to-CAN and other adapters
    "peripheral": "#eef7ee",  # sensors, servos, LEDs
    "other": "#f4f6f8",
}

STYLE = (".t{font-size:16px;font-weight:700;text-anchor:middle;fill:#222}"
         ".s{font-size:13px;text-anchor:middle;fill:#444}"
         ".w{font-size:13px;font-weight:600}"
         ".term{font-size:20px;font-weight:700}")


class Diagram:
    def __init__(self, width, height):
        self.W, self.H = width, height
        self.wires, self.boxes, self.dots = [], [], []
        self.bottom = 0

    def _y(self, *ys):
        self.bottom = max([self.bottom, *ys])

    def box(self, x, y, w, h, title, sub=(), kind="other"):
        """Rounded part box with a bold title and smaller sub-lines (model, rating, role)."""
        fill = FILLS.get(kind, kind)
        self.boxes.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{fill}" stroke="#3d4144" stroke-width="2"/>')
        ty = y + h / 2 - len(sub) * 9 + 5
        self.boxes.append(f'<text x="{x + w / 2}" y="{ty}" class="t">{title}</text>')
        for i, s in enumerate(sub):
            self.boxes.append(f'<text x="{x + w / 2}" y="{ty + 20 + i * 17}" class="s">{s}</text>')
        self._y(y + h)

    def wire(self, pts, color, dashed=False, width=3):
        """Wire through points; use only horizontal and vertical runs."""
        d = "M" + " L".join(f"{a},{b}" for a, b in pts)
        da = ' stroke-dasharray="9 5"' if dashed else ""
        self.wires.append(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linejoin="round"{da}/>')
        self._y(*[b for _, b in pts])

    def dot(self, x, y, color):
        """Junction dot: wires that meet here are connected. Crossings without a dot are not."""
        self.dots.append(f'<circle cx="{x}" cy="{y}" r="5" fill="{color}"/>')

    def label(self, x, y, text, color, anchor="start", cls="w"):
        """Wire label in the wire's colour, placed just above or beside the wire."""
        self.wires.append(f'<text x="{x}" y="{y}" class="{cls}" text-anchor="{anchor}" fill="{color}">{text}</text>')
        self._y(y + 4)

    def resistor(self, x1, y1, x2, y2, value, color=RES, width=3):
        """Zigzag resistor on a straight horizontal or vertical run, with its value as a label."""
        if y1 == y2:   # horizontal
            n, step = 6, (x2 - x1) / 6
            pts = [(x1, y1)] + [(x1 + step * (i + 0.5), y1 + (-8 if i % 2 == 0 else 8)) for i in range(n)] + [(x2, y2)]
            self.wire(pts, color, width=width)
            self.label((x1 + x2) / 2, y1 - 14, value, color, "middle")
        else:          # vertical
            n, step = 6, (y2 - y1) / 6
            pts = [(x1, y1)] + [(x1 + (-7 if i % 2 == 0 else 7), y1 + step * (i + 0.5)) for i in range(n)] + [(x2, y2)]
            self.wire(pts, color, width=width)
            self.label(x1, y2 + 20, value, color, "middle")

    def legend(self, x, y, items, spacing=22):
        """items: [(color, dashed, text), ...] - one sample line per wire type used."""
        for i, (c, dashed, t) in enumerate(items):
            yy = y + i * spacing
            self.wire([(x, yy), (x + 40, yy)], c, dashed)
            self.label(x + 50, yy + 5, t, "#333")

    def save(self, path, margin=20):
        """Write the SVG. Transparent background; height trimmed to the content + margin."""
        H = min(self.H, int(self.bottom + margin))
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.W} {H}" width="{self.W}" height="{H}" '
               f'font-family="Helvetica, Arial, sans-serif">\n<style>{STYLE}</style>\n'
               + "\n".join(self.wires + self.boxes + self.dots) + "\n</svg>\n")
        open(path, "w").write(svg)
        print(path, f"{self.W}x{H}")
