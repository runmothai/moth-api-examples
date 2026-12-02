# Moth API examples

Small scripts for the [Moth](https://runmoth.ai) API that run as they are. One key reaches chat, image, video and music
models, and every call reaches the model with the caller's identity removed.

Each script comes in Python and in TypeScript and does one job.

| Script | What it does | Needs a key |
|---|---|---|
| `chat` | Asks a chat model one question and streams the answer | yes |
| `image` | Makes one picture and saves it | yes |
| `video` | Starts a short clip, waits for it and saves it | yes |
| `song` | Starts a song, waits for it and saves it | yes |
| `models` | Lists every model with its price | no |
| `balance` | Reads the balance and the last 30 days of spending | yes |

The full guides are in [Moth Docs](https://docs.runmoth.ai), and each section below links the page it comes from.

## Set it up once

1. Open [Moth Console](https://console.runmoth.ai), connect a wallet and add credit. The
   [Quickstart](https://docs.runmoth.ai/quickstart) shows each step.
2. Make a key under API keys. A new key starts with a spend cap of $20 a month, and you can lower it.
3. Put the key in your shell. The scripts read it from `MOTH_API_KEY` and nowhere else.

```bash
export MOTH_API_KEY=moth_your_key_here
```

### Python, 3.9 or later

```bash
pip install -r requirements.txt
```

### TypeScript, Node 20 or later

```bash
npm install
```

## Chat

Asks one question and prints the answer as the model writes it, then the tokens used and what the call cost. Moth
speaks the OpenAI API, so the script uses the official OpenAI SDK with its base URL set to `https://api.runmoth.ai/v1`.

```bash
python python/chat.py "Why do moths fly toward light?"
```

```bash
npx tsx typescript/chat.mts "Why do moths fly toward light?"
```

The cost arrives in the stream's last chunk as `charged_micros`, in millionths of a dollar. Moth Docs has more in
[Chat and streaming](https://docs.runmoth.ai/guides/chat) and [Your first app](https://docs.runmoth.ai/tutorials/first-app).

## An image

Images, clips and songs run as a job. The script starts the job, reads it until it ends and downloads the file with the
same key.

```bash
python python/image.py "A moth resting on a warm lamp at night"
```

```bash
npx tsx typescript/image.mts "A moth resting on a warm lamp at night"
```

Moth Docs walks through it in [An image from a job](https://docs.runmoth.ai/tutorials/image-job) and
[Images, video and music](https://docs.runmoth.ai/guides/media).

## A video clip

Starts a six-second clip, reads the job every ten seconds and saves the MP4. A clip takes a few minutes and is charged
per second, so the price is the model's price times the length.

```bash
python python/video.py "A white moth circling a lamp at night, slow camera"
```

```bash
npx tsx typescript/video.mts "A white moth circling a lamp at night, slow camera"
```

Each video model lists the lengths it takes under `limits.durations` in the catalog. Every field is in
[Create a job](https://docs.runmoth.ai/reference/jobs) and [Read a job](https://docs.runmoth.ai/reference/job-status).

## A song

Starts an instrumental song from a short description and a style, waits for it and saves the audio.

```bash
python python/song.py "A calm night, one lamp, a moth finding its way"
```

```bash
npx tsx typescript/song.mts "A calm night, one lamp, a moth finding its way"
```

Set `instrumental` to false in the script for a song with vocals. The settings are in
[Images, video and music](https://docs.runmoth.ai/guides/media).

## Models and prices

Lists every model with its kind, its status and Moth's price. The list is public, so this one runs with no key. Add a
kind to see only that kind.

```bash
python python/models.py video
```

```bash
npx tsx typescript/models.mts video
```

Every field is in [Models](https://docs.runmoth.ai/reference/models).

## The balance

Prints the account's balance, what it spent in the last 30 days and the five models it spent most on.

```bash
python python/balance.py
```

```bash
npx tsx typescript/balance.mts
```

Every field is in [Usage](https://docs.runmoth.ai/reference/usage).

## Pick another model

Every script that calls a model reads `MOTH_MODEL`, so any model of the same kind works with no change to the code.

```bash
MOTH_MODEL=claude-haiku-5.5 python python/chat.py "Hello"
```

The media scripts start with a low-priced model of their kind. Run `models` to see the others and what each costs.

## What a run costs

- Chat is charged for the tokens the model reports, and the script prints the cost.
- An image is charged per image, a clip per second and a song per song. The script prints the amount held when the job
  starts and the amount charged when it ends.
- A job that fails costs nothing. Listing models, reading the balance and downloading files cost nothing.

## If it fails

| Status | What it means | What to do |
|---|---|---|
| 401 | The key is missing, mistyped, revoked or expired | Check `MOTH_API_KEY` in this shell, or make a new key |
| 402 | The balance or the key's cap can't cover the call | Add credit in Moth Console, or raise the key's cap |
| 404 | The model ID isn't in the catalog | Copy an ID from the `models` script |
| 429 | Too many calls at once | Wait the seconds in `retry-after`, then try again |
| 529 | The model is busy at its host | Try again in a minute, or set `MOTH_MODEL` to another model |

[Errors and rate limits](https://docs.runmoth.ai/guides/errors-and-limits) lists every error.

## Keep the key safe

- Keep the key in an environment variable or a secret store, never in code and never in a repository.
- Give each app its own key with a spend cap that fits the job, so a loop can't spend more than you meant.
- Keep keys on your server. A key shipped inside a browser or a phone app can be read by anyone who has the app.

## More

- [Moth x402 agent](https://github.com/runmothai/moth-x402-agent), an agent that tops up its own balance.
- [Tool calling](https://docs.runmoth.ai/tutorials/tool-calling) and
  [A streaming chat app](https://docs.runmoth.ai/tutorials/streaming-chat-app) in Moth Docs.

## Licence

MIT. See `LICENSE`.
