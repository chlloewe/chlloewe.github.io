const detectives = {
  james: {
    name: "James",
    specialty: "The methodical eye",
    description: "Trusts a timeline more than a witness.",
    intro: [
      "I’m James. Poppy and I take the cases that can’t wait until morning.",
      "People round off their stories. I check the clock.",
      "Two files came in tonight. Which one first?"
    ]
  },
  poppy: {
    name: "Poppy",
    specialty: "The instinctive eye",
    description: "Notices what everyone else walks past.",
    intro: [
      "I’m Poppy. James wants to charge extra for rain. In Bramblewick, that’s just rent.",
      "People rehearse stories. They forget which pocket they put the key in.",
      "Two files. Pick one while James puts the kettle on."
    ]
  }
};

const cases = [
  {
    id: "observatory",
    number: "01",
    title: "The Missing Star",
    place: "Vale Observatory",
    briefing: "A silver star is missing. It ships to a collector at dawn. The curator swears she saw it at nine.",
    clues: [
      { id: "window", name: "Rain-streaked window", title: "Undisturbed paint", x: 14, y: 28, w: 23, h: 49, detail: "The streaks are rain. The fresh paint sealing the frame is intact.", james: "Nobody left through here.", poppy: "Looked like pry marks from the doorway." },
      { id: "ledger", name: "Open ledger", title: "The clock repair log", x: 18, y: 68, w: 17, h: 12, detail: "8:40. E. Finch signed out the only clock key. No return signature. In the margin: ‘Loan ends at dawn.’", james: "Check that time against the statements.", poppy: "Someone underlined ‘dawn’ twice." },
      { id: "display", name: "Display cabinet", title: "Blue wool on the latch", x: 53, y: 66, w: 29, h: 48, detail: "Navy wool is caught in the latch. From the doorway, the globe reflects a flash shaped like the missing star.", james: "Try looking from the doorway.", poppy: "I’d have sworn it was still there." },
      { id: "clock", name: "Brass clock", title: "A silver glint", puzzle: "star", x: 79, y: 31, w: 11, h: 34, detail: "The nick behind the clock glass matches the one on the star in the catalog.", james: "Same nick. Same star.", poppy: "You can hide a star. Harder to hide its bite mark." },
      { id: "door", name: "Service door", title: "The caretaker’s statement", x: 94, y: 54, w: 12, h: 62, detail: "The caretaker’s notes list Mara in velvet, Iona in cotton, and Finch in navy wool.", james: "Three people, three fabrics.", poppy: "Someone here pays attention to sleeves." }
    ],
    suspects: ["mara", "iona", "elias"],
    areas: [
      { id: "window", name: "Window alcove", x: 19, y: 14, portrait: [25, 15] },
      { id: "ledger", name: "Writing desk", x: 18, y: 62, portrait: [29, 75] },
      { id: "display", name: "Main display", x: 50, y: 43, portrait: [50, 42] },
      { id: "clock", name: "Clock wall", x: 84, y: 23, portrait: [78, 20] },
      { id: "door", name: "Service exit", x: 83, y: 85, portrait: [77, 83] }
    ],
    answer: 2,
    proof: [["ledger", "finch-key"], ["display", "mara-cabinet", "finch-cuff", "finch-thread"], ["clock"]],
    recovery: {
      places: ["Behind the brass clock glass", "In the service alcove", "Behind the globe in the display"],
      areas: ["clock", "door", "display"],
      answer: 0,
      hint: "Which spot holds something with a physical mark?"
    },
    suspectHint: "Who can you place by the cabinet?",
    proofHint: "Show access, contact with the display, and a trace of the star.",
    solution: "Finch snagged his cuff on the latch and hid the star in the clock. His mother made it and never got credit. Iona agreed to name her in the catalog before returning the star.",
    ending: {
      opening: "Finch. I know what you put behind the clock glass.",
      choices: [
        { line: "Tell me about your mother.", response: "She worked nights polishing every point. They put Vale’s name on it. Hers never made the card." },
        { line: "You only wanted to delay the sale?", response: "One more morning. Long enough for somebody to ask who made it." },
        { line: "Give me the key. I’ll talk to Iona.", response: "Here. If you change the label, her name was Ada Finch." }
      ]
    }
  },
  {
    id: "theatre",
    number: "02",
    title: "The Last Encore",
    place: "Orpheum Theatre",
    briefing: "It’s the Orpheum’s last show. The opening music box is gone, the cue is torn down, and a replacement record is ready.",
    clues: [
      { id: "mirror", name: "Dressing table", title: "The cue sheet", x: 17, y: 69, w: 15, h: 12, detail: "I. Shaw signed out the balcony hatch key. Every other copy was checked in.", james: "Only one key is still out.", poppy: "They tore down the cue and missed the register." },
      { id: "case", name: "Open leather case", title: "Rose-colored wax", x: 48, y: 59, w: 22, h: 32, detail: "Sticky rose wax with gold flecks is smeared inside the case.", james: "That mark is fresh. We can check what left it.", poppy: "Still sticky. That was recent." },
      { id: "coat", name: "Burgundy coat", title: "The understudy’s glove", x: 73, y: 46, w: 13, h: 47, detail: "The coat tag says I. Shaw. A glove in its pocket has sticky rose wax and gold flecks.", james: "Same color, same gold flecks. Someone handled both.", poppy: "Looks like that glove went away in a hurry." },
      { id: "petals", name: "Fallen rose petals", title: "The florist’s delivery", x: 78, y: 84, w: 16, h: 16, detail: "Gold glitter flakes off the petals. The porter signed for the wreath at the door and carried it inside.", james: "Red and gold again. This one’s dry.", poppy: "The petals tell us where the wreath went." },
      { id: "stairs", name: "Balcony stairs", title: "A melody overhead", puzzle: "tune", x: 94, y: 43, w: 12, h: 53, detail: "The tune above the hatch has the music box’s telltale repeat. The record downstairs is silent.", james: "Same tune. Same stuck note.", poppy: "There you are. The record could never do that." }
    ],
    suspects: ["ren", "iris", "nell"],
    areas: [
      { id: "mirror", name: "Dressing station", x: 17, y: 52, portrait: [22, 32] },
      { id: "case", name: "Prop trunk", x: 46, y: 54, portrait: [50, 50] },
      { id: "coat", name: "Costume rack", x: 70, y: 33, portrait: [25, 71] },
      { id: "petals", name: "Wings", x: 67, y: 70, portrait: [73, 76] },
      { id: "stairs", name: "Balcony stairs", x: 89, y: 38, portrait: [84, 29] }
    ],
    answer: 1,
    proof: [["mirror", "nell-key", "iris-key"], ["coat", "ren-wax", "iris-glove"], ["stairs", "nell-melody"]],
    recovery: {
      places: ["Inside the prop trunk", "Under the dressing table", "Beyond the balcony hatch"],
      areas: ["case", "mirror", "stairs"],
      answer: 2,
      hint: "Which way did the sound come from?"
    },
    suspectHint: "Who handled the box after rehearsal?",
    proofHint: "Show access, contact with the box, and a trace of its location.",
    solution: "Iris hid the box beyond the balcony hatch. She wanted someone to notice her last live cue had been cut. The box’s sticking note gave it away. Nell let Iris play it herself.",
    ending: {
      opening: "Iris. I heard your cue from behind the balcony hatch.",
      choices: [
        { line: "What did that cue mean to you?", response: "Four notes. Whole room goes quiet. For once, those few seconds are yours." },
        { line: "Were you trying to stop the show?", response: "Just hold it a minute. Long enough for someone to notice what they’d cut." },
        { line: "Come on. Ask Nell for your cue back.", response: "You’ll come with me? Okay. But I’m playing the stuck note and all." }
      ]
    }
  }
];
