import { describe, expect, it } from "vitest";
import {
  answerKeepsAShutCover,
  extractAskedBeatEntity,
  protectedNamesFromNotes,
  shouldShowOpenSpoilerFence,
  shouldUnwrapSpoilerFence,
  unwrapAskedEntitySpoilerFences,
} from "./unwrapAskedEntitySpoilerFences";

describe("unwrapAskedEntitySpoilerFences", () => {
  it("does not take a place alone for the thing asked about", () => {
    expect(extractAskedBeatEntity("How do I survive in Greenpath?")).toBe("");
    const hidden = "```bonsai-spoiler\nHornet waits in Greenpath.\n```";
    expect(unwrapAskedEntitySpoilerFences(hidden, { question: "How do I survive in Greenpath?", askedEntity: "" })).toBe(hidden);
    expect(extractAskedBeatEntity("How do I beat Hornet in Greenpath?")).toBe("Hornet in Greenpath");
  });

  it("extracts Glyphid Dreadnought from beat phrasing", () => {
    expect(extractAskedBeatEntity("How do I beat Glyphid Dreadnought?")).toBe(
      "Glyphid Dreadnought"
    );
  });

  it("unwraps fence that contains the asked entity", () => {
    const q = "How do I beat Glyphid Dreadnought?";
    const raw = [
      "Here is the plan.",
      "",
      "```bonsai-spoiler",
      "Focus fire Glyphid Dreadnought weak points while kiting.",
      "```",
      "",
      "Pick a branch below.",
    ].join("\n");
    const out = unwrapAskedEntitySpoilerFences(raw, q);
    expect(out).not.toContain("```bonsai-spoiler");
    expect(out).toContain("Focus fire Glyphid Dreadnought weak points while kiting.");
  });

  it("keeps unrelated spoiler fences when AppID is narrative", () => {
    const q = "How do I beat Glyphid Dreadnought?";
    const raw = [
      "```bonsai-spoiler",
      "The true ending is that the dwarf retires.",
      "```",
    ].join("\n");
    expect(unwrapAskedEntitySpoilerFences(raw, { question: q, appId: "1174180" })).toContain(
      "```bonsai-spoiler"
    );
  });

  it("unwraps all fences for known low-spoiler-risk AppIDs", () => {
    const raw = [
      "```bonsai-spoiler",
      "Dodge the charge and focus the crystal.",
      "```",
    ].join("\n");
    const out = unwrapAskedEntitySpoilerFences(raw, { appId: "2321470" });
    expect(out).not.toContain("```bonsai-spoiler");
    expect(out).toContain("Dodge the charge and focus the crystal.");
  });

  it("unwraps all fences when spoiler consent is effective", () => {
    const raw = [
      "```bonsai-spoiler",
      "The true ending is that the dwarf retires.",
      "```",
    ].join("\n");
    const out = unwrapAskedEntitySpoilerFences(raw, {
      question: "Where should I go?",
      appId: "1174180",
      spoilerConsentEffective: true,
    });
    expect(out).not.toContain("```bonsai-spoiler");
    expect(out).toContain("The true ending is that the dwarf retires.");
  });

  it("unwraps all fences for L4D2 low-narrative AppID", () => {
    const raw = [
      "```bonsai-spoiler",
      "Hold the choke point and watch the rear.",
      "```",
    ].join("\n");
    const out = unwrapAskedEntitySpoilerFences(raw, { appId: "550" });
    expect(out).not.toContain("```bonsai-spoiler");
    expect(out).toContain("Hold the choke point and watch the rear.");
  });

  // Gap 1 (plan 54): the screen only ever checked the AppID for a low-narrative title, so an
  // emulator shortcut with no AppID — reachable only by name — kept its boxes shut even though
  // the prompt was told to relax for it.
  it("unwraps all fences for a name-only low-narrative title (no AppID)", () => {
    const raw = [
      "```bonsai-spoiler",
      "Circle-strafe the boss and pop the weak point when it opens.",
      "```",
    ].join("\n");
    const out = unwrapAskedEntitySpoilerFences(raw, {
      appId: "",
      appName: "Doom 64: Retribution",
    });
    expect(out).not.toContain("```bonsai-spoiler");
    expect(out).toContain("Circle-strafe the boss and pop the weak point when it opens.");
  });

  it("keeps fences shut for a name-only story title (no AppID) with no entity named", () => {
    const raw = [
      "```bonsai-spoiler",
      "The Courier's true allegiance is revealed at the dam.",
      "```",
    ].join("\n");
    const out = unwrapAskedEntitySpoilerFences(raw, {
      question: "What should I do next?",
      appId: "",
      appName: "Fallout: New Vegas",
    });
    expect(out).toContain("```bonsai-spoiler");
  });

  // Gap 2 (plan 54): the backend recognises far more ways of naming a boss than the local regex
  // here does ("wheatley fight" names the boss first — the local patterns only read
  // "beat/defeat/kill/fight/survive X" and "tips for X"). When the backend already worked out the
  // named thing, it must win outright so the screen never disagrees with the prompt it was sent.
  it("unwraps a fence mentioning the backend's named entity even when the local regex cannot read the question", () => {
    expect(extractAskedBeatEntity("wheatley fight")).toBe("");
    const raw = [
      "```bonsai-spoiler",
      "Wheatley starts lying the moment you reach the surface.",
      "```",
    ].join("\n");
    const out = unwrapAskedEntitySpoilerFences(raw, {
      question: "wheatley fight",
      askedEntity: "Wheatley",
    });
    expect(out).not.toContain("```bonsai-spoiler");
    expect(out).toContain("Wheatley starts lying the moment you reach the surface.");
  });

  it("leaves a fence shut that does not mention the backend's named entity", () => {
    const raw = [
      "```bonsai-spoiler",
      "The other core reveals its own twist much later.",
      "```",
    ].join("\n");
    const out = unwrapAskedEntitySpoilerFences(raw, {
      question: "wheatley fight",
      askedEntity: "Wheatley",
    });
    expect(out).toContain("```bonsai-spoiler");
  });
});

