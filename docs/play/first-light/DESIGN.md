# First Light

First Light is an optional learning experience for makers, not a game the studio ships. Play the teacher-world, then open the same scene, mind, and dialogue as editable data. Keep every piece visible. First Steps stays the neutral welcome room; this village stands on separate ground. The name deliberately shares the lineage of the untouched /play demo: that is the engine’s first light; this is the maker’s.

## The law

Light takes the past; the dark keeps it. Crossing from the dark into the light costs memories. The woods hold what the light burns off, and something among the trees decides, piece by piece, whether to give it back. Record this as inspectable project data before turning it into any progression. Do not put story rules in the engine.

## The first evening

Since its founding, the village has kept a great flame in its square. Tonight the First Light is guttering. Two figures came out of the woods together when it began to fail. The traveler kept their memory; nobody knows why. The stranger belongs to the dark and remembers nothing after crossing. They are gentle and lost. “The stranger” is a placeholder; naming them is the owner’s choice.

Begin on a dusk road beside the stranger, with the gate ahead and a warm, stone-gold flame visible beyond it. Reuse the saved-traveler entry. Keep the shapes plain and the sound off. The stranger’s short routine should be readable as mind data. An opening exchange might be: “Were you on the road with me?” / “I remember the trees. Then I stepped into the light, and there was nothing before it.” / “You still remember? I’m glad one of us does.”

Keep it cozy and curious, with soft fear. No bosses or combat-required progression. Later, items, dialogue, quests, minds, conditions, and time teach the systems. Aim for six or seven scenes, about nine minds, and one braid of four or five quests. Every scene teaches something a maker can open. If a scene is only pretty, give it a lesson or cut it.

## Where it ends

The village learns to rest the light for a remembering hour. Memories drift back. The stranger becomes whole and stays as the woods’ voice. This is the intended ending, not opening-scene content.

## What exists now

This file records the design only. It does not register a project, load a scene, or add editable entries. The opening still needs project data, a playable road and gate, the flame, a stranger mind and dialogue, and checks proving the same content can be opened in the editors. Genesis SQL stays untouched. Later legs plant village interiors, two depths of woods, the memory-piece quest braid, and the remembering hour. Append future implementation notes rather than rewriting this record.

### Batch 1 — Opening scaffold

The standalone example loads an existing saved traveler into a dusk road, gate and square. The law is readable project data, not a runtime rule. Stranger, dialogue and editor import are not implemented.

### Batch 2 — The stranger

The opening road now has a waiting NPC near the gate and a short conversation about the crossing and the memories the light took. Mind and dialogue are authored data; editor import is not implemented.

### Slice 3a — Headless example import

The server can explicitly import a selected example into the existing public stores. The scene keeps its editable inline mind, and the dialogue and law are living definition rows. Repeating unchanged data reuses the original records; the import never overwrites edits. Nothing imports on startup or play. The admin import control and wiring are still slice 3b.

- Slice 3b: In the signed-in admin panel, Presentation → Import an example project lists First Light by its authored title. Selecting and confirming imports the scene with its inline mind and the dialogue and law definitions into the existing editors. Unchanged records are reused; conflicts identify the edited record and do not overwrite it. Opening or playing the example does not import it.

### Village slice 1 — The square

The open arch leads straight into the square on the same ground; there is no scene transition. The hearth flickers silently. Mara keeps watch by the hearth, and Oren welcomes the two arrivals. Their stationary minds and first greetings are authored data. Presentation imports the scene and its inline minds; it still imports only the original conversation and law as separate definitions. No quests or interiors yet.

### Village slice 2 — Three rooms off the square

The lantern room, bake room, and telling room are cutaways on the same walkable ground: no transition or new collision rules. Gold lamp pieces mark the warm interiors without adding sound or a lighting system. Lina keeps the lanterns, Tess bakes, and Iven half-remembers the old telling. Each room teaches how separate wall pieces leave a doorway and how a stationary mind and proximity greeting attach to a placed figure. Greetings remain editable in the authored data; no importer changes or quests.

### Woods slice 1 — The first band

The road narrows to a track on the same extended ground, with sparse trees on either side. Three editable depth thresholds in `data.js` cool and dim the canvas as the traveler walks in; walking out reverses the steps. A single pale glimmer rests just off the track at x=1.05, z=22. It is scenery: no interaction, reward, inhabitants, or second depth. The lesson is mood from plain display data, not a new lighting system.

**Workshop import — authored greetings.** Opt in through the Presentation card to open the scene, the stranger conversation, five village greetings, and the law in the existing editors. The importer reads the same authored conversation slots as play. Minds remain inline in the scene; unchanged imports reuse the original revisions, and re-import refuses edits.

### Village slice 3 — The last three villagers

Nell tends the road, Bram watches just inside the gate, and Pip asks about the crossing at the edge of the square. Each uses the existing stationary wait mind and proximity greeting, bringing the scene to eight villagers and the stranger. Their coats reuse the existing two-piece figure shape; no props, patrols, or quests were added. Makers can inspect how a station and greeting are paired without changing any systems.

The three stations share existing coat recipes as well as the silhouette. This keeps the serialized scene within the existing authoring size limit; each station still has its own mind and greeting.

### Woods slice 2 — The still edge

The same earth box now reaches z=38. A narrow trace leaves the old track, one more tree reuses the woodland recipe, and two tilted glimmers suggest the direction of the draw without offering a prompt or reward. Two reversible display steps at z=27 and z=34 leave the far end dim, not black.

First Light opts into the existing ground-footprint policy with its unrotated earth box. The ground ends without a wall; the traveler can stop at its edge and turn back. Makers can inspect the project opt-in, trace, glimmer placements and display thresholds in the same example data. No inhabitants or story mechanics were added.
