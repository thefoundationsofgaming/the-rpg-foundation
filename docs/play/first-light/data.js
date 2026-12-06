/** Editable project metadata and authored scene. */
export const project = {
  "id": "first-light",
  "title": "First Light",
  "intro": "The woods fall behind. Ahead, past the village gate, a warm flame keeps watch over the square.",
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
    ground: {"pieces":[{"id":"earth","geometry":"box","args":[34,0.2,40],"position":[0,-0.25,0],"color":"#393b35","scale":[1,1,1],"rotation":[0,0,0]}]},
    road: {"pieces":[{"id":"gravel","geometry":"box","args":[4,0.15,11],"position":[0,-0.1,0],"color":"#90755f","scale":[1,1,1],"rotation":[0,0,0]}]},
    square: {"pieces":[{"id":"paving","geometry":"box","args":[10,0.15,8],"position":[0,-0.1,0],"color":"#998370","scale":[1,1,1],"rotation":[0,0,0]}]},
    gate: {"pieces":[{"id":"pier-left","geometry":"box","args":[1,3.2,1.1],"position":[-2.4,1.6,0],"color":"#9e8974","scale":[1,1,1],"rotation":[0,0,0]},{"id":"pier-right","geometry":"box","args":[1,3.2,1.1],"position":[2.4,1.6,0],"color":"#9e8974","scale":[1,1,1],"rotation":[0,0,0]},{"id":"lintel","geometry":"box","args":[5.8,0.65,1.1],"position":[0,3.45,0],"color":"#b79a78","scale":[1,1,1],"rotation":[0,0,0]}]},
    tree: {"pieces":[{"id":"trunk","geometry":"box","args":[0.35,2,0.35],"position":[0,1,0],"color":"#493b35","scale":[1,1,1],"rotation":[0,0,0]},{"id":"lower","geometry":"cone","args":[1.15,2.6,6],"position":[0,2.4,0],"color":"#364437","scale":[1,1,1],"rotation":[0,0,0]},{"id":"upper","geometry":"cone","args":[0.8,2.2,6],"position":[0,3.5,0],"color":"#41503f","scale":[1,1,1],"rotation":[0,0,0]}]},
    brazier: {"pieces":[{"id":"plinth","geometry":"box","args":[2,0.4,2],"position":[0,0.2,0],"color":"#bda085","scale":[1,1,1],"rotation":[0,0,0]},{"id":"bowl","geometry":"box","args":[1.45,0.45,1.45],"position":[0,0.65,0],"color":"#6d5345","scale":[1,1,1],"rotation":[0,0,0]},{"id":"outer","geometry":"cone","args":[0.68,1.75,7],"position":[0,1.65,0],"color":"#ff9437","scale":[1,1,1],"rotation":[0,0,0]},{"id":"core","geometry":"cone","args":[0.32,1.06,6],"position":[0.2,1.35,0.34],"color":"#ffe8a2","scale":[1,1,1],"rotation":[0,0,0]}]},
    house: {"pieces":[{"id":"walls","geometry":"box","args":[3,2.2,3],"position":[0,1.1,0],"color":"#a88466","scale":[1,1,1],"rotation":[0,0,0]},{"id":"roof","geometry":"cone","args":[2.55,1.55,4],"position":[0,2.95,0],"color":"#684941","scale":[1,1,1],"rotation":[0,0,0]}]}
  },
  stats: [{"key":"capacity","name":"Capacity","base":20}],
  pools: [{"key":"vital","name":"Vital","stat":"capacity"}],
  healthPool: "vital",
  attacks: {"touch":{"damage":1,"range":1,"cooldown":1000}},
  behaviors: {},
  entities: [
    {"id":"ground","name":"ground","appearance":"ground","position":{"x":0,"y":0,"z":0},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"dusk-road","name":"dusk-road","appearance":"road","position":{"x":0,"y":0,"z":1},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"village-gate","name":"village-gate","appearance":"gate","position":{"x":0,"y":0,"z":-2},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"village-square","name":"village-square","appearance":"square","position":{"x":0,"y":0,"z":-7},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"great-flame","name":"great-flame","appearance":"brazier","position":{"x":1.3,"y":0,"z":-6.5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"west-house","name":"west-house","appearance":"house","position":{"x":-4,"y":0,"z":-9},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"east-house","name":"east-house","appearance":"house","position":{"x":4,"y":0,"z":-9},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-1","name":"tree-1","appearance":"tree","position":{"x":-4,"y":0,"z":5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-2","name":"tree-2","appearance":"tree","position":{"x":4,"y":0,"z":5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-3","name":"tree-3","appearance":"tree","position":{"x":-4,"y":0,"z":2},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-4","name":"tree-4","appearance":"tree","position":{"x":5,"y":0,"z":2},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-5","name":"tree-5","appearance":"tree","position":{"x":-6,"y":0,"z":4},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-6","name":"tree-6","appearance":"tree","position":{"x":6,"y":0,"z":6},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
    {"id":"tree-7","name":"tree-7","appearance":"tree","position":{"x":-6,"y":0,"z":0},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]}
  ]
};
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
                                                                                                    figure: {"pieces":[{"id":"coat","geometry":"box","args":[0.58,0.96,0.37],"position":[0,0.56,0],"color":"#685a77","scale":[1,1,1],"rotation":[0,0,0]},{"id":"head","geometry":"box","args":[0.36,0.36,0.36],"position":[0,1.21,0],"color":"#c9a58a","scale":[1,1,1],"rotation":[0,0,0]}]},
                                                                                                        ground: {"pieces":[{"id":"earth","geometry":"box","args":[34,0.2,40],"position":[0,-0.25,0],"color":"#393b35","scale":[1,1,1],"rotation":[0,0,0]}]},
                                                                                                            road: {"pieces":[{"id":"gravel","geometry":"box","args":[4,0.15,11],"position":[0,-0.1,0],"color":"#90755f","scale":[1,1,1],"rotation":[0,0,0]}]},
                                                                                                                square: {"pieces":[{"id":"paving","geometry":"box","args":[10,0.15,8],"position":[0,-0.1,0],"color":"#998370","scale":[1,1,1],"rotation":[0,0,0]}]},
                                                                                                                    gate: {"pieces":[{"id":"pier-left","geometry":"box","args":[1,3.2,1.1],"position":[-2.4,1.6,0],"color":"#9e8974","scale":[1,1,1],"rotation":[0,0,0]},{"id":"pier-right","geometry":"box","args":[1,3.2,1.1],"position":[2.4,1.6,0],"color":"#9e8974","scale":[1,1,1],"rotation":[0,0,0]},{"id":"lintel","geometry":"box","args":[5.8,0.65,1.1],"position":[0,3.45,0],"color":"#b79a78","scale":[1,1,1],"rotation":[0,0,0]}]},
                                                                                                                        tree: {"pieces":[{"id":"trunk","geometry":"box","args":[0.35,2,0.35],"position":[0,1,0],"color":"#493b35","scale":[1,1,1],"rotation":[0,0,0]},{"id":"lower","geometry":"cone","args":[1.15,2.6,6],"position":[0,2.4,0],"color":"#364437","scale":[1,1,1],"rotation":[0,0,0]},{"id":"upper","geometry":"cone","args":[0.8,2.2,6],"position":[0,3.5,0],"color":"#41503f","scale":[1,1,1],"rotation":[0,0,0]}]},
                                                                                                                            brazier: {"pieces":[{"id":"plinth","geometry":"box","args":[2,0.4,2],"position":[0,0.2,0],"color":"#bda085","scale":[1,1,1],"rotation":[0,0,0]},{"id":"bowl","geometry":"box","args":[1.45,0.45,1.45],"position":[0,0.65,0],"color":"#6d5345","scale":[1,1,1],"rotation":[0,0,0]},{"id":"outer","geometry":"cone","args":[0.68,1.75,7],"position":[0,1.65,0],"color":"#ff9437","scale":[1,1,1],"rotation":[0,0,0]},{"id":"core","geometry":"cone","args":[0.32,1.06,6],"position":[0.2,1.35,0.34],"color":"#ffe8a2","scale":[1,1,1],"rotation":[0,0,0]}]},
                                                                                                                                house: {"pieces":[{"id":"walls","geometry":"box","args":[3,2.2,3],"position":[0,1.1,0],"color":"#a88466","scale":[1,1,1],"rotation":[0,0,0]},{"id":"roof","geometry":"cone","args":[2.55,1.55,4],"position":[0,2.95,0],"color":"#684941","scale":[1,1,1],"rotation":[0,0,0]}]}
                                                                                                                                  },
                                                                                                                                    stats: [{"key":"capacity","name":"Capacity","base":20}],
                                                                                                                                      pools: [{"key":"vital","name":"Vital","stat":"capacity"}],
                                                                                                                                        healthPool: "vital",
                                                                                                                                          attacks: {"touch":{"damage":1,"range":1,"cooldown":1000}},
                                                                                                                                            behaviors: {
                                                                                                                                                "gate-wait": {
                                                                                                                                                      "graph": {"entry":"waiting","states":[{"key":"waiting","intent":{"type":"wait"},"transitions":[]}]},
                                                                                                                                                            "profile": {"radius":0,"targetKinds":[],"poolKey":"vital"}
                                                                                                                                                                }
                                                                                                                                                                  },
                                                                                                                                                                    entities: [
                                                                                                                                                                        {"id":"stranger","name":"the stranger","appearance":"figure","position":{"x":1.5,"y":0,"z":-0.5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":"gate-wait","poolKeys":["vital"]},
                                                                                                                                                                            {"id":"ground","name":"ground","appearance":"ground","position":{"x":0,"y":0,"z":0},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
                                                                                                                                                                                {"id":"dusk-road","name":"dusk-road","appearance":"road","position":{"x":0,"y":0,"z":1},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
                                                                                                                                                                                    {"id":"village-gate","name":"village-gate","appearance":"gate","position":{"x":0,"y":0,"z":-2},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
                                                                                                                                                                                        {"id":"village-square","name":"village-square","appearance":"square","position":{"x":0,"y":0,"z":-7},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
                                                                                                                                                                                            {"id":"great-flame","name":"great-flame","appearance":"brazier","position":{"x":1.3,"y":0,"z":-6.5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
                                                                                                                                                                                                {"id":"west-house","name":"west-house","appearance":"house","position":{"x":-4,"y":0,"z":-9},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
                                                                                                                                                                                                    {"id":"east-house","name":"east-house","appearance":"house","position":{"x":4,"y":0,"z":-9},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
                                                                                                                                                                                                        {"id":"tree-1","name":"tree-1","appearance":"tree","position":{"x":-4,"y":0,"z":5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
                                                                                                                                                                                                            {"id":"tree-2","name":"tree-2","appearance":"tree","position":{"x":4,"y":0,"z":5},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
                                                                                                                                                                                                                {"id":"tree-3","name":"tree-3","appearance":"tree","position":{"x":-4,"y":0,"z":2},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
                                                                                                                                                                                                                    {"id":"tree-4","name":"tree-4","appearance":"tree","position":{"x":5,"y":0,"z":2},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
                                                                                                                                                                                                                        {"id":"tree-5","name":"tree-5","appearance":"tree","position":{"x":-6,"y":0,"z":4},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
                                                                                                                                                                                                                            {"id":"tree-6","name":"tree-6","appearance":"tree","position":{"x":6,"y":0,"z":6},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]},
                                                                                                                                                                                                                                {"id":"tree-7","name":"tree-7","appearance":"tree","position":{"x":-6,"y":0,"z":0},"rotation":{"x":0,"y":0,"z":0},"speed":1,"behavior":null,"poolKeys":[]}
                                                                                                                                                                                                                                  ]
                                                                                                                                                                                                                                  };
                                                                                                                                                                                                                                   */