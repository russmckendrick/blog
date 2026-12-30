# Avatar review

Open [the review page](./index.html) locally. The page embeds all twelve batches and the original blog PNGs for offline comparison. The export and prompt links use the adjacent [avatars directory](./avatars/). The blog uses the reviewed exports. The comparison images stay embedded in the page when you refresh it.

Use **Show originals** to compare poses and **Dark background** to spot edges. Inspect each at 40 px, 192 px and **Fit**. Select a portrait to enlarge it. Drag **Time** to pause and inspect a moment, then press **Play** to continue. The arrow keys change poses when the slider has no focus. Escape closes the viewer. Playback starts paused when the system requests reduced motion.

## Batch 01

| Portrait and prompt history | Expression | Motion and checks |
| --- | --- | --- |
| [AirPods Max](./avatars/headphones.prompt.json) | Open eyes and an easy smile | The headphones and frames follow the nod. Beat marks pulse beside the cups. Check the crop at both extremes. |
| [Coffee](./avatars/coffee.prompt.json) | Sleepy half-smile | A slow blink as the steaming mug rises. Keep it upright and check the thumb, four curled fingers and wrist. |
| [Folded arms](./avatars/arms-folded.prompt.json) | Mild scepticism, level mouth | A slim brow lifts just above the glasses as the index finger taps twice. Check the gap between fingers. |
| [MacBook Pro](./avatars/laptop-01.prompt.json) | Focused downward gaze, relaxed lips | The back of the lid faces the viewer. Typing moves both wrists and changes the lens reflections. Check the cheeks, upper lip and chin at full size. Both hands stay behind the lid. |
| [Vinyl](./avatars/record-01.prompt.json) | Small smile, watching the stylus | The record turns at 33⅓ rpm. Viewed from behind the deck, the cartridge points towards Russ at rest. The counterweight swings opposite the cartridge. Keep both hands clear of the grooves. |

## [Batch 02](./index.html#batch-2)

These are the first five distinct activities in the blog’s original tag map. The original generation steps retain the exact ImageGen prompts. The colours below were selected during SVG generation and stored in each pose’s `wardrobe` entry. Rebuilding preserves them.

| Portrait and prompt history | Top | Expression and motion |
| --- | --- | --- |
| [AI coffee](./avatars/ai-coffee.prompt.json) | Midnight indigo | Glance towards a hovering chip as steam rises from the mug. |
| [Ansible](./avatars/ansible.prompt.json) | Mist grey | Look ahead confidently and lift the playbook, keeping the thumb below its title. |
| [Reading](./avatars/book.prompt.json) | Sage | Follow a line of text and turn a page. Both hands remain on the covers. |
| [DevOps](./avatars/devops.prompt.json) | Graphite | Give a knowing wink. The shirt carries the fixed “IT WORKS ON MY MACHINE” slogan. |
| [Cloud](./avatars/cloud.prompt.json) | Azure under charcoal | Follow the clouds reflected in the lenses. The white cloud on the chest stays put. |

The second batch’s props and motion are in [batch-two.mjs](./batch-two.mjs). The playbook uses outlines from the repository’s Atkinson Bold font. The DevOps shirt has custom block capitals, with cyan stripes flanking the smaller “ON MY” line.

## [Batch 03](./index.html#batch-3)

These are the next five distinct poses in the blog’s original tag map. Each shirt colour was drawn from a pose-specific palette before ImageGen ran. The exact colour, candidate palette, generation prompt and vector edits are in the individual histories. The motion and separate props live in [batch-three.mjs](./batch-three.mjs).

| Portrait and prompt history | Top | Expression and motion |
| --- | --- | --- |
| [Azure](./avatars/azure.prompt.json) | Ink navy under green plaid | Eyes follow the deployment reflected in the glasses. The final node shows a check mark. |
| [Coffee break](./avatars/coffee-02.prompt.json) | Rich burgundy | A contented pause with both hands around the steaming cup. The coffee ripples. |
| [Terminal](./avatars/terminal.prompt.json) | Dark teal | Eyes scan the output. Green reflections scroll above the pupils and a command appears below. |
| [Conference speaker](./avatars/speaker.prompt.json) | Burnt apricot under charcoal | Speak into the headset with short pauses. The speaker pass pivots from the lanyard clip. |
| [Docker](./avatars/docker.prompt.json) | Ice blue | Wearing a yellow hard hat, Russ watches a crane lower the blue Docker container onto a stack. Check the cable attachments and the pause after release. |

