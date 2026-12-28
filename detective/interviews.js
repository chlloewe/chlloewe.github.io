const suspects = {
  mara: {
    name: "Mara Vale",
    role: "Observatory donor",
    description: "Her family owns the star. She arranged the last tour.",
    opening: "The star leaves at dawn. I’d rather my guests see it than an empty cabinet.",
    rounds: [
      {
        prompt: "Ask Mara about the tour.",
        choices: [
          { line: "What did you see when you came in?", response: "At nine, Finch was bent over the latch in his navy jacket. Said it was sticking.", clue: { id: "mara-cabinet", title: "Mara saw Finch at the latch" } },
          { line: "Why does the star have to leave tomorrow?", response: "My family sold it to a collector. Iona tried to stop the sale." },
          { line: "You arranged this for publicity, didn’t you?", response: "Then where’s the press?" }
        ]
      },
      {
        prompt: "Ask a follow-up.",
        choices: [
          { line: "How would I recognize the real star?", response: "Look for a nick on one point. My father dropped it. You can see the mark in the catalog.", clue: { id: "mara-nick", title: "A nick in the silver star" } },
          { line: "Have you ever used that telescope?", response: "Once. Mostly I remember the cold." },
          { line: "Can I cancel the tour for you?", response: "I’ll stall them. You find the star." }
        ]
      }
    ]
  },
  iona: {
    name: "Iona Bell",
    role: "Curator",
    description: "The curator who reported the star missing.",
    opening: "The star was there at nine. I wrote it down.",
    rounds: [
      {
        prompt: "Test Iona’s account.",
        choices: [
          { line: "Where were you standing?", response: "In the doorway. I saw a flash from the globe. I may have mistaken it for the star.", clue: { id: "iona-reflection", title: "The curator’s sighting was a reflection" } },
          { line: "What would happen if no one found it before dawn?", response: "The transfer stops. I want the star to stay. I know how that sounds." },
          { line: "Are you always this careless?", response: "Nineteen years here. Ask me a real question." }
        ]
      },
      {
        prompt: "Ask a follow-up.",
        choices: [
          { line: "Could someone have slipped out of the window?", response: "The painters sealed it shut this afternoon. The caretaker has their invoice.", clue: { id: "iona-window", title: "Fresh paint sealed the window" } },
          { line: "Is the observatory warm enough in winter?", response: "Bring a coat and you’ll be fine." },
          { line: "What will you do after the tour?", response: "Write the report, I imagine." }
        ]
      }
    ]
  },
  elias: {
    name: "Elias Finch",
    role: "Clock technician",
    description: "Serviced the observatory clock alone.",
    opening: "I fixed the clock. Packed my tools. Never went near the exhibit.",
    rounds: [
      {
        prompt: "Ask about the repair.",
        choices: [
          { line: "Who can open the clock glass?", response: "Just me. One key. It’s still on my ring.", clue: { id: "finch-key", title: "Finch held the only clock key" } },
          { line: "How long have you been fixing clocks?", response: "Eleven years. Longer if you count my mother’s alarm." },
          { line: "Why should I trust your story?", response: "Check the service ledger." }
        ]
      },
      {
        prompt: "A thread hangs from his cuff.",
        choices: [
          { line: "Where did you snag your cuff?", response: "The display latch, maybe. I leaned on the cabinet when I packed up.", clue: { id: "finch-cuff", title: "Finch admitted catching his cuff" } },
          { line: "Do they make you wear a uniform?", response: "No. I just need the pockets." },
          { line: "Who made the star?", response: "Vale’s on the plaque. That tells you who paid for it." }
        ],
        followUp: {
          requires: ["display"],
          line: "You said you kept away. Is this your thread?",
          response: "It’s mine. I wanted one last look at my mother’s work. You won’t find her name on the plaque.",
          clue: { id: "finch-thread", title: "Finch changed his account of the latch" }
        }
      }
    ]
  },
  ren: {
    name: "Ren Mercer",
    role: "Florist",
    description: "Delivered the farewell wreath to the stage door.",
    opening: "I brought the wreath at noon. I’m still waiting on the ribbon receipt.",
    rounds: [
      {
        prompt: "Ask about the delivery.",
        choices: [
          { line: "Who carried the wreath inside?", response: "The porter. I waited at the door. I could see the dressing table from there.", clue: { id: "ren-door", title: "The porter can confirm Ren’s alibi" } },
          { line: "What’s on the rose petals?", response: "Dry glitter. Shake the ribbon and it falls right off." },
          { line: "Could you wait by the door?", response: "Of course. I’ll wait by the door." }
        ]
      },
      {
        prompt: "What else might Ren have seen?",
        choices: [
          { line: "Who did you see with the box?", response: "Iris lifted it from the case. Her glove had pink wax on it. I thought it was for the cue.", clue: { id: "ren-wax", title: "Ren saw Iris lift the music box" } },
          { line: "Was the dressing mirror already lit?", response: "Yes. First backstage light every day." },
          { line: "Do you go to many shows here?", response: "Dress rehearsals. Those are free." }
        ]
      }
    ]
  },
  iris: {
    name: "Iris Shaw",
    role: "Understudy",
    description: "An understudy waiting for one last live cue.",
    opening: "That was my cue. Now it’s a record. I haven’t touched the box since rehearsal.",
    rounds: [
      {
        prompt: "Ask about the minutes before curtain.",
        choices: [
          { line: "What were you doing before your cue?", response: "Writing a goodbye note. It’s the one sealed with rose wax.", clue: { id: "iris-wax", title: "Iris used rose sealing wax" } },
          { line: "Were you hoping the lead would miss the show?", response: "No. We’ve worked on this together for months." },
          { line: "What’s your favorite scene?", response: "Before the overture. Anything could happen." }
        ]
      },
      {
        prompt: "Trace Iris’s route.",
        choices: [
          { line: "Where did you go after you finished the note?", response: "Up to the balcony. I signed out the hatch key. I needed somewhere quiet.", clue: { id: "iris-key", title: "Iris took the hatch key upstairs" } },
          { line: "Do you normally wait in the left wing?", response: "The right. Nell marks it in chalk." },
          { line: "Who wanted to use a recording?", response: "Nell. She said the box sticks. Did she have to cut my only cue?" }
        ],
        followUp: {
          requires: ["case", "coat"],
          line: "Why is the same fresh wax on your glove and the case?",
          response: "I sealed the note after rehearsal. Fine, I touched the lining. It was my last show, too.",
          clue: { id: "iris-glove", title: "Iris admitted handling the case after rehearsal" }
        }
      }
    ]
  },
  nell: {
    name: "Nell Price",
    role: "Stage manager",
    description: "Runs the cues and signs out keys.",
    opening: "Ten minutes to curtain. What do you need?",
    rounds: [
      {
        prompt: "Ask what Nell controls.",
        choices: [
          { line: "Who signed out the balcony hatch key?", response: "Iris. It’s the only copy out tonight. I locked the others in my desk.", clue: { id: "nell-key", title: "Nell confirmed Iris had balcony access" } },
          { line: "How do you signal the actors to come on?", response: "One bell. Twice means you’re late." },
          { line: "Can you postpone the performance?", response: "The audience is seated. We’re going on." }
        ]
      },
      {
        prompt: "Ask a follow-up.",
        choices: [
          { line: "When did you last hear the music box play?", response: "Above the stairs, a minute ago. Four notes, then that little hitch at the end.", clue: { id: "nell-melody", title: "Nell heard the tune above the stairs" } },
          { line: "Why is there a replacement record waiting?", response: "The box sticks on the last note. I wanted a clean opening. Iris said I cut her only cue." },
          { line: "Who’s responsible for the costumes?", response: "Wardrobe. She left hours ago." }
        ]
      }
    ]
  }
};

function roundExchanges(id, roundIndex) {
  const round = suspects[id].rounds[roundIndex];
  const choices = round.followUp ? [...round.choices, round.followUp] : round.choices;
  return choices.map((choice, index) => ({ ...choice, personId: id, key: `${id}:${roundIndex}:${index}` }));
}

function allExchanges(file) {
  return file.suspects.flatMap(id => suspects[id].rounds.flatMap((_, index) => roundExchanges(id, index)));
}

function interviewClues(file) {
  return allExchanges(file).filter(exchange => exchange.clue).map(exchange => ({
    ...exchange.clue,
    detail: exchange.response,
    source: suspects[exchange.personId].name
  }));
}