describe("shouldUnwrapSpoilerFence", () => {
  it("qualifies on consent regardless of fence text", () => {
    expect(
      shouldUnwrapSpoilerFence("```bonsai-spoiler\nThe true ending", {
        spoilerConsentEffective: true,
      })
    ).toBe(true);
  });

  it("qualifies on a low-narrative AppID regardless of fence text", () => {
    expect(
      shouldUnwrapSpoilerFence("```bonsai-spoiler\nDodge the charge", { appId: "2321470" })
    ).toBe(true);
  });

  it("qualifies when the fence mentions the asked entity", () => {
    expect(
      shouldUnwrapSpoilerFence(
        "```bonsai-spoiler\nFocus fire Glyphid Dreadnought weak points",
        { question: "How do I beat Glyphid Dreadnought?" }
      )
    ).toBe(true);
  });

  it("does not qualify on a narrative title with no entity named", () => {
    expect(
      shouldUnwrapSpoilerFence("```bonsai-spoiler\nThe true ending is that the dwarf retires", {
        question: "Where should I go?",
        appId: "1174180",
      })
    ).toBe(false);
  });

  // Gap 1 (plan 54): the mid-stream gate must agree with the closed-fence unwrap above, or a
  // fence that opens once finished would still show the "hidden until complete" chip while it
  // streams in.
  it("qualifies a name-only low-narrative title with no AppID", () => {
    expect(
      shouldUnwrapSpoilerFence("```bonsai-spoiler\nCircle-strafe the boss", {
        appId: "",
        appName: "Doom 64: Retribution",
      })
    ).toBe(true);
  });

  // Gap 2 (plan 54): the mid-stream gate must use the backend's named entity too, or a name-first
  // question would stream with the "hidden until complete" chip and then snap open once finished.
  it("qualifies on the backend's named entity when the local regex cannot read the question", () => {
    expect(
      shouldUnwrapSpoilerFence("```bonsai-spoiler\nWheatley starts lying immediately", {
        question: "wheatley fight",
        askedEntity: "Wheatley",
      })
    ).toBe(true);
  });
});

