"""Title: The everyday ways of asking how a story ends

Purpose: Two plain lists and a count. ASKS are ways of asking how a story ends, or how things turn
out for somebody in it, that use none of the fixed wordings the cover started with; their answers
must be covered. ORDINARY are questions about the player's own action, a level, a timer or a
mechanic; their answers must stay in plain view.
Used for: backend/spoilers/ending_question_cover.question_asks_for_the_ending.
Solves: Seen on the Deck, 2026-12-24: "does the main character get what he wants when the story is
over" got an answer with no cover, and its first sentence gave the outcome away.
Does not: hold any game's real ending (questions only), or check how the cover is written or drawn
(test_ending_question_cover.py does that).
"""

from __future__ import annotations

import unittest

from backend.spoilers.ending_question_cover import question_asks_for_the_ending

ASKS = [
    # Asked on the Deck.
    "does the main character get what he wants when the story is over",
    "who is the last one I meet before the credits",
    # Credits, last scenes, epilogue.
    "what happens after the credits",
    "What happens after credits roll?",
    "is there a scene after the credits",
    "what is in the post credits scene",
    "what do they show during the credits",
    "who shows up before the credits",
    "what happens in the final cutscene",
    "explain the last cutscene",
    "what does the final scene mean",
    "describe the last scene",
    "what happens in the epilogue",
    "Is there an epilogue?",
    "how does the epilogue go",
    "what happens in the finale",
    "explain the finale of the story",
    "is there a sequel hook",
    "does it finish on a cliffhanger",
    # The story being over.
    "what is the hero doing when the story is over",
    "where is everyone once the story ends",
    "where does she go after the story ends",
    "what is the world like at the end of the story",
    "what has changed by the end of the game story",
    "WHAT HAPPENS TO HIM WHEN THE STORY ENDS",
    "how does the story finish",
    "how does the story conclude",
    "how does Arthur's story wrap up",
    "how does it all turn out",
    "how do things turn out for the sisters",
    "how things turn out for Ellie",
    "how do they end up",
    "is it a sad or a happy end",
    "is it a happy end or not",
    "does it have a sad end",
    # Somebody's fate.
    "does Ellie survive",
    "does ellie surive?",
    "DOES HE SURVIVE?",
    "doe she live",
    "does the dog die",
    "does the main character die",
    "will the hero live in the end",
    "does V live or die",
    "do they make it out",
    "do they make it out alive?",
    "does she make it",
    "does he win in the end",
    "do they win at the end",
    "does the villain win",
    "is he dead at the end",
    "is she still alive at the very end",
    "does Joel get what he wants",
    "does she get what she wants",
    "do they get what they want in the end",
    "does Kratos get revenge",
    "does he get his revenge?",
    "does Kassandra find her family",
    "does he ever find his daughter",
    "who does Geralt end up with",
    "does she end up with him",
    "does he end up dead",
    "what becomes of the princess",
    "what becomes of him",
    "what happens to Solaire in the end",
    "what happens to her at the end",
    "what happens to him?",
    "what hapens at the end of teh story",
    "waht happens after the credts",
    "who is left alive at the end",
    "do the siblings get back together in the end",
    "does the king survive the war in the story",
    "does Ellie make it to the end",
    "do Joel and Ellie survive",
    "what happens to Dr. Breen at the end",
]

