/** Editable project metadata and authored scene. */
export const project = {
  "id": "first-light",
  "title": "First Light",
  "intro": "The woods fall behind. Ahead, past the village gate, a warm flame keeps watch over the square.",
  "dialogue": {
    "entity": "stranger",
    "range": 2,
    "tree": {
      "key": "gate-conversation",
      "entry": "greeting",
      "nodes": [
        { "key": "greeting", "speaker": "the stranger", "lines": ["Oh, hello. I think we both came out of the woods tonight."], "choices": [{ "key": "ask", "text": "Were you on the road with me?", "next": "crossing" }] },
        { "key": "crossing", "speaker": "the stranger", "lines": ["I was. Then I stepped into the light, and it took my memories.", "You still remember? I'm glad one of us does."], "terminal": true }
      ]
    }
  },
  // Additional proximity bindings use the same tree shape as the road conversation.
  "ambientPulse": { "entity": "great-flame", "piece": "outer", "scales": [1, 0.97, 0.92, 0.96, 1, 0.98] },
  "dialogues": [
    {"entity":"mara","range":1.5,"tree":{"key":"mara-greeting","entry":"welcome","nodes":[{"key":"welcome","speaker":"Mara","lines":["My gran said the first hearth was just a ring of stones. We have kept it lit ever since.","It has been dipping lately. I stay a little longer when it does."],"terminal":true}]}},
    {"entity":"oren","range":1.5,"tree":{"key":"oren-greeting","entry":"welcome","nodes":[{"key":"welcome","speaker":"Oren","lines":["Were you one of the two on the road? I was setting out a bench when I saw you.","There is room by the hearth for both of you."],"terminal":true}]}},
    {"entity":"lina","range":1.25,"tree":{"key":"lina-greeting","entry":"welcome","nodes":[{"key":"welcome","speaker":"Lina","lines":["I keep a wick ready for every lantern. The first ones were lit from the stones in the square.","The flame has been low lately. I hope it is only the wind."],"terminal":true}]}},
    {"entity":"tess","range":1.25,"tree":{"key":"tess-greeting","entry":"welcome","nodes":[{"key":"welcome","speaker":"Tess","lines":["There is bread on the board. We have shared the first loaf since the village was new.","Were you one of the two who came out of the woods? There is enough for both."],"terminal":true}]}},
    {"entity":"iven","range":1.25,"tree":{"key":"iven-greeting","entry":"welcome","nodes":[{"key":"welcome","speaker":"Iven","lines":["In the old telling, people came out of the woods even before we had a gate.","I used to know how that part went. Sit a while; it might come back."],"terminal":true}]}}
  ],
  "law": {
    "id": "light-and-memory",
    "statement": "Light takes the past; the dark keeps it.",
    "description": "Crossing from the dark into the light costs memories. The woods keep what the light takes."
  }
};

