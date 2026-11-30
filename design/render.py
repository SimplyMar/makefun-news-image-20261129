"""Render the print-style front page. Pillow is only used at design time."""

from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


SIZE = 1024
SCALE = 2
PAPER = "#f6f1e7"
INK = "#142e30"
MUTED = "#425452"
RULE = "#b9beb1"
RED = "#9b392b"
CREAM = "#fff7e8"
LEAD = "#163638"
LEAD_RULE = "#51706e"
LEAD_MUTED = "#c0d3cc"
ORANGE = "#ffac87"
PP = "#82c5ee"
VOX = "#c0dd80"
OTHER = "#71908d"
ROOT = Path(__file__).resolve().parent.parent
FONT_DIR = Path("/usr/share/fonts/truetype")
FONTS = {
    "serif": "noto/NotoSerifDisplay-Bold.ttf",
    "bold": "open-sans/OpenSans-Bold.ttf",
    "regular": "open-sans/OpenSans-Regular.ttf",
    "mono": "dejavu/DejaVuSansMono-Bold.ttf",
}


@lru_cache
def font(face: str, size: int):
    return ImageFont.truetype(str(FONT_DIR / FONTS[face]), size * SCALE)


class Page:
    def __init__(self):
        self.image = Image.new("RGB", (SIZE * SCALE, SIZE * SCALE), PAPER)
        self.draw = ImageDraw.Draw(self.image)

    def line(self, points, color, width=1):
        self.draw.line(tuple(value * SCALE for value in points), fill=color, width=width * SCALE)

    def box(self, bounds, color):
        self.draw.rectangle(tuple(value * SCALE for value in bounds), fill=color)

    def dot(self, x, y, radius, color):
        bounds = (x - radius, y - radius, x + radius, y + radius)
        self.draw.ellipse(tuple(value * SCALE for value in bounds), fill=color)

    def label(self, x, y, text, face, size, color=INK, right=False):
        anchor = "rt" if right else "lt"
        self.draw.text((x * SCALE, y * SCALE), text, font=font(face, size), fill=color, anchor=anchor)

    def lines(self, x, y, text_lines, face, size, step, color=INK):
        for index, text in enumerate(text_lines):
            self.label(x, y + index * step, text, face, size, color)

    def seat_grid(self):
        parties = [(132, PP), (52, VOX), (166, OTHER)]
        seats = [color for count, color in parties for _ in range(count)]
        for index, color in enumerate(seats):
            row = index % 14
            column = index // 14
            self.dot(562 + column * 14, 259 + row * 10, 3.3, color)

    def lead(self):
        self.box((45, 128, 979, 498), LEAD)
        self.box((45, 128, 55, 498), ORANGE)
        self.label(78, 154, "SPAIN  /  GENERAL ELECTION", "mono", 18, ORANGE)
        self.lines(74, 192, ("Spain swings", "to the right"), "serif", 66, 69, CREAM)
        self.lines(79, 352, ("Pedro Sánchez concedes as the", "conservative PP and far-right Vox", "win a combined majority."), "regular", 23, 30, CREAM)
        self.label(79, 468, "SEAT COUNT VIA ASSOCIATED PRESS", "mono", 13, LEAD_MUTED)
        self.line((524, 154, 524, 472), LEAD_RULE)

        self.label(555, 154, "THE 350-SEAT CONGRESS", "mono", 16, LEAD_MUTED)
        self.label(553, 181, "184", "bold", 58, CREAM)
        self.label(690, 194, "seats for PP + Vox", "bold", 22, CREAM)
        self.label(690, 223, "176 needed for a majority", "regular", 18, LEAD_MUTED)
        self.seat_grid()
        for x, text, color in ((560, "PP 132", PP), (678, "VOX 52", VOX), (806, "OTHERS 166", OTHER)):
            self.dot(x + 4, 425, 4, color)
            self.label(x + 15, 416, text, "mono", 16, CREAM)
        self.label(555, 463, "99.8% OF VOTE COUNTED", "mono", 14, LEAD_MUTED)

    def story(self, x, y, category, headline, detail):
        self.label(x, y, category, "mono", 16, RED)
        self.lines(x, y + 27, headline, "bold", 31, 35)
        self.lines(x, y + 106, detail, "regular", 20, 25, MUTED)

    def front_page(self):
        self.box((45, 29, 979, 36), INK)
        self.label(42, 49, "Sunday World", "serif", 66)
        self.label(979, 55, "29 NOVEMBER 2026", "bold", 29, right=True)
        self.label(979, 93, "WORLD NEWS  /  UTC EDITION", "mono", 15, RED, right=True)

        self.line((512, 526, 512, 860), RULE)
        self.line((45, 690, 979, 690), RULE)
        self.story(
            45, 524, "EUROPE  /  DIPLOMACY",
            ("Ukraine open to a", "front-line ceasefire"),
            ("Zelenskyy says a halt along current", "lines could open talks with Russia."),
        )
        self.story(
            537, 524, "GLOBAL ECONOMY  /  ENERGY",
            ("OPEC+ delays", "oil quota decision"),
            ("New output targets will be set at", "the June 2027 meeting or earlier."),
        )
        self.story(
            45, 710, "EAST ASIA  /  TAIWAN",
            ("Beijing renews", "unification call"),
            ("China responds after Taiwan’s ruling", "party gains in Saturday’s local vote."),
        )
        self.story(
            537, 710, "SOUTH ASIA  /  PAKISTAN",
            ("Karachi collapse", "death toll rises to 16"),
            ("Crews searching the rubble of an", "unfinished building enter day five."),
        )

        self.box((45, 878, 979, 948), "#e8e4d5")
        self.label(62, 893, "SPORT", "mono", 15, RED)
        self.label(62, 917, "QATAR", "mono", 15, RED)
        self.line((148, 890, 148, 936), RULE)
        self.label(172, 897, "Kimi Antonelli wins the Qatar Grand Prix", "bold", 29)
        self.label(45, 973, "SOURCES  AP / AL JAZEERA / REUTERS / OPEC / DAWN / FIA", "mono", 15, MUTED)

        return self.image.resize((SIZE, SIZE), Image.Resampling.LANCZOS)


if __name__ == "__main__":
    page = Page()
    page.lead()
    page.front_page().save(ROOT / "entry.png", compress_level=9)
