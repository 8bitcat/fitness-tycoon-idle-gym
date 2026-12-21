# Ljud i Fitness Tycoon: Idle Gym

Effekterna och musiken är gjorda med vår lokala AI på grafikkortet: **Stable Audio Open 1.0** för effekterna och **ACE-Step v1 3.5B** för musiken. Inget är köpt, stock eller från molnet.

Varje effekt genererades i tre varianter och varje låt i två. Den bästa valdes på mått (ingen tystnad, rätt längd, inga klipp, sömmen i slingan). Effekterna är trimmade, jämnade till ungefär samma ljudstyrka och kodade som mono AAC 96 kbit/s; musiken är stereo AAC 128 kbit/s, klippt där ackorden och takten liknar början och korsövertonad, så att den går att loopa. Inga toppar över -1 dBFS.

`manifest.json` listar filerna (relativa sökvägar).

## Musik (music/)

| Fil | Längd | Prompt |
|---|---|---|
| music/gym.m4a | 76.8 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a cozy pixel art gym tycoon game, high quality, upbeat chiptune funk, 110 bpm, punchy 8-bit drums, slap bass synth groove, bright square wave lead melody, motivating gym workout energy, light, friendly and playful, not aggressive, seamless loop, E minor |

## Effekter (sfx/)

| Fil | Längd | Prompt |
|---|---|---|
| sfx/blipp.m4a | 0.35 s | A short electronic card reader beep at a gym entrance turnstile, one clean friendly high blip then a tiny confirm click, access granted, cute video game, isolated |
| sfx/pling.m4a | 0.78 s | A single soft notification ping, one bright clear glockenspiel note with a short gentle ring, cute mobile game, isolated |
| sfx/oj.m4a | 0.17 s | A tiny sad oh no blip, two short soft descending chiptune bloops, cute and harmless, not a voice, cozy video game, isolated |
| sfx/bygg.m4a | 0.57 s | Placing a piece of gym equipment on a floor: a soft padded thud followed by a small metal clank, short, cheerful, close up foley, isolated |
| sfx/stad.m4a | 0.68 s | A wet mop being wiped across a floor with a small water splash, quick and light, short, close up foley, isolated |
| sfx/hantel.m4a | 0.38 s | Two metal dumbbells clinking together once, short bright metallic clink with a tiny ring, close up foley, isolated |
| sfx/lopband.m4a | 1.60 s | A treadmill belt starting up: a short soft electric whirr that rises slightly in pitch with a gentle rhythmic footstep rattle, short, close up foley |
| sfx/mynt.m4a | 0.60 s | A single gold coin picked up with a bright metallic clink and short jingle, close up foley |
| sfx/kassa.m4a | 1.20 s | A cash register ringing for a snack machine purchase: a bright bell ding, the drawer sliding open with coins jingling, close up foley |
| sfx/kop.m4a | 0.90 s | Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, video game, isolated |
| sfx/gava.m4a | 1.13 s | A small gift box being opened: paper rustle and a bright magical glockenspiel sparkle rising, present unwrapped, video game, isolated |
| sfx/klick.m4a | 0.04 s | A single soft short tap, a fingertip clicking a small rounded button, crisp tiny click, close up, isolated |
| sfx/fanfar.m4a | 2.40 s | Short cheerful level up fanfare jingle, bright chiptune trumpets and vibraphone playing a quick rising happy melody ending on a major chord, the gym levels up, video game |

Skripten ligger i `tools/ljud/` (se `tools/ljud/README.md`).