export const scene = {
  version: 1,
  name: "Dusk road",
  spawn: {"x":0,"y":0,"z":4},
  tick: 100,
  stride: 0.28,
  speed: 2.8,
  recipes: {
    // Static pieces use the same recipes as the opening road and rooms.
    "path": {"pieces":[{"id":"shoulder","geometry":"box","args":[2.7,0.15,3],"position":[0,-0.1,8],"color":"#766958","scale":[1,1,1],"rotation":[0,0,0]},{"id":"track","geometry":"box","args":[1.55,0.15,17],"position":[0,-0.1,18],"color":"#605d56","scale":[1,1,1],"rotation":[0,0,0]}]},
    "tree": {"pieces":[{"id":"trunk","geometry":"box","args":[0.34,1.85,0.34],"position":[0,0.78,0],"color":"#515053","scale":[1,1,1],"rotation":[0,0,0]},{"id":"canopy","geometry":"box","args":[2.05,1.65,1.85],"position":[0,2.17,0],"color":"#33474a","scale":[1,1,1],"rotation":[0,0,0]},{"id":"crown","geometry":"box","args":[1.4,0.7,1.25],"position":[0,3.1,0],"color":"#394e51","scale":[1,1,1],"rotation":[0,0,0]}]},
    "kept-glimmer": {"pieces":[{"id":"glimmer","geometry":"box","args":[0.2,0.18,0.19],"position":[0,0.12,0],"color":"#b7d9e4","scale":[1,1,1],"rotation":[0,0,0]}]},
    figure: {"pieces":[{"id":"coat","geometry":"box","args":[0.58,0.96,0.37],"position":[0,0.56,0],"color":"#685a77","scale":[1,1,1],"rotation":[0,0,0]},{"id":"head","geometry":"box","args":[0.36,0.36,0.36],"position":[0,1.21,0],"color":"#c9a58a","scale":[1,1,1],"rotation":[0,0,0]}]},
    mara: {"pieces":[{"id":"coat","geometry":"box","args":[0.58,0.96,0.37],"position":[0,0.56,0],"color":"#8d5348","scale":[1,1,1],"rotation":[0,0,0]},{"id":"head","geometry":"box","args":[0.36,0.36,0.36],"position":[0,1.21,0],"color":"#c9a58a","scale":[1,1,1],"rotation":[0,0,0]}]},
    oren: {"pieces":[{"id":"coat","geometry":"box","args":[0.58,0.96,0.37],"position":[0,0.56,0],"color":"#587064","scale":[1,1,1],"rotation":[0,0,0]},{"id":"head","geometry":"box","args":[0.36,0.36,0.36],"position":[0,1.21,0],"color":"#c9a58a","scale":[1,1,1],"rotation":[0,0,0]}]},
    bench: {"pieces":[{"id":"seat","geometry":"box","args":[1.6,0.18,0.52],"position":[0,0.48,0],"color":"#a1886f","scale":[1,1,1],"rotation":[0,0,0]},{"id":"leg-0","geometry":"box","args":[0.22,0.47,0.4],"position":[-0.56,0.235,0],"color":"#766355","scale":[1,1,1],"rotation":[0,0,0]},{"id":"leg-1","geometry":"box","args":[0.22,0.47,0.4],"position":[0.56,0.235,0],"color":"#766355","scale":[1,1,1],"rotation":[0,0,0]}]},
    ground: {"pieces":[{"id":"earth","geometry":"box","args":[34,0.2,48],"position":[0,-0.25,4],"color":"#393b35","scale":[1,1,1],"rotation":[0,0,0]}]},
    road: {"pieces":[{"id":"gravel","geometry":"box","args":[4,0.15,11],"position":[0,-0.1,0],"color":"#90755f","scale":[1,1,1],"rotation":[0,0,0]}]},
    square: {"pieces":[{"id":"paving","geometry":"box","args":[10,0.15,8],"position":[0,-0.1,0],"color":"#998370","scale":[1,1,1],"rotation":[0,0,0]}]},
    gate: {"pieces":[{"id":"pier-left","geometry":"box","args":[1,3.2,1.1],"position":[-2.4,1.6,0],"color":"#9e8974","scale":[1,1,1],"rotation":[0,0,0]},{"id":"pier-right","geometry":"box","args":[1,3.2,1.1],"position":[2.4,1.6,0],"color":"#9e8974","scale":[1,1,1],"rotation":[0,0,0]},{"id":"lintel","geometry":"box","args":[5.8,0.65,1.1],"position":[0,3.45,0],"color":"#b79a78","scale":[1,1,1],"rotation":[0,0,0]}]},
    tree: {"pieces":[{"id":"trunk","geometry":"box","args":[0.35,2,0.35],"position":[0,1,0],"color":"#493b35","scale":[1,1,1],"rotation":[0,0,0]},{"id":"lower","geometry":"cone","args":[1.15,2.6,6],"position":[0,2.4,0],"color":"#364437","scale":[1,1,1],"rotation":[0,0,0]},{"id":"upper","geometry":"cone","args":[0.8,2.2,6],"position":[0,3.5,0],"color":"#41503f","scale":[1,1,1],"rotation":[0,0,0]}]},
    brazier: {"pieces":[{"id":"plinth","geometry":"box","args":[2,0.4,2],"position":[0,0.2,0],"color":"#bda085","scale":[1,1,1],"rotation":[0,0,0]},{"id":"bowl","geometry":"box","args":[1.45,0.45,1.45],"position":[0,0.65,0],"color":"#6d5345","scale":[1,1,1],"rotation":[0,0,0]},{"id":"outer","geometry":"cone","args":[0.68,1.75,7],"position":[0,1.65,0],"color":"#ff9437","scale":[1,1,1],"rotation":[0,0,0]},{"id":"core","geometry":"cone","args":[0.32,1.06,6],"position":[0.2,1.35,0.34],"color":"#ffe8a2","scale":[1,1,1],"rotation":[0,0,0]}]},
    // Cutaway rooms share a floor height with the approach. Separate jambs leave a real opening.
    room: { pieces: [
      {"id":"floor","geometry":"box","args":[3.6,0.15,4],"position":[0,-0.09,0],"color":"#ad9075","scale":[1,1,1],"rotation":[0,0,0]},
      {"id":"back","geometry":"box","args":[3.6,2.4,0.24],"position":[0,1.2,-1.88],"color":"#987d66","scale":[1,1,1],"rotation":[0,0,0]},
      {"id":"left-wall","geometry":"box","args":[0.24,2.4,4],"position":[-1.68,1.2,0],"color":"#987d66","scale":[1,1,1],"rotation":[0,0,0]},
      {"id":"left-jamb","geometry":"box","args":[0.9,2.4,0.24],"position":[-1.35,1.2,1.88],"color":"#a2876e","scale":[1,1,1],"rotation":[0,0,0]},
      {"id":"right-wall","geometry":"box","args":[0.24,2.4,4],"position":[1.68,1.2,0],"color":"#987d66","scale":[1,1,1],"rotation":[0,0,0]},
      {"id":"right-jamb","geometry":"box","args":[0.9,2.4,0.24],"position":[1.35,1.2,1.88],"color":"#a2876e","scale":[1,1,1],"rotation":[0,0,0]},
      {"id":"lintel","geometry":"box","args":[3.6,0.35,0.24],"position":[0,2.225,1.88],"color":"#c39d72","scale":[1,1,1],"rotation":[0,0,0]},
      {"id":"lamp","geometry":"box","args":[0.34,0.44,0.24],"position":[0.96,1.62,-1.67],"color":"#ffe4a1","scale":[1,1,1],"rotation":[0,0,0]}
    ] },
    lina: {"pieces":[{"id":"coat","geometry":"box","args":[0.58,0.96,0.37],"position":[0,0.56,0],"color":"#866545","scale":[1,1,1],"rotation":[0,0,0]},{"id":"head","geometry":"box","args":[0.36,0.36,0.36],"position":[0,1.21,0],"color":"#c9a58a","scale":[1,1,1],"rotation":[0,0,0]}]},
    tess: {"pieces":[{"id":"coat","geometry":"box","args":[0.58,0.96,0.37],"position":[0,0.56,0],"color":"#8d5944","scale":[1,1,1],"rotation":[0,0,0]},{"id":"head","geometry":"box","args":[0.36,0.36,0.36],"position":[0,1.21,0],"color":"#c9a58a","scale":[1,1,1],"rotation":[0,0,0]}]},
    iven: {"pieces":[{"id":"coat","geometry":"box","args":[0.58,0.96,0.37],"position":[0,0.56,0],"color":"#63717c","scale":[1,1,1],"rotation":[0,0,0]},{"id":"head","geometry":"box","args":[0.36,0.36,0.36],"position":[0,1.21,0],"color":"#c9a58a","scale":[1,1,1],"rotation":[0,0,0]}]}
  },
  stats: [{"key":"capacity","name":"Capacity","base":20}],
  pools: [{"key":"vital","name":"Vital","stat":"capacity"}],
  healthPool: "vital",
  attacks: {"touch":{"damage":1,"range":1,"cooldown":1000}},
  behaviors: {
    "mara-station": {"graph":{"entry":"waiting","states":[{"key":"waiting","intent":{"type":"wait"},"transitions":[]}]},"profile":{"radius":0,"targetKinds":[],"poolKey":"vital"}},
    "oren-station": {"graph":{"entry":"waiting","states":[{"key":"waiting","intent":{"type":"wait"},"transitions":[]}]},"profile":{"radius":0,"targetKinds":[],"poolKey":"vital"}},
    "lina-station": {"graph":{"entry":"waiting","states":[{"key":"waiting","intent":{"type":"wait"},"transitions":[]}]},"profile":{"radius":0,"targetKinds":[],"poolKey":"vital"}},
    "tess-station": {"graph":{"entry":"waiting","states":[{"key":"waiting","intent":{"type":"wait"},"transitions":[]}]},"profile":{"radius":0,"targetKinds":[],"poolKey":"vital"}},
    "iven-station": {"graph":{"entry":"waiting","states":[{"key":"waiting","intent":{"type":"wait"},"transitions":[]}]},"profile":{"radius":0,"targetKinds":[],"poolKey":"vital"}},
    "gate-wait": {
      "graph": {"entry":"waiting","states":[{"key":"waiting","intent":{"type":"wait"},"transitions":[]}]},
      "profile": {"radius":0,"targetKinds":[],"poolKey":"vital"}
    }
  },
  entities: [
    // Leave the centerline open; the single glimmer sits just off the track.
    {"id":"woodland-path","name":"woodland-path","appearance":"path","position":{"x":0,"y":0,"z":0},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-west-near","name":"tree-west-near","appearance":"tree","position":{"x":-3.5,"y":0,"z":10},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-east-near","name":"tree-east-near","appearance":"tree","position":{"x":3.9,"y":0,"z":12},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-west-mid","name":"tree-west-mid","appearance":"tree","position":{"x":-2.6,"y":0,"z":16},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-east-mid","name":"tree-east-mid","appearance":"tree","position":{"x":3.1,"y":0,"z":18},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-west-far","name":"tree-west-far","appearance":"tree","position":{"x":-4,"y":0,"z":23},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-east-far","name":"tree-east-far","appearance":"tree","position":{"x":2.7,"y":0,"z":24},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"kept-glimmer","name":"kept-glimmer","appearance":"kept-glimmer","position":{"x":1.05,"y":0,"z":22},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    // Keep the gate centerline clear and the existing outdoor stations on the square.
    {"id":"mara","name":"Mara","appearance":"mara","position":{"x":-1.7,"y":0,"z":-5.8},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":"mara-station","poolKeys":["vital"]},
    {"id":"oren","name":"Oren","appearance":"oren","position":{"x":2.6,"y":0,"z":-8.2},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":"oren-station","poolKeys":["vital"]},
    {"id":"stranger","name":"the stranger","appearance":"figure","position":{"x":1.5,"y":0,"z":-0.5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":"gate-wait","poolKeys":["vital"]},
    {"id":"west-bench","name":"West bench","appearance":"bench","position":{"x":-3.7,"y":0,"z":-7},"rotation":{"x":0,"y":1.57,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"ground","name":"ground","appearance":"ground","position":{"x":0,"y":0,"z":0},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"dusk-road","name":"dusk-road","appearance":"road","position":{"x":0,"y":0,"z":1},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"village-gate","name":"village-gate","appearance":"gate","position":{"x":0,"y":0,"z":-2},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"village-square","name":"village-square","appearance":"square","position":{"x":0,"y":0,"z":-7},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"great-flame","name":"great-flame","appearance":"brazier","position":{"x":1.3,"y":0,"z":-6.5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    // Keep each station behind its doorway and off the center of the threshold.
    {"id":"lantern-room","name":"lantern-room","appearance":"room","position":{"x":-4,"y":0,"z":-10},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"lina","name":"Lina","appearance":"lina","position":{"x":-3.45,"y":0,"z":-10.65},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":"lina-station","poolKeys":["vital"]},
    {"id":"bake-room","name":"bake-room","appearance":"room","position":{"x":4,"y":0,"z":-10},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tess","name":"Tess","appearance":"tess","position":{"x":4.55,"y":0,"z":-10.65},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":"tess-station","poolKeys":["vital"]},
    {"id":"telling-room","name":"telling-room","appearance":"room","position":{"x":0,"y":0,"z":-13},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"iven","name":"Iven","appearance":"iven","position":{"x":0.55,"y":0,"z":-13.65},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":"iven-station","poolKeys":["vital"]},
    {"id":"tree-1","name":"tree-1","appearance":"tree","position":{"x":-4,"y":0,"z":5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-2","name":"tree-2","appearance":"tree","position":{"x":4,"y":0,"z":5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-3","name":"tree-3","appearance":"tree","position":{"x":-4,"y":0,"z":2},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-4","name":"tree-4","appearance":"tree","position":{"x":5,"y":0,"z":2},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-5","name":"tree-5","appearance":"tree","position":{"x":-6,"y":0,"z":4},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-6","name":"tree-6","appearance":"tree","position":{"x":6,"y":0,"z":6},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-7","name":"tree-7","appearance":"tree","position":{"x":-6,"y":0,"z":0},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]}
  ]
};

/** Ordered depth thresholds and display values; change these to tune the mood. */
export const lightSteps = [
  { fromZ: 7, brightness: 0.94, blue: 0.08 },
  { fromZ: 13, brightness: 0.86, blue: 0.16 },
  { fromZ: 19, brightness: 0.78, blue: 0.24 },
];
/** Editable project metadata and authored scene. */
export const project = {
  "id": "first-light",
  "title": "First Light",
  "intro": "The woods fall behind. Ahead, past the village gate, a warm flame keeps watch over the square.",
  "dialogue": {
    "entity": "stranger",
    "range": 2,
    "tree": {
      "key": "gate-conversation",
      "entry": "greeting",
      "nodes": [
        { "key": "greeting", "speaker": "the stranger", "lines": ["Oh, hello. I think we both came out of the woods tonight."], "choices": [{ "key": "ask", "text": "Were you on the road with me?", "next": "crossing" }] },
        { "key": "crossing", "speaker": "the stranger", "lines": ["I was. Then I stepped into the light, and it took my memories.", "You still remember? I'm glad one of us does."], "terminal": true }
      ]
    }
  },
  // Additional proximity bindings use the same tree shape as the road conversation.
  "ambientPulse": { "entity": "great-flame", "piece": "outer", "scales": [1, 0.97, 0.92, 0.96, 1, 0.98] },
  "dialogues": [
    {"entity":"mara","range":1.5,"tree":{"key":"mara-greeting","entry":"welcome","nodes":[{"key":"welcome","speaker":"Mara","lines":["My gran said the first hearth was just a ring of stones. We have kept it lit ever since.","It has been dipping lately. I stay a little longer when it does."],"terminal":true}]}},
    {"entity":"oren","range":1.5,"tree":{"key":"oren-greeting","entry":"welcome","nodes":[{"key":"welcome","speaker":"Oren","lines":["Were you one of the two on the road? I was setting out a bench when I saw you.","There is room by the hearth for both of you."],"terminal":true}]}},
    {"entity":"lina","range":1.25,"tree":{"key":"lina-greeting","entry":"welcome","nodes":[{"key":"welcome","speaker":"Lina","lines":["I keep a wick ready for every lantern. The first ones were lit from the stones in the square.","The flame has been low lately. I hope it is only the wind."],"terminal":true}]}},
    {"entity":"tess","range":1.25,"tree":{"key":"tess-greeting","entry":"welcome","nodes":[{"key":"welcome","speaker":"Tess","lines":["There is bread on the board. We have shared the first loaf since the village was new.","Were you one of the two who came out of the woods? There is enough for both."],"terminal":true}]}},
    {"entity":"iven","range":1.25,"tree":{"key":"iven-greeting","entry":"welcome","nodes":[{"key":"welcome","speaker":"Iven","lines":["In the old telling, people came out of the woods even before we had a gate.","I used to know how that part went. Sit a while; it might come back."],"terminal":true}]}}
  ],
  "law": {
    "id": "light-and-memory",
    "statement": "Light takes the past; the dark keeps it.",
    "description": "Crossing from the dark into the light costs memories. The woods keep what the light takes."
  }
};

export const scene = {
  version: 1,
  name: "Dusk road",
  spawn: {"x":0,"y":0,"z":4},
  tick: 100,
  stride: 0.28,
  speed: 2.8,
  recipes: {
    // Static pieces use the same recipes as the opening road and rooms.
    "path": {"pieces":[{"id":"shoulder","geometry":"box","args":[2.7,0.15,3],"position":[0,-0.1,8],"color":"#766958","scale":[1,1,1],"rotation":[0,0,0]},{"id":"track","geometry":"box","args":[1.55,0.15,17],"position":[0,-0.1,18],"color":"#605d56","scale":[1,1,1],"rotation":[0,0,0]}]},
    "tree": {"pieces":[{"id":"trunk","geometry":"box","args":[0.34,1.85,0.34],"position":[0,0.78,0],"color":"#515053","scale":[1,1,1],"rotation":[0,0,0]},{"id":"canopy","geometry":"box","args":[2.05,1.65,1.85],"position":[0,2.17,0],"color":"#33474a","scale":[1,1,1],"rotation":[0,0,0]},{"id":"crown","geometry":"box","args":[1.4,0.7,1.25],"position":[0,3.1,0],"color":"#394e51","scale":[1,1,1],"rotation":[0,0,0]}]},
    "kept-glimmer": {"pieces":[{"id":"glimmer","geometry":"box","args":[0.2,0.18,0.19],"position":[0,0.12,0],"color":"#b7d9e4","scale":[1,1,1],"rotation":[0,0,0]}]},
    figure: {"pieces":[{"id":"coat","geometry":"box","args":[0.58,0.96,0.37],"position":[0,0.56,0],"color":"#685a77","scale":[1,1,1],"rotation":[0,0,0]},{"id":"head","geometry":"box","args":[0.36,0.36,0.36],"position":[0,1.21,0],"color":"#c9a58a","scale":[1,1,1],"rotation":[0,0,0]}]},
    mara: {"pieces":[{"id":"coat","geometry":"box","args":[0.58,0.96,0.37],"position":[0,0.56,0],"color":"#8d5348","scale":[1,1,1],"rotation":[0,0,0]},{"id":"head","geometry":"box","args":[0.36,0.36,0.36],"position":[0,1.21,0],"color":"#c9a58a","scale":[1,1,1],"rotation":[0,0,0]}]},
    oren: {"pieces":[{"id":"coat","geometry":"box","args":[0.58,0.96,0.37],"position":[0,0.56,0],"color":"#587064","scale":[1,1,1],"rotation":[0,0,0]},{"id":"head","geometry":"box","args":[0.36,0.36,0.36],"position":[0,1.21,0],"color":"#c9a58a","scale":[1,1,1],"rotation":[0,0,0]}]},
    bench: {"pieces":[{"id":"seat","geometry":"box","args":[1.6,0.18,0.52],"position":[0,0.48,0],"color":"#a1886f","scale":[1,1,1],"rotation":[0,0,0]},{"id":"leg-0","geometry":"box","args":[0.22,0.47,0.4],"position":[-0.56,0.235,0],"color":"#766355","scale":[1,1,1],"rotation":[0,0,0]},{"id":"leg-1","geometry":"box","args":[0.22,0.47,0.4],"position":[0.56,0.235,0],"color":"#766355","scale":[1,1,1],"rotation":[0,0,0]}]},
    ground: {"pieces":[{"id":"earth","geometry":"box","args":[34,0.2,48],"position":[0,-0.25,4],"color":"#393b35","scale":[1,1,1],"rotation":[0,0,0]}]},
    road: {"pieces":[{"id":"gravel","geometry":"box","args":[4,0.15,11],"position":[0,-0.1,0],"color":"#90755f","scale":[1,1,1],"rotation":[0,0,0]}]},
    square: {"pieces":[{"id":"paving","geometry":"box","args":[10,0.15,8],"position":[0,-0.1,0],"color":"#998370","scale":[1,1,1],"rotation":[0,0,0]}]},
    gate: {"pieces":[{"id":"pier-left","geometry":"box","args":[1,3.2,1.1],"position":[-2.4,1.6,0],"color":"#9e8974","scale":[1,1,1],"rotation":[0,0,0]},{"id":"pier-right","geometry":"box","args":[1,3.2,1.1],"position":[2.4,1.6,0],"color":"#9e8974","scale":[1,1,1],"rotation":[0,0,0]},{"id":"lintel","geometry":"box","args":[5.8,0.65,1.1],"position":[0,3.45,0],"color":"#b79a78","scale":[1,1,1],"rotation":[0,0,0]}]},
    tree: {"pieces":[{"id":"trunk","geometry":"box","args":[0.35,2,0.35],"position":[0,1,0],"color":"#493b35","scale":[1,1,1],"rotation":[0,0,0]},{"id":"lower","geometry":"cone","args":[1.15,2.6,6],"position":[0,2.4,0],"color":"#364437","scale":[1,1,1],"rotation":[0,0,0]},{"id":"upper","geometry":"cone","args":[0.8,2.2,6],"position":[0,3.5,0],"color":"#41503f","scale":[1,1,1],"rotation":[0,0,0]}]},
    brazier: {"pieces":[{"id":"plinth","geometry":"box","args":[2,0.4,2],"position":[0,0.2,0],"color":"#bda085","scale":[1,1,1],"rotation":[0,0,0]},{"id":"bowl","geometry":"box","args":[1.45,0.45,1.45],"position":[0,0.65,0],"color":"#6d5345","scale":[1,1,1],"rotation":[0,0,0]},{"id":"outer","geometry":"cone","args":[0.68,1.75,7],"position":[0,1.65,0],"color":"#ff9437","scale":[1,1,1],"rotation":[0,0,0]},{"id":"core","geometry":"cone","args":[0.32,1.06,6],"position":[0.2,1.35,0.34],"color":"#ffe8a2","scale":[1,1,1],"rotation":[0,0,0]}]},
    // Cutaway rooms share a floor height with the approach. Separate jambs leave a real opening.
    room: { pieces: [
      {"id":"floor","geometry":"box","args":[3.6,0.15,4],"position":[0,-0.09,0],"color":"#ad9075","scale":[1,1,1],"rotation":[0,0,0]},
      {"id":"back","geometry":"box","args":[3.6,2.4,0.24],"position":[0,1.2,-1.88],"color":"#987d66","scale":[1,1,1],"rotation":[0,0,0]},
      {"id":"left-wall","geometry":"box","args":[0.24,2.4,4],"position":[-1.68,1.2,0],"color":"#987d66","scale":[1,1,1],"rotation":[0,0,0]},
      {"id":"left-jamb","geometry":"box","args":[0.9,2.4,0.24],"position":[-1.35,1.2,1.88],"color":"#a2876e","scale":[1,1,1],"rotation":[0,0,0]},
      {"id":"right-wall","geometry":"box","args":[0.24,2.4,4],"position":[1.68,1.2,0],"color":"#987d66","scale":[1,1,1],"rotation":[0,0,0]},
      {"id":"right-jamb","geometry":"box","args":[0.9,2.4,0.24],"position":[1.35,1.2,1.88],"color":"#a2876e","scale":[1,1,1],"rotation":[0,0,0]},
      {"id":"lintel","geometry":"box","args":[3.6,0.35,0.24],"position":[0,2.225,1.88],"color":"#c39d72","scale":[1,1,1],"rotation":[0,0,0]},
      {"id":"lamp","geometry":"box","args":[0.34,0.44,0.24],"position":[0.96,1.62,-1.67],"color":"#ffe4a1","scale":[1,1,1],"rotation":[0,0,0]}
    ] },
    lina: {"pieces":[{"id":"coat","geometry":"box","args":[0.58,0.96,0.37],"position":[0,0.56,0],"color":"#866545","scale":[1,1,1],"rotation":[0,0,0]},{"id":"head","geometry":"box","args":[0.36,0.36,0.36],"position":[0,1.21,0],"color":"#c9a58a","scale":[1,1,1],"rotation":[0,0,0]}]},
    tess: {"pieces":[{"id":"coat","geometry":"box","args":[0.58,0.96,0.37],"position":[0,0.56,0],"color":"#8d5944","scale":[1,1,1],"rotation":[0,0,0]},{"id":"head","geometry":"box","args":[0.36,0.36,0.36],"position":[0,1.21,0],"color":"#c9a58a","scale":[1,1,1],"rotation":[0,0,0]}]},
    iven: {"pieces":[{"id":"coat","geometry":"box","args":[0.58,0.96,0.37],"position":[0,0.56,0],"color":"#63717c","scale":[1,1,1],"rotation":[0,0,0]},{"id":"head","geometry":"box","args":[0.36,0.36,0.36],"position":[0,1.21,0],"color":"#c9a58a","scale":[1,1,1],"rotation":[0,0,0]}]}
  },
  stats: [{"key":"capacity","name":"Capacity","base":20}],
  pools: [{"key":"vital","name":"Vital","stat":"capacity"}],
  healthPool: "vital",
  attacks: {"touch":{"damage":1,"range":1,"cooldown":1000}},
  behaviors: {
    "mara-station": {"graph":{"entry":"waiting","states":[{"key":"waiting","intent":{"type":"wait"},"transitions":[]}]},"profile":{"radius":0,"targetKinds":[],"poolKey":"vital"}},
    "oren-station": {"graph":{"entry":"waiting","states":[{"key":"waiting","intent":{"type":"wait"},"transitions":[]}]},"profile":{"radius":0,"targetKinds":[],"poolKey":"vital"}},
    "lina-station": {"graph":{"entry":"waiting","states":[{"key":"waiting","intent":{"type":"wait"},"transitions":[]}]},"profile":{"radius":0,"targetKinds":[],"poolKey":"vital"}},
    "tess-station": {"graph":{"entry":"waiting","states":[{"key":"waiting","intent":{"type":"wait"},"transitions":[]}]},"profile":{"radius":0,"targetKinds":[],"poolKey":"vital"}},
    "iven-station": {"graph":{"entry":"waiting","states":[{"key":"waiting","intent":{"type":"wait"},"transitions":[]}]},"profile":{"radius":0,"targetKinds":[],"poolKey":"vital"}},
    "gate-wait": {
      "graph": {"entry":"waiting","states":[{"key":"waiting","intent":{"type":"wait"},"transitions":[]}]},
      "profile": {"radius":0,"targetKinds":[],"poolKey":"vital"}
    }
  },
  entities: [
    // Leave the centerline open; the single glimmer sits just off the track.
    {"id":"woodland-path","name":"woodland-path","appearance":"path","position":{"x":0,"y":0,"z":0},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-west-near","name":"tree-west-near","appearance":"tree","position":{"x":-3.5,"y":0,"z":10},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-east-near","name":"tree-east-near","appearance":"tree","position":{"x":3.9,"y":0,"z":12},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-west-mid","name":"tree-west-mid","appearance":"tree","position":{"x":-2.6,"y":0,"z":16},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-east-mid","name":"tree-east-mid","appearance":"tree","position":{"x":3.1,"y":0,"z":18},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-west-far","name":"tree-west-far","appearance":"tree","position":{"x":-4,"y":0,"z":23},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-east-far","name":"tree-east-far","appearance":"tree","position":{"x":2.7,"y":0,"z":24},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"kept-glimmer","name":"kept-glimmer","appearance":"kept-glimmer","position":{"x":1.05,"y":0,"z":22},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    // Keep the gate centerline clear and the existing outdoor stations on the square.
    {"id":"mara","name":"Mara","appearance":"mara","position":{"x":-1.7,"y":0,"z":-5.8},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":"mara-station","poolKeys":["vital"]},
    {"id":"oren","name":"Oren","appearance":"oren","position":{"x":2.6,"y":0,"z":-8.2},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":"oren-station","poolKeys":["vital"]},
    {"id":"stranger","name":"the stranger","appearance":"figure","position":{"x":1.5,"y":0,"z":-0.5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":"gate-wait","poolKeys":["vital"]},
    {"id":"west-bench","name":"West bench","appearance":"bench","position":{"x":-3.7,"y":0,"z":-7},"rotation":{"x":0,"y":1.57,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"ground","name":"ground","appearance":"ground","position":{"x":0,"y":0,"z":0},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"dusk-road","name":"dusk-road","appearance":"road","position":{"x":0,"y":0,"z":1},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"village-gate","name":"village-gate","appearance":"gate","position":{"x":0,"y":0,"z":-2},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"village-square","name":"village-square","appearance":"square","position":{"x":0,"y":0,"z":-7},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"great-flame","name":"great-flame","appearance":"brazier","position":{"x":1.3,"y":0,"z":-6.5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    // Keep each station behind its doorway and off the center of the threshold.
    {"id":"lantern-room","name":"lantern-room","appearance":"room","position":{"x":-4,"y":0,"z":-10},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"lina","name":"Lina","appearance":"lina","position":{"x":-3.45,"y":0,"z":-10.65},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":"lina-station","poolKeys":["vital"]},
    {"id":"bake-room","name":"bake-room","appearance":"room","position":{"x":4,"y":0,"z":-10},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tess","name":"Tess","appearance":"tess","position":{"x":4.55,"y":0,"z":-10.65},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":"tess-station","poolKeys":["vital"]},
    {"id":"telling-room","name":"telling-room","appearance":"room","position":{"x":0,"y":0,"z":-13},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"iven","name":"Iven","appearance":"iven","position":{"x":0.55,"y":0,"z":-13.65},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":"iven-station","poolKeys":["vital"]},
    {"id":"tree-1","name":"tree-1","appearance":"tree","position":{"x":-4,"y":0,"z":5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-2","name":"tree-2","appearance":"tree","position":{"x":4,"y":0,"z":5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-3","name":"tree-3","appearance":"tree","position":{"x":-4,"y":0,"z":2},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-4","name":"tree-4","appearance":"tree","position":{"x":5,"y":0,"z":2},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-5","name":"tree-5","appearance":"tree","position":{"x":-6,"y":0,"z":4},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-6","name":"tree-6","appearance":"tree","position":{"x":6,"y":0,"z":6},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-7","name":"tree-7","appearance":"tree","position":{"x":-6,"y":0,"z":0},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]}
  ]
};

/** Ordered depth thresholds and display values; change these to tune the mood. */
export const lightSteps = [
  { fromZ: 7, brightness: 0.94, blue: 0.08 },
  { fromZ: 13, brightness: 0.86, blue: 0.16 },
  { fromZ: 19, brightness: 0.78, blue: 0.24 },
];