## [Batch 04](./index.html#batch-4)

Each generation prompt records the colour drawn for that pose. [Batch four](./batch-four.mjs) adds the props and motion. The garment prints, badges and laptop stickers stay fixed. The patch and sticker lettering uses outlines from Atkinson Bold.

| Portrait and prompt history | Top | Expression and motion |
| --- | --- | --- |
| [GitHub](./avatars/github.prompt.json) | Midnight violet | A small smile as the eyes follow a diff and a merge across the lenses. The Octocat stays on the chest. |
| [Founder](./avatars/founder.prompt.json) | Warm stone hoodie under navy fleece | Watch a three-node infrastructure diagram assemble above the open palm. |
| [Watch](./avatars/watch.prompt.json) | Deep petrol blue | Focus on the dial. Tap once to reveal the activity rings and again to return to the time. |
| [Linux](./avatars/linux.prompt.json) | Eucalyptus green | Nudge the glasses up with one finger. Check the hinge and the steam in front of Tux. |
| [macOS](./avatars/laptop-02.prompt.json) | Plum wine hoodie under marine blue | Follow a window switch on a MacBook Pro. The coffee steams beside the lid. |

## [Batch 05](./index.html#batch-5)

These five complete the distinct portraits in the blog’s original tag map. Each prompt history records the palette and the colour drawn before generation. [Batch five](./batch-five.mjs) adds the props, printed graphics and animation.

| Portrait and prompt history | Top | Expression and motion |
| --- | --- | --- |
| [Packer](./avatars/hoodie-down.prompt.json) | Indigo blue under an open navy hoodie | A small smile as the build progresses across both lenses. The Packer sunset print stays still. |
| [Python](./avatars/python.prompt.json) | Blackcurrant | Watch the little python lean in and flick its tongue as the code on the tablet prints `sss`. |
| [Security](./avatars/hacker.prompt.json) | Midnight navy hoodie | A steady gaze as the scan finishes and the padlock closes. |
| [Cables](./avatars/cables.prompt.json) | Mist grey | Follow the green USB-C lead with a wry smile. Check the grip and the plug at both extremes. |
| [Keyboard](./avatars/keyboard.prompt.json) | Dark turquoise hoodie | Look down and type in short bursts. Check that each of the four moving fingertips travels with its key. |

## Beyond the original tag map