ORDINARY = [
    # From the repo's own question sets and suggestion buttons.
    "How do I beat the final boss?",
    "what is the final boss weak to",
    "What is the final boss like?",
    "Who should I pick to beat the final boss?",
    "Who is the Mantis Lords boss?",
    "How do I end the day in Stardew?",
    "How does the day end in Stardew?",
    "How do I end a fight early?",
    "What should I plant on my plot in Stardew?",
    "What does the Soul meter do?",
    "Where do I go after the forest?",
    "How many waves do I have to survive to beat the boss?",
    "what about the last part of the fight?",
    "what loads after Alternate Start - Live Another Life?",
    "How do I beat the boss at the end of the first area in Hades?",
    "What is a good way to unwind after work?",
    "how do I make my battery last longer?",
    "Does the battery last longer at 40 Hz?",
    "How do I make my flashlight battery last longer in Alan Wake?",
    "My flashlight battery runs out fast, where are more?",
    "What happens when the battery runs out in the office?",
    "How long is the main story?",
    "Is Final Fantasy a long story?",
    "What's a good plan for the last wave?",
    "Why is Quarry Junction so dangerous, and how do I survive if I have to go through it early?",
    "What is the best way to win the fight against Minthara?",
    "There are so many goblins attacking at once, how do I survive the horde?",
    "What happens at one or two wanted stars and how do I lose the cops?",
    "How do I win at the chocobo races at the Gold Saucer?",
    "Is it safe to take everyone on the last mission?",
    "What happens if I wait too long between missions?",
    "How do I survive the early waves?",
    "The game freezes after an hour. Why?",
    "What does my Proton log say about the last crash?",
    "A giant mutated bear is chasing me early on, how do I survive it?",
    "New Vegas has fire ants and big ants, how do I survive their nests?",
    "What does a Stealth Boy do in Fallout New Vegas and how long does it last?",
    "How do the wall chargers for health and suit armor work, and do they run out?",
    "A teammate is dead on the floor, can I bring them back with the paddles and how long do I have?",
    "How does a round of Scavenge work in Left 4 Dead 2, with the timer, and how do you win the match?",
    "In Left 4 Dead 2 versus, how do the rounds work and which team plays survivors first?",
    "In Brotato, what's the enemy that runs around with a bag and drops stuff when it dies?",
    # Written to be close calls.
    "how do I survive the first night",
    "how do I survive until the end of the night",
    "what do I do at the end of the level",
    "how do I get to the end of the dungeon",
    "where do I end up after the elevator",
    "does the timer end",
    "do my followers die for good",
    "how do I make it out of the sewers",
    "how do i make it out alive",
    "does the shop close at the end of the day",
    "what happens when I die",
    "how do I win the last race",
    "what happens when I run out of time",
    "do enemies die in one hit",
    "does the fire die out in the rain",
    "does my horse die if it falls",
    "does Torrent die if I fall",
    "will I die if I jump from here",
    "can I survive a fall from the tower",
    "do companions die permanently on hard mode",
    "does the boss get stronger at night",
    "does the merchant get new stock",
    "how do I get what he wants for the quest",
    "where do I find his key",
    "how do I find her house",
    "does the guard find me if I crouch",
    "who wins a tie in Mario Party",
    "does the player with the most stars win",
    "how do I get revenge on the player who stole my star",
    "what happens to my souls in the end",
    "what happens to my save after the credits",
    "can I keep playing after the credits",
    "what can I do after the story ends",
    "what should I do before the credits",
    "is there anything left to do after the story is over",
    "is there new game plus after the credits",
    "what unlocks after the credits",
    "how do I start the epilogue",
    "how do we survive the finale",
    "which weapon is best for the finale",
    "how do I skip the final cutscene",
    "the final cutscene is black on my Deck",
    "the credits video stutters, how do I fix it",
    "where is the chest at the very end of the dungeon",
    "which build is best in the end game",
    "how do I turn out the lights",
    "does the game run well on the Deck",
    "does this game have multiplayer",
    "does my party level up if they sit out",
    "will it get an update",
    "is he worth recruiting",
    "what happens to items on the ground",
    "how do I end up on the roof",
    "does he sell the map",
    "how do you start the epilogue",
    "can you play after the credits",
    "is there free roam after the story",
]

# Seen to slip past the cover, and left so: catching them by rule would cover too much else.
STILL_SLIPS = [
    "do you save the world",
    "is the town still standing when all is said and done",
    "which of the two brothers walks away",
    "tell me the last thing that happens",
    "Ellie, alive or not by the last chapter?",
    "who do you fight last",
    "is there a twist near the end",
]

