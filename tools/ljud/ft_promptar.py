"""Fitness Tycoon: Idle Gym: promptarna till effekterna (Stable Audio Open). Används av gen_ft_sfx.py och ft_valj.py."""
NEG_SFX = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled, noise hiss, reverb tail"
NEG_MUS = "low quality, speech, voice, talking, singing, vocals, choir, distorted, muffled, out of tune"
NEG_FOLEY = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled"
# vrålet och «ooh» ÄR röster: inget speech/voice i negativlistan
NEG_DJUR = "low quality, music, melody, singing, words, distorted, muffled, noise hiss, scary, horror"
NEG_ROST = "low quality, music, melody, singing, distorted, muffled, noise hiss, scream, crying, crowd"
NEG_MAGI = "low quality, speech, voice, talking, singing, vocals, distorted, muffled, scary, horror, dark"

# namn: (prompt, sekunder att generera, negativ)
LJUD = {
    # ---- entrén och gästerna ----
    "blipp": ("A short electronic card reader beep at a gym entrance turnstile, one clean friendly high blip then a "
              "tiny confirm click, access granted, cute video game, isolated", 1, NEG_MUS),
    "pling": ("A single soft notification ping, one bright clear glockenspiel note with a short gentle ring, cute "
              "mobile game, isolated", 2, NEG_MUS),
    "oj": ("A tiny sad oh no blip, two short soft descending chiptune bloops, cute and harmless, not a voice, "
           "cozy video game, isolated", 1, NEG_MUS),
    # ---- bygge och städning ----
    "bygg": ("Placing a piece of gym equipment on a floor: a soft padded thud followed by a small metal clank, "
             "short, cheerful, close up foley, isolated", 2, NEG_FOLEY),
    "stad": ("A wet mop being wiped across a floor with a small water splash, quick and light, short, close up "
             "foley, isolated", 2, NEG_FOLEY),
    "hantel": ("Two metal dumbbells clinking together once, short bright metallic clink with a tiny ring, close up "
               "foley, isolated", 1, NEG_FOLEY),
    "lopband": ("A treadmill belt starting up: a short soft electric whirr that rises slightly in pitch with a "
                "gentle rhythmic footstep rattle, short, close up foley", 2, NEG_FOLEY),
    # ---- pengarna ----
    "mynt": ("A single gold coin picked up with a bright metallic clink and short jingle, close up foley", 1,
             NEG_FOLEY),
    "kassa": ("A cash register ringing for a snack machine purchase: a bright bell ding, the drawer sliding open "
              "with coins jingling, close up foley", 2, NEG_FOLEY),
    "kop": ("Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, "
            "video game, isolated", 2, NEG_MUS),
    "gava": ("A small gift box being opened: paper rustle and a bright magical glockenspiel sparkle rising, "
             "present unwrapped, video game, isolated", 2, NEG_MAGI),
    "klick": ("A single soft short tap, a fingertip clicking a small rounded button, crisp tiny click, "
              "close up, isolated", 1, NEG_SFX),
    # ---- nivåer ----
    "fanfar": ("Short cheerful level up fanfare jingle, bright chiptune trumpets and vibraphone playing a quick "
               "rising happy melody ending on a major chord, the gym levels up, video game", 3, NEG_MUS),
}
