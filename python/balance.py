# balance.py: read the account's balance and its last 30 days of spending.
#   pip install requests
#   MOTH_API_KEY=moth_... python balance.py
import os, sys

import requests

res = requests.get("https://api.runmoth.ai/v1/usage", headers={"Authorization": f"Bearer {os.environ['MOTH_API_KEY']}"})
if not res.ok:
    sys.exit(f"{res.status_code}: {res.text}")
usage = res.json()

print(f"Balance   ${float(usage['balance_usd']):.2f}")
print(f"Spent     ${float(usage['spent_usd']):.2f} in the last 30 days, over {usage['requests']} calls")
for m in usage["by_model"][:5]:
    print(f"  {m['model']:<30} {m['requests']:>6} calls   ${float(m['spent_usd']):.4f}")
