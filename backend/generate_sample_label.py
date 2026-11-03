"""
generate_sample_label.py — Generates a sample food label PNG matching Screenshot 2:
'Potato Chips (GoodBite Classic)' with front and back panel details.
"""
from PIL import Image, ImageDraw, ImageFont
import os

BASE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(BASE, "sample_images")
os.makedirs(OUT_DIR, exist_ok=True)
OUT_PATH = os.path.join(OUT_DIR, "potato_chips_goodbite.png")

# Two-panel image: Front (left) + Back (right)
W, H = 1000, 650
img = Image.new("RGB", (W, H), color=(245, 245, 245))
draw = ImageDraw.Draw(img)

try:
    font_xl = ImageFont.truetype("arialbd.ttf", 32)
    font_lg = ImageFont.truetype("arialbd.ttf", 22)
    font_md = ImageFont.truetype("arialbd.ttf", 16)
    font_sm = ImageFont.truetype("arial.ttf", 13)
    font_xs = ImageFont.truetype("arial.ttf", 11)
except Exception:
    font_xl = font_lg = font_md = font_sm = font_xs = ImageFont.load_default()

DARK_GREEN = (22, 101, 52)
EMERALD = (34, 197, 94)
WHITE = (255, 255, 255)
BLACK = (20, 20, 20)
GREY = (80, 80, 80)
LIGHT_GREY = (230, 230, 230)

# ==================== LEFT PANEL (FRONT OF PACK) ====================
draw.rectangle([(20, 20), (480, H - 20)], fill=(255, 255, 255), outline=(200, 200, 200), width=2)

# Veg Symbol on Front
draw.rectangle([(40, 40), (66, 66)], outline=DARK_GREEN, width=2)
draw.ellipse([(45, 45), (61, 61)], fill=DARK_GREEN)

# Brand Header
draw.text((250, 90), "GoodBite", font=font_xl, fill=BLACK, anchor="mm")
draw.text((250, 130), "Classic", font=font_lg, fill=DARK_GREEN, anchor="mm")

# Category banner
draw.rectangle([(100, 160), (400, 195)], fill=DARK_GREEN)
draw.text((250, 178), "POTATO CHIPS", font=font_md, fill=WHITE, anchor="mm")
draw.text((250, 215), "Crispy • Tasty • Always Fresh", font=font_sm, fill=GREY, anchor="mm")

# Chips graphics placeholder
draw.ellipse([(140, 260), (360, 440)], fill=(254, 243, 199), outline=(245, 158, 11), width=3)
draw.text((250, 350), "★ GOLDEN CRISP ★", font=font_md, fill=(180, 83, 9), anchor="mm")

# Front Bottom: Net Quantity
draw.rectangle([(40, 560), (160, 600)], fill=(240, 253, 244), outline=DARK_GREEN, width=1)
draw.text((100, 572), "Net Quantity:", font=font_xs, fill=DARK_GREEN, anchor="mm")
draw.text((100, 588), "50 g", font=font_md, fill=DARK_GREEN, anchor="mm")


# ==================== RIGHT PANEL (BACK OF PACK) ====================
draw.rectangle([(520, 20), (980, H - 20)], fill=(255, 255, 255), outline=(200, 200, 200), width=2)

# Column 1 of Back Panel: Ingredients & Declarations
x1 = 540
y = 40
draw.text((x1, y), "Ingredients:", font=font_md, fill=DARK_GREEN)
y += 22
draw.text((x1, y), "Potatoes, Vegetable Oil (Sunflower Oil),", font=font_xs, fill=BLACK)
y += 18
draw.text((x1, y), "Iodised Salt, Sugar, Natural Flavour", font=font_xs, fill=BLACK)
y += 18
draw.text((x1, y), "(Nature Identical Flavouring Substances),", font=font_xs, fill=BLACK)
y += 18
draw.text((x1, y), "Acidity Regulator (INS 330).", font=font_xs, fill=BLACK)
y += 24

# Nutritional Information Table
draw.rectangle([(x1, y), (960, y + 20)], fill=(240, 253, 244))
draw.text((x1 + 5, y + 4), "Nutritional Information (Approx Values Per 100 g)", font=font_xs, fill=DARK_GREEN)
y += 25
nutr_items = [
    ("Energy", "536 kcal"),
    ("Protein", "6.5 g"),
    ("Carbohydrate", "52.0 g"),
    ("  Total Sugars", "2.1 g"),
    ("Total Fat", "33.0 g"),
    ("  Trans Fat", "0.1 g"),
    ("Sodium", "410 mg"),
]
for item, val in nutr_items:
    draw.text((x1 + 10, y), item, font=font_xs, fill=BLACK)
    draw.text((750, y), val, font=font_xs, fill=BLACK)
    y += 17

y += 10
draw.line([(x1, y), (960, y)], fill=(220, 220, 220), width=1)
y += 12

# Net Quantity & MRP Box
draw.text((x1, y), "Net Quantity: 50 g", font=font_sm, fill=BLACK)
draw.text((750, y), "MRP: Rs. 40.00", font=font_sm, fill=BLACK)
y += 18
draw.text((750, y), "(Inclusive of all taxes)", font=font_xs, fill=GREY)
y += 22

# Dates & Batch
draw.text((x1, y), "Date of Mfg: 20/01/2026", font=font_xs, fill=BLACK)
draw.text((750, y), "Best Before: 20/07/2026", font=font_xs, fill=BLACK)
y += 18
draw.text((x1, y), "Batch No: GBC402", font=font_xs, fill=BLACK)
y += 24

# FSSAI Licence & Logo
draw.rectangle([(x1, y), (x1 + 50, y + 25)], outline=DARK_GREEN, width=1)
draw.text((x1 + 25, y + 12), "fssai", font=font_xs, fill=DARK_GREEN, anchor="mm")
draw.text((x1 + 60, y + 8), "Lic. No. 10018043002145", font=font_sm, fill=BLACK)
y += 32

# Country of Origin & Storage
draw.text((x1, y), "Country of Origin: India", font=font_xs, fill=BLACK)
y += 18
draw.text((x1, y), "Storage: Store in a cool, dry place away from sunlight.", font=font_xs, fill=GREY)
y += 16
draw.text((x1, y), "Once opened, consume immediately.", font=font_xs, fill=GREY)

img.save(OUT_PATH)
print(f"Generated sample food label at: {OUT_PATH}")