/*
 * Plan 70 (D112 #7): the screen's own un-hide could open a cover the back end made on purpose.
 * The question only DESCRIBED the boss, the local reading of it ("spell casting boss at the top
 * of the sanctum") shares enough words with a cover that restates the description, and the cover
 * came off with the boss's name inside it.
 */
describe("a cover naming a protected boss the person never typed", () => {
  const question = "in hollow knight how do I beat the spell casting boss at the top of the sanctum";
  const cover = [
    "```bonsai-spoiler",
    "The spell casting boss at the top of the Soul Sanctum is the Soul Master.",
    "```",
  ].join("\n");

  it("stays shut on the question alone: a description is no name", () => {
    expect(unwrapAskedEntitySpoilerFences(cover, { question })).toContain("```bonsai-spoiler");
  });

  it("stays shut once the turn's protected names are known", () => {
    const opts = { question, protectedNames: ["Soul Master", "Soul Tyrant"] };
    expect(unwrapAskedEntitySpoilerFences(cover, opts)).toContain("```bonsai-spoiler");
    expect(shouldUnwrapSpoilerFence(cover, opts)).toBe(false);
  });

  it("stays shut mid-stream too, whatever case the name arrives in", () => {
    expect(
      shouldUnwrapSpoilerFence("```bonsai-spoiler\nThe spell casting boss at the top is the SOUL MASTER", {
        question,
        protectedNames: ["Soul Master"],
      })
    ).toBe(false);
  });

  it("still opens a cover that names only what the person typed", () => {
    const named = "```bonsai-spoiler\nSoul Master teleports between attacks.\n```";
    const out = unwrapAskedEntitySpoilerFences(named, {
      question: "how do I beat soul master",
      askedEntity: "Soul Master",
      protectedNames: ["Soul Tyrant"],
    });
    expect(out).not.toContain("```bonsai-spoiler");
  });

  it("ignores a back-end 'asked about' name the question never contained", () => {
    const out = unwrapAskedEntitySpoilerFences(
      "```bonsai-spoiler\nSoul Master teleports between attacks.\n```",
      { question: "how do I beat the mage boss", askedEntity: "Soul Master" }
    );
    expect(out).toContain("```bonsai-spoiler");
  });

  it("does not take a word that only contains a protected name for that name (Soul Mastery)", () => {
    const out = unwrapAskedEntitySpoilerFences(
      "```bonsai-spoiler\nHornet is easier with Soul Mastery.\n```",
      { question: "how do I beat Hornet", protectedNames: ["Soul Master"] }
    );
    expect(out).not.toContain("```bonsai-spoiler");
  });

  it("keeps covers shut when a no-story game runs but the question names a story game", () => {
    // Plan 77 helper J: Deep Rock Galactic Survivor running, a Hollow Knight question. The
    // running game's "no story" pass must not open Hollow Knight's covers.
    const raw = [
      "```bonsai-spoiler",
      "The Soul Master falls after his second teleport.",
      "```",
    ].join("\n");
    const question =
      "How do I beat the boss in the Soul Sanctum in Hollow Knight, quick tips please";
    const opts = { question, appId: "2321470", appName: "Deep Rock Galactic: Survivor" };
    expect(unwrapAskedEntitySpoilerFences(raw, opts)).toContain("```bonsai-spoiler");
    expect(shouldUnwrapSpoilerFence(raw, opts)).toBe(false);
  });

  it("still opens every cover on a question about the running no-story game", () => {
    const raw = ["```bonsai-spoiler", "Dodge the charge.", "```"].join("\n");
    const opts = {
      question: "how do I dodge enemy projectiles in deep rock survivor",
      appId: "2321470",
      appName: "Deep Rock Galactic: Survivor",
    };
    expect(unwrapAskedEntitySpoilerFences(raw, opts)).not.toContain("```bonsai-spoiler");
  });

  it("explicit consent still opens the cover of a story game named while a no-story game runs", () => {
    const raw = ["```bonsai-spoiler", "The Soul Master falls.", "```"].join("\n");
    const opts = {
      question: "Hollow Knight soul sanctum boss, spoilers are okay",
      appId: "2321470",
      spoilerConsentEffective: true,
    };
    expect(unwrapAskedEntitySpoilerFences(raw, opts)).not.toContain("```bonsai-spoiler");
  });
});

