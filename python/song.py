# song.py: start a song, wait for it and save it beside this file.
#   pip install requests
#   MOTH_API_KEY=moth_... python song.py "What the song is about"
import os, sys, time

import requests

HOST = "https://api.runmoth.ai"
API = f"{HOST}/v1"
AUTH = {"Authorization": f"Bearer {os.environ['MOTH_API_KEY']}"}
MODEL = os.environ.get("MOTH_MODEL", "suno-v6-mini")  # any music model ID from the catalog
EXT = {"audio/mpeg": "mp3", "audio/wav": "wav", "audio/mp4": "m4a", "audio/ogg": "ogg"}

prompt = " ".join(sys.argv[1:]) or "A calm night, one lamp, a moth finding its way"
res = requests.post(f"{API}/jobs", headers=AUTH, json={
    "model": MODEL, "prompt": prompt, "style": "slow ambient piano", "instrumental": True,
})
if not res.ok:
    sys.exit(f"{res.status_code}: {res.text}")
job = res.json()
print("Started", job["id"], "holding", job["held_usd"], "dollars")

while job["status"] in ("queued", "running"):
    time.sleep(10)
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
