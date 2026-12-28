# Waterline: a second video for "I'm Upping My P(doom)"

A new picture-book video for the same song. The earlier one, `errata` on branch `claude/sharp-shannon-giv38y`, was a flat page of type being corrected in red. This one shares no code or visual ideas with it, only the source audio and the word timings.

`waterline.mp4`: 1920×1080, 24 fps, 2:43.

## The idea

One continuous shot of a cutaway house at night. Somebody has left the kitchen tap running. Whenever the song says "I'm upping my P(doom)", the resident pencils the waterline on the wall, the way you'd mark a child's height, and climbs to the next floor. They keep measuring the water and never touch the tap.

On "Was it all for show?" the camera pulls back. There are houses all along the horizon, and everyone is floating in a bathtub holding a pencil. The outro is the climb in reverse: the resident dives down through every flooded room, past 95, 60, 30 and 10%, to the kitchen tap. The film cuts while they are still turning it. After the cut there is one drip.

- **Lyrics** are fridge-magnet letters. They float on the water, so the waterline is always where you're reading.
- **The thing in the water** starts in a glass bowl and grows. Mostly it just seems interested in you.
- **Jargon is drawn literally.** The training run is a train. FLOPs are flip-flops. Transformers go all the way up, to a turtle. The orthogonality blues are sung sitting on the wall. Gato is a cat. The Lisp `cdr`s fall off their cons cells. The loom weaves the ending before it happens, and then its tokens get masked.
- **The song** runs at its original speed. After the dive you hear it through water.

## How it's made

Each frame is a function of song time. 2D canvas layers (walls, props, cast) are stacked with cut-paper shadows, next to a separate light layer. A WebGL shader adds lamplight, brush texture, refraction, caustics and the water surface.

| path | what |
|---|---|
| `src/engine.js` | layers, camera, water shader, drawing helpers |
| `src/cast.js` | the resident, the cat, the thing in the water |
| `src/rooms.js` | the house and its neighbours |
| `src/story.js` | water level, camera path, acting, every gag, lyrics |
| `audio/mix.py` | soundtrack: song, tap, splash, underwater filter |
| `render.mjs` | stills, contact sheets, video |

Open `index.html` through a local web server and drag the slider to scrub (no audio).

## Rebuild

Needs ffmpeg, Node with `playwright`, and Python with `numpy scipy soundfile`.

```bash
python3 audio/mix.py
```

```bash
node render.mjs video waterline.mp4 4
```

Song: *I'm Upping My P(doom)*, source audio from [JohnHeibel/PDoomVideo](https://github.com/JohnHeibel/PDoomVideo). Fonts: Bagel Fat One, Gochi Hand, Long Cang (all SIL OFL).
