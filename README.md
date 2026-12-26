# Pickle Game

A 3D pickleball game for the browser. World tour career, drills, quick matches, two players on one keyboard, and online play for up to four people with voice chat.

Play: https://raj-sense.github.io/pickle-game/ (latest) or https://play-pickle-game.netlify.app

## Run it locally
Serve this folder with any static server, for example `python3 -m http.server`, and open it. There is no build step.

## Online play
Pages connect directly to each other over WebRTC. The free public PeerJS service introduces them. The room lasts as long as the host keeps the page open.

## Challenge links
Win a match and press Challenge a friend. The link carries the score and time to beat, and opens the same court for whoever taps it.

## Visitor counts
`server/` holds the two Netlify functions that store and add up anonymous play counts: one short summary per visit, with no name, voice, IP or location kept. Players can switch them off in Settings.

## Credits
- three.js (MIT), PeerJS (MIT)
- Players: Microsoft Rocketbox avatars (MIT)
- Skies and surfaces: Poly Haven (CC0)
- Paddle, bounce, crowd, ambience and grunt recordings: freesound.org (CC0)
- Slang and referee voices: generated with Kokoro-82M (Apache 2.0)

The full list with links is in the game under Settings, Credits.
