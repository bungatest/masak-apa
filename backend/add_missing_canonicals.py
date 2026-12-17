import json
import os

base_dir = r"c:\Users\Bunga Alyssa\OneDrive\文档\DS\STKI\uas\mockup\masakApa-main\final\backend\datasets\metadata"
master_path = os.path.join(base_dir, "master_ingredients_clean.json")
aliases_path = os.path.join(base_dir, "ingredient_aliases.json")

missing_canonicals = [
    {"display": "Beras", "key": "beras", "kategori": "karbohidrat", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Beras Ketan", "key": "beras ketan", "kategori": "karbohidrat", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Mie", "key": "mie", "kategori": "karbohidrat", "halal": True, "vegetarian": True, "gluten_free": False},
    {"display": "Bihun", "key": "bihun", "kategori": "karbohidrat", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Kwetiau", "key": "kwetiau", "kategori": "karbohidrat", "halal": True, "vegetarian": True, "gluten_free": False},
    {"display": "Makaroni", "key": "makaroni", "kategori": "karbohidrat", "halal": True, "vegetarian": True, "gluten_free": False},
    {"display": "Roti", "key": "roti", "kategori": "karbohidrat", "halal": True, "vegetarian": True, "gluten_free": False},
    {"display": "Tepung Terigu", "key": "tepung terigu", "kategori": "karbohidrat", "halal": True, "vegetarian": True, "gluten_free": False},
    {"display": "Tepung Beras", "key": "tepung beras", "kategori": "karbohidrat", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Tepung Tapioka", "key": "tepung tapioka", "kategori": "karbohidrat", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Sagu", "key": "sagu", "kategori": "karbohidrat", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Gula Merah", "key": "gula merah", "kategori": "pemanis", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Gula Pasir", "key": "gula pasir", "kategori": "pemanis", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Madu", "key": "madu", "kategori": "pemanis", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Susu", "key": "susu", "kategori": "susu_telur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Keju", "key": "keju", "kategori": "susu_telur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Mentega", "key": "mentega", "kategori": "minyak_lemak", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Margarin", "key": "margarin", "kategori": "minyak_lemak", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Minyak Goreng", "key": "minyak goreng", "kategori": "minyak_lemak", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Minyak Zaitun", "key": "minyak zaitun", "kategori": "minyak_lemak", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Santan", "key": "santan", "kategori": "minyak_lemak", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Jeruk Nipis", "key": "jeruk nipis", "kategori": "buah", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Lemon", "key": "lemon", "kategori": "buah", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Nanas", "key": "nanas", "kategori": "buah", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Kelapa", "key": "kelapa", "kategori": "buah", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Jamur", "key": "jamur", "kategori": "sayur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Terong", "key": "terong", "kategori": "sayur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Labu Siam", "key": "labu siam", "kategori": "sayur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Pare", "key": "pare", "kategori": "sayur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Kacang Panjang", "key": "kacang panjang", "kategori": "sayur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Kacang Merah", "key": "kacang merah", "kategori": "sayur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Kacang Hijau", "key": "kacang hijau", "kategori": "sayur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Kacang Tanah", "key": "kacang tanah", "kategori": "sayur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Kacang Kedelai", "key": "kacang kedelai", "kategori": "sayur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Toge", "key": "toge", "kategori": "sayur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Pete", "key": "pete", "kategori": "sayur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Jengkol", "key": "jengkol", "kategori": "sayur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Kluwek", "key": "kluwek", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Asam Jawa", "key": "asam jawa", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Terasi", "key": "terasi", "kategori": "bumbu", "halal": True, "vegetarian": False, "gluten_free": True},
    {"display": "Kemiri", "key": "kemiri", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Pala", "key": "pala", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Cengkeh", "key": "cengkeh", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Kayu Manis", "key": "kayu manis", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Kapulaga", "key": "kapulaga", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Penyedap Rasa", "key": "penyedap rasa", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Saus Tiram", "key": "saus tiram", "kategori": "bumbu", "halal": True, "vegetarian": False, "gluten_free": False},
    {"display": "Kecap Asin", "key": "kecap asin", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": False},
    {"display": "Saus Sambal", "key": "saus sambal", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Saus Tomat", "key": "saus tomat", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Mayones", "key": "mayones", "kategori": "bumbu", "halal": True, "vegetarian": False, "gluten_free": True},
    {"display": "Mustard", "key": "mustard", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Cuka", "key": "cuka", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Kopi", "key": "kopi", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Teh", "key": "teh", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Coklat", "key": "coklat", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Vanili", "key": "vanili", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Baking Powder", "key": "baking powder", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Soda Kue", "key": "soda kue", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Ragi", "key": "ragi", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Wijen", "key": "wijen", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Daun Ketumbar", "key": "daun ketumbar", "kategori": "bumbu", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Kemangi", "key": "kemangi", "kategori": "sayur", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Singkong", "key": "singkong", "kategori": "karbohidrat", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Ubi", "key": "ubi", "kategori": "karbohidrat", "halal": True, "vegetarian": True, "gluten_free": True},
    {"display": "Pasta", "key": "pasta", "kategori": "karbohidrat", "halal": True, "vegetarian": True, "gluten_free": False},
]

with open(master_path, 'r', encoding='utf-8') as f:
    master_data = json.load(f)

with open(aliases_path, 'r', encoding='utf-8') as f:
    aliases_data = json.load(f)

for item in missing_canonicals:
    cat = item['kategori']
    key = item['key']
    
    # Add if missing
    if cat not in master_data['kategori']:
        master_data['kategori'][cat] = []
        
    exists = any(x.get('key') == key for x in master_data['kategori'][cat])
    if not exists:
        master_data['kategori'][cat].append(item)

# Map things to these canonicals instead if they contain them
# But the aliases already map to nothing if they were dropped. We'll just append these basic canonicals.
for key in list(aliases_data.keys()):
    roots = aliases_data[key]
    new_roots = list(roots)
    
    for item in missing_canonicals:
        c_key = item['key']
        if c_key in key and c_key not in roots:
            new_roots.append(c_key)
            
    if new_roots != roots:
        aliases_data[key] = new_roots

with open(master_path, 'w', encoding='utf-8') as f:
    json.dump(master_data, f, indent=4)

with open(aliases_path, 'w', encoding='utf-8') as f:
    json.dump(aliases_data, f, indent=4)

print("Added missing canonicals back!")