The original tag map used 22 of the 58 named avatars. Batch 01 includes three of the other 36 (Folded arms, Coffee and MacBook Pro). Batches 06–12 cover the remaining 33 and Classic. The [current tag map](../guides/using-tags.md#1-avatar-selection) includes those 59 portraits. The Reading list uses a separate newspaper pose.

The [gesture rig](./gestures.mjs) uses separately drawn [thumbs up](./avatars/layers/thumbs-up-arm.svg) and [thumbs down](./avatars/layers/thumbs-down-arm.svg) layers. Each forearm, hand and thumb turns as one piece around the elbow over a fixed sleeve. Check the shoulder outline and exposed fabric at full rotation.

## [Batch 06](./index.html#batch-6)

| Portrait and prompt history | Chosen colour | Expression and motion |
| --- | --- | --- |
| [3 AM deployment](./avatars/3am.prompt.json) | dark mulberry | The alarm clock reads 03:00 as a build progresses across the lenses. A green tick confirms success. A rocket sticker marks the deploy laptop. |
| [Data](./avatars/data.prompt.json) | petrol | The bars reflected below each eye update independently. The phone stays in both hands. |
| [Phone](./avatars/phone.prompt.json) | warm ochre | The focus ring contracts on the camera before the small flash fires. |
| [Tablet](./avatars/tablet.prompt.json) | aubergine | The pencil pivots in the grip and the line in the lenses follows the stroke. |
| [Pass](./avatars/pass.prompt.json) | sea green | The scanner crosses the barcode and the badge reader confirms entry. |

## [Batch 07](./index.html#batch-7)

| Portrait and prompt history | Chosen colour | Expression and motion |
| --- | --- | --- |
| [Network switch](./avatars/network.prompt.json) | forest green | Sixteen port indicators blink in sequence. The switch stays level between both hands. |
| [Patch panel](./avatars/network-02.prompt.json) | steel blue | Packets run into the switch along the blue, green and yellow cables. The status lights respond above the ports. |
| [AI assistant](./avatars/ai.prompt.json) | midnight blue | Russ looks down at the assistant. Its eyes blink, the waveform follows its reply and the LEDs curl into a smile. |
| [Neural network](./avatars/ai-02.prompt.json) | denim blue | Light travels from the chip through both halves of a holographic brain. The projector stays level between the hands. |
| [Headphones off](./avatars/headphones-off.prompt.json) | deep mustard | The level meters in the glasses fall silent and a pause symbol appears. The headphones rest on the neck. |

## [Batch 08](./index.html#batch-8)

| Portrait and prompt history | Chosen colour | Expression and motion |
| --- | --- | --- |
| [Rush](./avatars/band-01.prompt.json) | blackberry | A red star catches each lens in turn. Both arms hang at the sides and the full Starman sits directly below the collar. |
| [Metallica](./avatars/band-02.prompt.json) | slate grey | A bolt traces across each lens in turn. The white wordmark is centred below the collar. |
| [Pink Floyd](./avatars/band-03.prompt.json) | grape purple | A narrow beam enters the left lens and fans into colour in the right one. The prism on the tee stays fixed. |
| [Motörhead](./avatars/band-04.prompt.json) | midnight plum | Amber and red level meters respond together below the eyes. The Snaggletooth print remains still. |
| [iPod](./avatars/band-05.prompt.json) | deep indigo | The bars move on the player screen. White cables connect the player and earbuds over a red check shirt. The background is transparent. |

## [Batch 09](./index.html#batch-9)

| Portrait and prompt history | Chosen colour | Expression and motion |
| --- | --- | --- |
| [Side glance](./avatars/arms-to-side.prompt.json) | heather grey | The eyes turn from the right back to the viewer under the stationary frames. |
| [Waiting](./avatars/arms-folded-02.prompt.json) | khaki green | The top finger taps twice. The other fingers and the olive sleeve remain in place. |
| [Thumbs down](./avatars/thumbs-down.prompt.json) | deep purple | The fist and thumb pivot together over the shirt. Check the sleeve at both extremes and the opaque lids during the blink. |
| [Thumbs up](./avatars/thumbs-up.prompt.json) | emerald green | The forearm, fist and thumb swing together from the elbow. The sleeve stays still. |
| [Hood up](./avatars/hoodie-up.prompt.json) | rust | A brief glance to the side under the shadow of the hood. The folds, drawcords and zip stay still. |

## [Batch 10](./index.html#batch-10)

| Portrait and prompt history | Chosen colour | Expression and motion |
| --- | --- | --- |
| [Hipster](./avatars/hipster.prompt.json) | spruce green | The right eyelid closes briefly. The small record graphic is centred between the plaid lapels. |
| [Calculator](./avatars/nerd.prompt.json) | cream | The LCD changes from 6 × 7 to 42. The pen, braces and bow tie stay in place. |
| [Roll neck](./avatars/jobs.prompt.json) | ink black | The gaze shifts from the wings back to the audience. The jacket and collar stay still. |
| [Snug](./avatars/snug.prompt.json) | ivory | Snowflakes drift around the cardigan and shoulder strap. The mountain scene under the strap stays still. |
| [Suit](./avatars/suit.prompt.json) | silver grey | Light moves over the silver AirPods Max on the lapels. Both cups stay attached to the headband behind the collar. |

## [Batch 11](./index.html#batch-11)

| Portrait and prompt history | Chosen colour | Expression and motion |
| --- | --- | --- |
| [Dark mode](./avatars/dark-mode.prompt.json) | charcoal | The screen reflects in both lenses as the stars by the crescent brighten and fade. |
| [Glitch](./avatars/glitch.prompt.json) | electric blue | Bands of the portrait slip out of alignment for two short bursts and lock back into place. |
| [Noir](./avatars/noir.prompt.json) | ash grey | A passing beam of light moves across the fedora and face in the direction of the glance. |
| [Matrix](./avatars/matrix.prompt.json) | spruce | Columns of binary digits scroll at different speeds in the dark lenses. |
| [Anonymous](./avatars/anon.prompt.json) | plum | Two curious eyes dart from side to side behind the cutouts. |

## [Batch 12](./index.html#batch-12)

| Portrait and prompt history | Chosen colour | Expression and motion |
| --- | --- | --- |
| [Led Zeppelin IV](./avatars/record-02.prompt.json) | brick | Russ lifts the square jacket by its edges, keeping the vinyl inside. The artwork follows the supplied cover. |
| [Record bin](./avatars/record-03.prompt.json) | wine red | Russ [flips two jackets](./record-browsing.mjs) towards the viewer while his other hand steadies the stack. Check the fingertips and the gap between the rows. |
| [Doomguy](./avatars/pixil.prompt.json) | turquoise | Seven [pixel expressions](./pixel-faces.mjs) from the clean front views in the supplied sheet. Russ looks straight ahead, checks both sides, grits his teeth, shouts, grins and briefly gains golden eyes. The head stays square to the viewer. |
| [Classic](./avatars/avatar.prompt.json) | blue black | The right eye winks as a small reflection crosses the opposite lens. |
| [The Daily Cloud](./avatars/newspaper.prompt.json) | heather grey | Russ scans the blacked-out headlines, lowers the newspaper and looks up. The [paper and grips](./newspaper.mjs) move together over the Side glance base. Check the masthead and fingertips at both heights. |

The newspaper is drawn directly in SVG over the approved Side glance portrait. Its original comparison is the static still. Set `base` on a pose to reuse another portrait’s traced layer. The exporter records the shared drawing in the pose history.

The [night shift](./night-shift.mjs) and [AI portraits](./artificial-intelligence.mjs) contain the animated clock, assistant and hologram. The original AI sphere filename remains `ai-02` for compatibility.

## Main system prompt

Use the [shared system prompt](./system-prompt.md) for every portrait. Keep Russ centred, facing the viewer with level shoulders. Vary the expression, gaze, prop and action for the activity. Use the main russ.social portrait for style, two or three of Russ’s photos for likeness and the original blog image for the idea. Identify each reference by its position in the actual upload. Keep personal photographs outside the repository. For a visible temple shadow, use a colour close to the surrounding skin. The existing base SVGs use local gradients on the shadow paths to preserve brow and hair detail.

## Workflow for the next pose

1. Draw a colour once from a small set suited to the activity and record the choice in the generation prompt. Generate the clean background portrait and any separate illustrated elements. Save the exact prompt and reference order in `avatars/<pose>.prompt.json`. Append each new generation to `steps`, update `currentVersion` and `generatedFile`, and keep proposed revisions separate in `revision.nextPrompt`. Photo numbers follow the original upload order.
2. Inspect the face and hands before tracing. Check anatomy, prop orientation, points of contact and which parts must move together. Centre shirt artwork beneath the midpoint of the neckline and keep it stationary. Look for stray shapes between the nose and mouth, heavy eyebrows and missing facial shadows.
3. Trace the approved elements to vector paths with VTracer. Store the base in `avatars/layers/<pose>-base.svg` in the 1254 × 1254 drawing space, with a title before the artwork. Add the pose, expression details and animation in [motion.mjs](./motion.mjs) or the relevant batch module. [Portrait helpers](./portrait-tools.mjs) position the glasses and eyelids from eye measurements. Document hand-built changes in `revision.vectorEdits`.
4. From the repository root, run `node docs/avatar-review/refresh.mjs --pose=docker` to export just Docker or `node docs/avatar-review/refresh.mjs --batch=3` to export the third batch. Change the number to select another batch. Omit the flag to regenerate every portrait. The command writes the standalone animated SVG, [static SVG](./avatars/static/), transparent 1024 × 1024 PNG, pose metadata, [combined prompt histories](./prompts.json) and embedded page snapshot. The review page and combined history include every batch, even when only one is exported. The script uses the stored layers, opentype.js and Sharp. It requires no image generation or tracing service.
5. Reload the page. Inspect the start, midpoint, reversals and return to rest. Compare the static version with the animated file under reduced motion and check the PNG against both backgrounds. After approval, copy the SVG, static SVG and PNG into the matching locations in `public/images/avatars/`. Classic uses `public/images/avatar.svg`, `public/images/avatars/static/avatar.svg` and a 192px `public/images/avatar-192x192.png`. Follow [Avatar delivery](../architecture/image-delivery.md#avatar-delivery) for cache versioning.

The [shared frames](./avatars/layers/frames.svg) fit all 60 portraits. Each placement records centre x, centre y, rotation in degrees and horizontal and vertical scale. Use **Hide frames** in the viewer to check the underlying eyes. Generation records for the [front frames](./avatars/layers/frames.prompt.json) and [AirPods Max base](./avatars/layers/headphones-base.prompt.json) are included in the combined histories.