/* Plan 100 lane V: "How much to hide" set to Hide more ("strict") must reach the screen. The back end already
   asks the AI for covers on a no-story game under it; the screen used to open every one of them anyway. */
describe("the 'How much to hide' tier on a game with no story", () => {
  const raw = ["```bonsai-spoiler", "Skip the last turn by cutting the corner at the ramp.", "```"].join("\n");
  const mk64 = {
    question: "in Mario Kart 64 what is the best shortcut on the last track",
    appId: "",
    appName: "Mario Kart 64",
  };
  const shut = (out: string) => out.includes("```bonsai-spoiler");

  it("opens the cover under Default and Hide less, exactly as before", () => {
    for (const spoilerTier of [undefined, null, "default", "open"] as const) {
      expect(shut(unwrapAskedEntitySpoilerFences(raw, { ...mk64, spoilerTier }))).toBe(false);
      expect(shouldUnwrapSpoilerFence(raw, { ...mk64, spoilerTier })).toBe(true);
    }
  });

  it("keeps the cover shut under Hide more", () => {
    expect(shut(unwrapAskedEntitySpoilerFences(raw, { ...mk64, spoilerTier: "strict" }))).toBe(true);
    expect(shouldUnwrapSpoilerFence(raw, { ...mk64, spoilerTier: "strict" })).toBe(false);
  });

  it("keeps it shut under Hide more for a no-story game found by its Steam id too", () => {
    const opts = { question: "how do I dodge", appId: "2321470", appName: "Deep Rock Galactic: Survivor" };
    expect(shut(unwrapAskedEntitySpoilerFences(raw, { ...opts, spoilerTier: "strict" }))).toBe(true);
    expect(shut(unwrapAskedEntitySpoilerFences(raw, { ...opts, spoilerTier: "default" }))).toBe(false);
  });

  it("still opens a cover that names the thing the question asked about, under all three", () => {
    const named = "```bonsai-spoiler\nThe Glyphid Dreadnought falls to weak-point fire.\n```";
    for (const spoilerTier of ["strict", "default", "open"] as const) {
      const opts = { question: "How do I beat Glyphid Dreadnought?", appName: "Mario Kart 64", spoilerTier };
      expect(shut(unwrapAskedEntitySpoilerFences(named, opts))).toBe(false);
      expect(shouldUnwrapSpoilerFence(named, opts)).toBe(true);
    }
  });

  it("still opens every cover when the person said spoilers are fine, even under Hide more", () => {
    const opts = { ...mk64, spoilerConsentEffective: true, spoilerTier: "strict" as const };
    expect(shut(unwrapAskedEntitySpoilerFences(raw, opts))).toBe(false);
    expect(shouldUnwrapSpoilerFence(raw, opts)).toBe(true);
  });

  it("never opens a cover naming a protected note, under all three", () => {
    const protectedRaw = "```bonsai-spoiler\nThe Soul Master teleports twice.\n```";
    for (const spoilerTier of ["strict", "default", "open"] as const) {
      const opts = { ...mk64, protectedNames: ["Soul Master"], spoilerTier };
      expect(shut(unwrapAskedEntitySpoilerFences(protectedRaw, opts))).toBe(true);
      expect(shouldUnwrapSpoilerFence(protectedRaw, opts)).toBe(false);
    }
  });
});

