# video.py: start a short video clip, wait for it and save it beside this file.
#   pip install requests
#   MOTH_API_KEY=moth_... python video.py "Your prompt"
import os, sys, time

import requests

HOST = "https://api.runmoth.ai"
API = f"{HOST}/v1"
AUTH = {"Authorization": f"Bearer {os.environ['MOTH_API_KEY']}"}
MODEL = os.environ.get("MOTH_MODEL", "hailuo-02")  # any video model ID from the catalog
SECONDS = 6  # one of the model's `durations`. A clip is charged per second

prompt = " ".join(sys.argv[1:]) or "A white moth circling a lamp at night, slow camera"
res = requests.post(f"{API}/jobs", headers=AUTH, json={
    "model": MODEL, "prompt": prompt, "duration_seconds": SECONDS, "aspect_ratio": "16:9",
})
if not res.ok:
    sys.exit(f"{res.status_code}: {res.text}")
job = res.json()
print("Started", job["id"], "holding", job["held_usd"], "dollars")

# A clip takes a few minutes, so read the job every ten seconds.
while job["status"] in ("queued", "running"):
    time.sleep(10)
    job = requests.get(f"{API}/jobs/{job['id']}", headers=AUTH).json()
    print(f"{job['status']} {round(job['progress'] * 100)}%")

if job["status"] == "failed":
    sys.exit(f"The job failed and cost nothing: {job.get('error')}")

for out in job["outputs"]:
    data = requests.get(HOST + out["url"], headers=AUTH)
    data.raise_for_status()
    name = f"{job['id']}-{out['index']}.{'mp4' if out['content_type'] == 'video/mp4' else 'bin'}"
    with open(name, "wb") as f:
        f.write(data.content)
    print("Saved", name)
print("Charged", job["charged_usd"], "dollars")
