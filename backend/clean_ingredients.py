import json
import os

base_dir = r"c:\Users\Bunga Alyssa\OneDrive\文档\DS\STKI\uas\mockup\masakApa-main\final\backend\datasets\metadata"
master_path = os.path.join(base_dir, "master_ingredients_clean.json")
aliases_path = os.path.join(base_dir, "ingredient_aliases.json")

# 1. Define canonical ingredients
canonical_roots = {
    "ayam": "Ayam",
    "daging sapi": "Daging Sapi",
    "daging kambing": "Daging Kambing",
    "tulang sapi": "Tulang Sapi",
    "tulang ayam": "Tulang Ayam",
    "tulang kambing": "Tulang Kambing",
    "ikan": "Ikan",
    "udang": "Udang",
    "cumi": "Cumi",
    "telur": "Telur",
    "tahu": "Tahu",
    "tempe": "Tempe",
    "bakso": "Bakso",
    "sosis": "Sosis",
    "bawang putih": "Bawang Putih",
    "bawang merah": "Bawang Merah",
    "bawang bombay": "Bawang Bombay",
    "cabai": "Cabai",
    "garam": "Garam",
    "gula": "Gula",
    "merica": "Merica",
    "ketumbar": "Ketumbar",
    "kunyit": "Kunyit",
    "jahe": "Jahe",
    "lengkuas": "Lengkuas",
    "serai": "Serai",
    "daun jeruk": "Daun Jeruk",
    "daun salam": "Daun Salam",
    "kecap manis": "Kecap Manis",
    "kaldu bubuk": "Kaldu Bubuk",
    "tomat": "Tomat",
    "wortel": "Wortel",
    "bayam": "Bayam",
    "kangkung": "Kangkung",
    "kentang": "Kentang",
    "brokoli": "Brokoli",
    "kol": "Kol",
    "sawi": "Sawi",
    "jagung": "Jagung",
    "buncis": "Buncis",
    "daun bawang": "Daun Bawang",
    "seledri": "Seledri"
}

with open(master_path, 'r', encoding='utf-8') as f:
    master_data = json.load(f)

with open(aliases_path, 'r', encoding='utf-8') as f:
    aliases_data = json.load(f)

new_master_kategori = {}
removed_items = []

for cat, items in master_data.get('kategori', {}).items():
    new_master_kategori[cat] = []
    for item in items:
        key = item.get('key', '')
        if key in canonical_roots:
            new_master_kategori[cat].append(item)
        else:
            removed_items.append(key)

master_data['kategori'] = new_master_kategori

# 2. Map removed items to their roots
for removed in removed_items:
    if removed not in aliases_data:
        # Find roots
        mapped_roots = []
        for root in canonical_roots:
            # simple substring match for mapping
            if root in removed:
                mapped_roots.append(root)
            # handle cases like "tulang dan daging kambing" -> "tulang kambing", "daging kambing"
            if root == "tulang kambing" and "tulang" in removed and "kambing" in removed:
                if root not in mapped_roots:
                    mapped_roots.append(root)
            if root == "daging kambing" and "daging" in removed and "kambing" in removed:
                if root not in mapped_roots:
                    mapped_roots.append(root)
            
            # general fallbacks
            if "sapi" in removed and "sapi" in root and "daging" not in root and "tulang" not in root:
                if "daging sapi" not in mapped_roots: mapped_roots.append("daging sapi")
            if "kambing" in removed and "kambing" in root and "daging" not in root and "tulang" not in root:
                if "daging kambing" not in mapped_roots: mapped_roots.append("daging kambing")
            if "ayam" in removed and "ayam" in root and "tulang" not in root:
                if "ayam" not in mapped_roots: mapped_roots.append("ayam")

        if mapped_roots:
            aliases_data[removed] = list(set(mapped_roots))

with open(master_path, 'w', encoding='utf-8') as f:
    json.dump(master_data, f, indent=4)

with open(aliases_path, 'w', encoding='utf-8') as f:
    json.dump(aliases_data, f, indent=4)

print("Cleaned master_ingredients_clean.json and updated ingredient_aliases.json")
