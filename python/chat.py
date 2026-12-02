# chat.py: ask a chat model one question and print the answer as it is written, then what the call cost.
#   pip install openai
#   MOTH_API_KEY=moth_... python chat.py "Your question"
import os, sys

from openai import OpenAI

MODEL = os.environ.get("MOTH_MODEL", "gemini-3.8-flash")  # any chat model ID from the catalog

client = OpenAI(base_url="https://api.runmoth.ai/v1", api_key=os.environ["MOTH_API_KEY"])
prompt = " ".join(sys.argv[1:]) or "In two sentences, why do moths fly toward light?"

stream = client.chat.completions.create(
    model=MODEL,
    messages=[{"role": "user", "content": prompt}],
    max_tokens=300,
    stream=True,
    stream_options={"include_usage": True},  # adds one last chunk with the token counts and the charge
)
for chunk in stream:
    if chunk.choices:
        print(chunk.choices[0].delta.content or "", end="", flush=True)
    elif chunk.usage:
        micros = getattr(chunk, "charged_micros", None)  # Moth's own field, in millionths of a dollar
        print(f"\n{chunk.usage.prompt_tokens} tokens in, {chunk.usage.completion_tokens} tokens out")
        if micros is not None:
            print("Cost in dollars", micros / 1_000_000)