/* Plan 103 S1: the notes line waits for a cover only when the screen really draws one. */
describe("answerKeepsAShutCover", () => {
  const closed = "Plan.\n\n```bonsai-spoiler\nThe Soul Master teleports twice.\n```\n";
  const streaming = "Plan.\n\n```bonsai-spoiler\nThe Soul Master tele";
  const named = { question: "what should i do next", appName: "Hollow Knight" };
  const noStory = { question: "what should i do next", appName: "Brotato" };

  it("is false with covers switched off, or with no fence in the answer", () => {
    expect(answerKeepsAShutCover(closed, false, named)).toBe(false);
    expect(answerKeepsAShutCover("Just advice.", true, named)).toBe(false);
  });

  it("is true for a closed fence the rules leave shut, and for one still arriving", () => {
    expect(answerKeepsAShutCover(closed, true, named)).toBe(true);
    expect(answerKeepsAShutCover(streaming, true, named, true)).toBe(true);
  });

  it("is false when the screen opens the fence itself: a no-story game, the person's consent", () => {
    expect(answerKeepsAShutCover(closed, true, noStory)).toBe(false);
    expect(answerKeepsAShutCover(streaming, true, noStory, true)).toBe(false);
    expect(answerKeepsAShutCover(closed, true, { ...named, spoilerConsentEffective: true })).toBe(false);
  });

  /* The finished bubble never opens a cover with no closing mark (buildAnswerSections.tsx), whatever it names. */
  it("is true in a finished answer for a cover with no closing mark, even one the player asked about", () => {
    const asked = { question: "how do I beat Soul Master", appName: "Hollow Knight" };
    for (const opts of [asked, noStory, { ...named, spoilerConsentEffective: true }]) {
      expect(answerKeepsAShutCover(streaming, true, opts)).toBe(true);
    }
    /* Still being written it is shut as well: the name asked about opens a cover only once its end has come. */
    const naming = streaming.replace("tele", "Soul Master tele");
    expect(answerKeepsAShutCover(naming, true, asked, true)).toBe(true);
    expect(answerKeepsAShutCover(`${naming}ports.\n\`\`\`\n\nHeal`, true, asked, true)).toBe(false);
  });

  it("stays true on a no-story game under Hide more, or when a protected note is named", () => {
    expect(answerKeepsAShutCover(closed, true, { ...noStory, spoilerTier: "strict" })).toBe(true);
    expect(answerKeepsAShutCover(closed, true, { ...noStory, protectedNames: ["Soul Master"] })).toBe(true);
  });
});

/* Seen on the Deck: a paragraph about the False Knight stood open under a question about God of War, because "first"
   of the question was in "the first real fight". */