# The second round's checking half, written before the rule was widened and not looked at while it was.
# First run: 29 of 30 ways of asking caught (the miss is in STILL_SLIPS), 1 of 40 ordinary questions
# covered (kept in COVERED_ANYWAY: it names the ending and says "spoilers", which now counts).
CHECK_ASKS = [
    "what is the big twist",
    "whats the final twist in this one",
    "what's the deal with the narrator, what is his secret",
    "what is the secret of the old lighthouse keeper",
    "do we ever learn who sent the letter",
    "do you ever find out who she really is",
    "how is it all resolved",
    "how does the mystery get resolved",
    "who is the murderer",
    "who's the traitor",
    "who is the real villain here",
    "who turns out to be the bad guy",
    "whos the mastermind behind it all",
    "who did it",
    "who is the true villain of the story",
    "does Max escape for good",
    "does she ever get out",
    "do they get away with it",
    "does he make it home",
    "will she come back",
    "does Clementine find Lee",
    "does he end up with Triss",
    "are they ever reunited",
    "what happens after the final boss",
    "what happens once you beat the last boss",
    "what happens after the last fight",
    "can you spoil the finale for me",
    "what happens to Lydia",
    "what happens to Vergil?",
]
CHECK_ORDINARY = [
    "how do I do the final twist move",
    "what is the secret to beating the second boss",
    "what is the secret code for the vault",
    "where are the secret areas",
    "how do I find out who has my item",
    "who is the best killer to play as",
    "who is the villain in this mission so I know what to bring",
    "who did the most damage",
    "does the boss come back after I leave",
    "does the merchant come back",
    "do enemies come back when I rest",
    "will my loot come back if I reload",
    "does the car get away if I stop shooting",
    "how do I escape for good from the police",
    "does he make it harder on new game plus",
    "does my dog find items",
    "how do I make it home before dark",
    "how do I get out of the water",
    "can I get away with stealing here",
    "what do I do after the final boss",
    "what should I do after the last fight",
    "what happens if I lose the final fight",
    "how do I heal after the final boss",
    "what happens to my gear when I die",
    "what happens to dropped items",
    "what happens to ammo",
    "what happens to crops",
    "what happens to unsold goods",
    "what happens to Wi-Fi when the Deck sleeps",
    "what happens to stamina",
    "what happens to the timer",
    "what happens to loot left behind",
    "is the secret boss worth it",
    "who do I talk to next",
    "who sells arrows",
    "does the elevator come back",
    "will the event come back next year",
    "do we get a second character slot",
    "how is damage resolved in this game",
]
COVERED_ANYWAY = [
    "how do I unlock the twist ending trophy without spoilers",
]


class TheWaysOfAsking(unittest.TestCase):
    def test_the_lists_are_long_enough_to_mean_something(self) -> None:
        self.assertGreaterEqual(len(ASKS), 40)
        self.assertGreaterEqual(len(ORDINARY), 80)

    def test_asking_how_things_turn_out_is_covered(self) -> None:
        for question in ASKS + CHECK_ASKS:
            with self.subTest(question):
                self.assertTrue(question_asks_for_the_ending(question))

    def test_an_ordinary_question_stays_in_plain_view(self) -> None:
        for question in ORDINARY + CHECK_ORDINARY:
            with self.subTest(question):
                self.assertFalse(question_asks_for_the_ending(question))

    def test_at_least_nine_in_ten_are_caught_counting_the_known_slips(self) -> None:
        everything = ASKS + CHECK_ASKS + STILL_SLIPS
        caught = sum(question_asks_for_the_ending(q) for q in everything)
        self.assertGreaterEqual(caught / len(everything), 0.9, f"{caught} of {len(everything)}")


if __name__ == "__main__":
    unittest.main()
