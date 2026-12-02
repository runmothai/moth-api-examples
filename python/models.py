# models.py: list every model with Moth's price. The list is public, so it needs no key.
#   pip install requests
#   python models.py            every model
#   python models.py video      one kind: chat, image, video or music
import sys

import requests

kind = sys.argv[1] if len(sys.argv) > 1 else None
res = requests.get("https://api.runmoth.ai/v1/models")
res.raise_for_status()

for m in res.json()["data"]:
    if kind and m["modality"] != kind:
        continue
    p = m["pricing"]
    if m["modality"] == "chat":
        price = f"${float(p['input_usd_per_mtok']):.3f} in, ${float(p['output_usd_per_mtok']):.3f} out, per million tokens"
    else:
        price = f"${float(p['unit_usd']):.4f} per {p['unit']}"
    print(f"{m['id']:<34} {m['modality']:<6} {m['status']:<10} {price}")