describe("a cover opens for the name of the thing asked about, never for an ordinary word", () => {
  const FALSE_KNIGHT =
    "The armoured maggot in the Forgotten Crossroads, and the first real fight. He leaps, charges, and slams a mace " +
    "that sends a shockwave along the whole floor; jump the wave rather than backing off. If it goes badly, a wall " +
    "above the left gate becomes breakable after his first rage, and the Vengeful Spirit spell is in the very next " +
    "room, which makes the rematch far easier.";
  const HOLLOW_KNIGHT = { appId: "367520", appName: "Hollow Knight" };
  const opens = (cover: string, question: string, more: object = {}): boolean => {
    const opts = { question, ...HOLLOW_KNIGHT, ...more };
    const fence = `\`\`\`bonsai-spoiler\n${cover}\n\`\`\``;
    const finished = !unwrapAskedEntitySpoilerFences(fence, opts).includes("bonsai-spoiler");
    expect(shouldUnwrapSpoilerFence(fence.slice(0, -4), opts)).toBe(finished); // still arriving: the same
    return finished;
  };

  it("stays shut on the Deck's own question and answer", () => {
    expect(opens(FALSE_KNIGHT, "How do I beat the first troll in God of War?")).toBe(false);
  });

  it("stays shut when the cover ran on over the next one, so its words may be anybody's", () => {
    const opts = { question: "How do I beat Grimthak?" };
    const fence = "```";
    const ranOn = `${fence}bonsai-spoiler\nHe dies.\n- Grimthak is big.\n\n${fence}bonsai-spoiler\nHe falls.\n${fence}\n\nThen rest.`;
    expect(unwrapAskedEntitySpoilerFences(ranOn, opts)).toBe(ranOn);
    expect(answerKeepsAShutCover(ranOn, true, opts)).toBe(true);
    expect(shouldUnwrapSpoilerFence(ranOn, opts)).toBe(false);
    const intoALonger = ranOn.replace(`\n\n${fence}bonsai-spoiler\nHe falls.\n${fence}`, `\n\n${fence}\`bonsai-spoiler\nHe falls.\n${fence}\``);
    expect(intoALonger).not.toBe(ranOn);
    expect(unwrapAskedEntitySpoilerFences(intoALonger, opts)).toBe(intoALonger);
    /* Two covers, each with its own end: only the one that names him opens. */
    const two = `${fence}bonsai-spoiler\nGrimthak is big.\n${fence}\n\n${fence}bonsai-spoiler\nHe falls.\n${fence}`;
    expect(unwrapAskedEntitySpoilerFences(two, opts)).toBe(`Grimthak is big.\n\n${fence}bonsai-spoiler\nHe falls.\n${fence}`);
    /* The person's yes and a game with no story open everything, as before. */
    expect(unwrapAskedEntitySpoilerFences(ranOn, { ...opts, spoilerConsentEffective: true })).not.toBe(ranOn);
  });

  it("stays shut at every letter when its end mark is forgotten or stuck and he is named below it", () => {
    const opts = { question: "How do I beat Grimthak?" };
    const f = "```";
    const own = "Grimthak is big. Hit his leg.";
    const shapes = [
      `${f}bonsai-spoiler\nShe falls.${f}\n\n${own}`,
      `${f}bonsai-spoiler\nShe falls.\n\n${own}`,
      `${f}bonsai-spoiler\nShe falls.\n${own}`,
      `${f}bonsai-spoiler\nShe falls.\n\n${own}\n\n${f}bash\nls\n${f}\n\nDone.`,
      `${f}bonsai-spoiler\nShe falls.${f}\n\n${own}\n\n${f}\nls\n${f}\n\nDone.`,
      `${f}bonsai-spoiler\nShe falls.${f}\n\n${own}\n\n${f}bonsai-spoiler\nHe dies.\n${f}\n\nDone.`,
    ];
    for (const written of shapes) {
      for (let end = f.length; end <= written.length; end++) {
        const live = written.slice(0, end);
        const shown = unwrapAskedEntitySpoilerFences(live, opts, true);
        expect(shown, live).toBe(live);
        expect(shouldShowOpenSpoilerFence(live, opts), live).toBe(false);
      }
    }
    /* Finished, a mark with a word beside it is no end either. */
    expect(unwrapAskedEntitySpoilerFences(shapes[3]!, opts)).toBe(shapes[3]);
  });

  it("opens while the answer goes on, a step after its own end, for a name in its first words", () => {
    const opts = { question: "How do I beat Grimthak?" };
    const cover = "Go.\n\n```bonsai-spoiler\nGrimthak is quick.\n```";
    expect(unwrapAskedEntitySpoilerFences(cover, opts, true)).toBe(cover);
    /* The back end takes "Heal" away again while it may become a name: the line of the end mark alone is enough. */
    expect(unwrapAskedEntitySpoilerFences(`${cover}\n`, opts, true)).toBe("Go.\n\nGrimthak is quick.\n");
    expect(unwrapAskedEntitySpoilerFences(`${cover}\n\nHeal`, opts, true)).toBe("Go.\n\nGrimthak is quick.\n\nHeal");
    expect(unwrapAskedEntitySpoilerFences(cover, opts)).toBe("Go.\n\nGrimthak is quick.");
    /* Named below an empty line only: never by itself. Where the AI forgot the end, that is the answer's own text. */
    const later = "```bonsai-spoiler\nHe is quick.\n\nGrimthak jumps.\n```\n\nHeal.";
    expect(unwrapAskedEntitySpoilerFences(later, opts, true)).toBe(later);
    expect(unwrapAskedEntitySpoilerFences(later, opts)).toBe(later);
    /* Empty lines in front of its first words do not count. */
    expect(unwrapAskedEntitySpoilerFences("```bonsai-spoiler\n\n\nGrimthak jumps.\n\nTwice.\n```", opts)).toContain("Grimthak jumps.\n\nTwice.");
    expect(unwrapAskedEntitySpoilerFences("```bonsai-spoiler\n\n\nGrimthak jumps.\n\nTwice.\n```", opts)).not.toContain("```");
  });

  it("opened, stays a paragraph of its own, so a hidden step right below it is still read as one", () => {
    const opts = { question: "How do I beat Grimthak?" };
    const f = "```";
    const steps = `1. ${f}bonsai-spoiler\n   Grimthak jumps twice.\n${f}\n2. ${f}bonsai-spoiler\n   He dies.\n${f}\n3. Heal.`;
    const shown = unwrapAskedEntitySpoilerFences(steps, opts);
    expect(shown).toContain(`Grimthak jumps twice.\n\n2. ${f}bonsai-spoiler\n   He dies.\n${f}`);
    const alone = `${f}bonsai-spoiler\nGrimthak jumps twice.\n${f}\n10. ${f}bonsai-spoiler\n    He dies.\n    ${f}`;
    expect(unwrapAskedEntitySpoilerFences(alone, opts)).toContain("twice.\n\n10. ");
    /* An empty line that is there already is enough. */
    expect(unwrapAskedEntitySpoilerFences(`${f}bonsai-spoiler\nGrimthak jumps.\n${f}\n\nHeal.`, opts)).toBe("Grimthak jumps.\n\nHeal.");
  });

  it("shows from its first word, end or no end, with the person's yes and in a game with no story", () => {
    const open = "```bonsai-spoiler\nShe falls.";
    expect(shouldShowOpenSpoilerFence(open, { question: "x", spoilerConsentEffective: true })).toBe(true);
    expect(shouldShowOpenSpoilerFence(open, { question: "x", appId: "2321470" })).toBe(true);
    expect(shouldShowOpenSpoilerFence(open, { question: "x", appId: "2321470", protectedNames: ["She"] })).toBe(false);
  });

  it("still opens for a boss asked about by name", () => {
    for (const question of [
      "How do I beat the False Knight?",
      "how do i beat false knight easily",
      "tips for the false knight",
    ]) {
      expect(opens(`The False Knight leaps. ${FALSE_KNIGHT}`, question), question).toBe(true);
    }
    const named = { askedEntity: "False Knight" };
    expect(opens("The False Knight leaps.", "how do I beat the False Knight in Hollow Knight, quick tips", named)).toBe(true);
  });

  it("wants every word of the name, side by side", () => {
    expect(opens("The Knight falls. The floor is false.", "How do I beat the False Knight?")).toBe(false);
    expect(opens("The guard falls.", "How do I kill the Antlion Guard?")).toBe(false);
  });

  it("does not take the running game's own name for the thing asked about", () => {
    expect(opens("In the end of Hollow Knight the seal breaks.", "how do I beat Hollow Knight?")).toBe(false);
  });

  const ORDINARY: [string, string][] = [
    ["the first boss", "The first boss is your father."],
    ["the last boss", "The last boss is the Radiance."],
    ["the final boss", "The final boss is the Radiance."],
    ["the big boss", "The big boss is your brother."],
    ["the next boss", "The next boss is Hornet."],
    ["the second boss", "The second boss is Hornet."],
    ["boss 2", "Boss 2 is Hornet."],
    ["the boss", "He is the last Boss. Then the queen betrays you."],
    ["the boss then", "He is the last Boss. Then the queen betrays you."],
    ["the boss anyway", "He is the last Boss. Anyway, the queen betrays you."],
    ["2", "There are 2 endings."],
    ["100", "At 100 percent the king returns."],
    ["the door", "Behind the door stands your father."],
    ["the big door", "The big door hides your father."],
    ["the gate", "The gate opens when he dies."],
    ["the guy with the sword", "The guy with the sword is your brother."],
    ["the king", "The king is dead."],
    ["the old king", "The old king is dead."],
    ["the queen", "The queen betrays you."],
    ["the knight", "The knight is the vessel."],
    ["the lord", "The lord wakes at the end."],
    ["the master", "The master is your father."],
    ["the guards", "The guards serve your brother."],
    ["the enemy at the end", "At the end the enemy is you."],
    ["the monster in the cave", "The monster in the cave is your sister."],
    ["the last level", "The last level is a dream."],
    ["the first level fast", "The first level returns at the end."],
    ["the final fight", "The final fight is with your father."],
    ["the last part", "In the last part she dies."],
    ["the game", "The game ends with his death."],
    ["this game", "This game ends with his death."],
    ["it", "It ends with his death."],
    ["him", "You must kill him to end it."],
    ["them all", "He kills them all."],
    ["the red one", "The red one is the traitor."],
    ["the fire boss", "The fire boss is your mother."],
    ["the flying enemies", "The flying enemies are the lost children."],
    ["the invisible wall", "The invisible wall hides the true ending."],
    ["the water level", "The water level drowns the city."],
    ["the time limit in the tower", "In the tower time stops and she dies."],
    ["the puzzle at the bottom", "At the bottom the puzzle shows the ending."],
    ["the story", "The story was a lie."],
    ["the end", "The end is a dream."],
    ["everyone in the arena", "Everyone in the arena dies."],
    ["the wizard", "The wizard is the traitor."],
    ["the odds", "Against the odds he lives."],
    ["evil", "Evil wins."],
  ];
  it.each(ORDINARY)("stays shut when only ordinary words match: %s", (asked, cover) => {
    expect(opens(cover, `How do I beat ${asked}?`)).toBe(false);
  });
});

describe("a protected note titled by a name and a place", () => {
  const note = {
    name: "Hornet in Greenpath",
    kind: "boss",
    card: "She lunges.",
    trust_tier: "",
    source_host: "",
    source_license: "",
    domain: "strategy",
    game_title: "Hollow Knight",
    spoiler_protected: true,
  };
  /* The AI wrote the cover itself, and the question holds the place the cover also names. */
  const cover = "```bonsai-spoiler\nIn Greenpath waits Hornet.\n```";
  const question = "how do I beat Greenpath?";

  it("keeps a cover on the name alone shut", () => {
    expect(unwrapAskedEntitySpoilerFences(cover, { question, protectedNames: [note.name] })).not.toContain("```");
    const protectedNames = protectedNamesFromNotes([{ ...note, spoiler_short_name: "Hornet" }]);
    expect(protectedNames).toEqual(["Hornet in Greenpath", "Hornet"]);
    expect(unwrapAskedEntitySpoilerFences(cover, { question, protectedNames })).toBe(cover);
  });
});
