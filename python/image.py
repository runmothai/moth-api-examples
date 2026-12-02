# image.py: make one picture and save it beside this file.
#   pip install requests
#   MOTH_API_KEY=moth_... python image.py "Your prompt"
import os, sys, time

import requests

HOST = "https://api.runmoth.ai"
API = f"{HOST}/v1"
AUTH = {"Authorization": f"Bearer {os.environ['MOTH_API_KEY']}"}
MODEL = os.environ.get("MOTH_MODEL", "z-image-turbo")  # any image model ID from the catalog
EXT = {"image/png": "png", "image/jpeg": "jpg", "image/webp": "webp"}

prompt = " ".join(sys.argv[1:]) or "A moth resting on a warm lamp at night"
res = requests.post(f"{API}/jobs", headers=AUTH, json={"model": MODEL, "prompt": prompt, "n": 1, "aspect_ratio": "1:1"})
if not res.ok:
    sys.exit(f"{res.status_code}: {res.text}")
job = res.json()
print("Started", job["id"], "holding", job["held_usd"], "dollars")

while job["status"] in ("queued", "running"):
    time.sleep(3)
    job = requests.get(f"{API}/jobs/{job['id']}", headers=AUTH).json()
    print(f"{job['status']} {round(job['progress'] * 100)}%")

if job["status"] == "failed":
    sys.exit(f"The job failed and cost nothing: {job.get('error')}")

for out in job["outputs"]:
    data = requests.get(HOST + out["url"], headers=AUTH)
    data.raise_for_status()
    name = f"{job['id']}-{out['index']}.{EXT.get(out['content_type'], 'bin')}"
    with open(name, "wb") as f:
        f.write(data.content)
    print("Saved", name)
print("Charged", job["charged_usd"], "dollars")
