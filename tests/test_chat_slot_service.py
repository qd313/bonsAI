"""Unit tests for chat_slot_service."""

import json
import tempfile
import unittest
from unittest import mock

from backend.chats.chat_slot_service import (
    MAX_CHAT_SLOTS,
    ChatLimitReached,
    append_turn,
    create_slot,
    delete_slot,
    heuristic_slot_label,
    list_slot_summaries,
    load_slot,
    save_index,
    save_slot,
    save_slot_subject,
    save_slot_summary,
    slot_to_rpc_payload,
    update_slot_label,
    wipe_all_slots,
)


class ChatSlotServiceTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.settings_dir = self.tmp

    def tearDown(self):
        import shutil

        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_create_and_append_turns(self):
        slot = create_slot(
            self.settings_dir,
            first_question="How do I parry?",
            app_name="Elden Ring",
        )
        # The question names the slot; the game does not prefix it. A column of chats from one
        # game shared an identical opening otherwise, which is what the row shows at a glance.
        self.assertEqual(slot["label"], "How do I parry?")
        sid = slot["id"]
        append_turn(
            self.settings_dir,
            sid,
            role="user",
            text="How do I parry?",
            request_id=1,
        )
        saved = append_turn(
            self.settings_dir,
            sid,
            role="assistant",
            text="Practice the timing window.",
            request_id=1,
        )
        self.assertIsNotNone(saved)
        assert saved is not None
        self.assertEqual(len(saved["turns"]), 2)

    def test_a_question_keeps_its_picture_for_the_screen_to_send_again(self):
        """The arrow beside a question and "Ask anyway" send its picture again, also after a restart: the
        screen reads where the file is from ``attachment_refs`` (src/features/chats/slots/chatSlotTurns.ts)."""
        sid = create_slot(self.settings_dir, first_question="What is this?")["id"]
        ref = {"path": "/shots/title.jpg", "name": "title.jpg", "source": "recent"}
        append_turn(self.settings_dir, sid, role="user", text="What is this?", attachment_refs=[ref])
        slot = load_slot(self.settings_dir, sid)
        assert slot is not None
        self.assertEqual(slot_to_rpc_payload(slot)["turns"][0]["attachment_refs"], [ref])

    def test_turns_persist_the_app_id_they_were_asked_under(self):
        """Regression (DRG-GLOSSARY-01, measured on device 2026-08-28): nothing recorded which
        game a turn was about, so a reply that had glossary chips while it streamed lost them
        the moment it settled into history and was re-read from the saved chat.
        """
        slot = create_slot(self.settings_dir, first_question="What is kiting?", app_name="Deep Rock")
        sid = slot["id"]
        append_turn(self.settings_dir, sid, role="user", text="What is kiting?", app_id="548430")
        saved = append_turn(
            self.settings_dir,
            sid,
            role="assistant",
            text="Keep moving and shoot behind you.",
            app_id="548430",
        )
        assert saved is not None
        self.assertEqual([t["app_id"] for t in saved["turns"]], ["548430", "548430"])

        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual(reloaded["turns"][-1]["app_id"], "548430")

    def test_turns_saved_before_the_field_existed_load_with_an_empty_app_id(self):
        """A slot file written by an older build has no ``app_id`` on its turns. It must load
        rather than fail — the frontend falls back to the slot's ``origin_app_id`` for these.
        """
        slot = create_slot(self.settings_dir, origin_app_id="548430", label="old chat")
        sid = slot["id"]
        legacy = {
            **slot,
            "turns": [
                {"id": "u1", "role": "user", "text": "What is kiting?"},
                {"id": "a1", "role": "assistant", "text": "Keep moving."},
            ],
        }
        save_slot(self.settings_dir, legacy)
        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual([t["app_id"] for t in reloaded["turns"]], ["", ""])
        self.assertEqual(reloaded["origin_app_id"], "548430")

    def test_turn_persists_the_display_caption_separately_from_the_composed_prompt(self):
        """Roadmap: a reopened chat's header showed '[Strategy follow-up] I'm at: …' because only
        the composed prompt was saved. The friendly caption now rides along, display-only.
        """
        slot = create_slot(self.settings_dir, label="captions")
        sid = slot["id"]
        saved = append_turn(
            self.settings_dir,
            sid,
            role="user",
            text="[Strategy follow-up] I'm at: the twins",
            display_text="I'm at: the twins",
        )
        assert saved is not None
        turn = saved["turns"][-1]
        self.assertEqual(turn["display_text"], "I'm at: the twins")
        self.assertEqual(turn["text"], "[Strategy follow-up] I'm at: the twins")

        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual(reloaded["turns"][-1]["display_text"], "I'm at: the twins")

    def test_turns_without_a_display_caption_load_with_an_empty_one(self):
        slot = create_slot(self.settings_dir, label="no-caption")
        saved = append_turn(self.settings_dir, slot["id"], role="user", text="plain question")
        assert saved is not None
        self.assertEqual(saved["turns"][-1]["display_text"], "")

    def test_turn_app_id_is_bounded(self):
        slot = create_slot(self.settings_dir, label="bounds")
        saved = append_turn(
            self.settings_dir, slot["id"], role="user", text="q", app_id=" " + ("9" * 80) + " "
        )
        assert saved is not None
        self.assertEqual(saved["turns"][-1]["app_id"], "9" * 32)

    def test_turns_persist_the_app_name_they_were_asked_under(self):
        """Plan 54 gap 1: a title reachable only by name (an emulator shortcut with no Steam
        AppID) needs its name carried the same way the AppID is, or a reopened chat re-fences
        boss tactics the screen would otherwise show in plain text.
        """
        slot = create_slot(self.settings_dir, first_question="boss tips?", app_name="Doom 64")
        sid = slot["id"]
        append_turn(
            self.settings_dir,
            sid,
            role="user",
            text="boss tips?",
            app_name="Doom 64: Retribution",
        )
        saved = append_turn(
            self.settings_dir,
            sid,
            role="assistant",
            text="Circle-strafe and pop the weak point.",
            app_name="Doom 64: Retribution",
        )
        assert saved is not None
        self.assertEqual(
            [t["app_name"] for t in saved["turns"]],
            ["Doom 64: Retribution", "Doom 64: Retribution"],
        )

        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual(reloaded["turns"][-1]["app_name"], "Doom 64: Retribution")

    def test_turns_saved_before_the_app_name_field_existed_load_with_an_empty_one(self):
        slot = create_slot(self.settings_dir, origin_app_id="", label="old chat")
        sid = slot["id"]
        legacy = {
            **slot,
            "turns": [
                {"id": "u1", "role": "user", "text": "boss tips?"},
                {"id": "a1", "role": "assistant", "text": "Circle-strafe."},
            ],
        }
        save_slot(self.settings_dir, legacy)
        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual([t["app_name"] for t in reloaded["turns"]], ["", ""])

    def test_assistant_turn_persists_transparency_snapshot(self):
        """Regression: assistant turns used to save no transparency at all, so a slot restored
        from disk could never show more than the newest archived turn in SessionContextStrip
        (chatSlotTurns.ts hardcoded the field to null because there was nothing to read).
        """
        slot = create_slot(self.settings_dir, first_question="How do I parry?", app_name="Elden Ring")
        sid = slot["id"]
        snapshot = {
            "route": "ollama",
            "success": True,
            "context_chips": [{"id": "kb", "rank": 1, "label": "KB", "attached": True}],
            "overflow_skips": [],
        }
        saved = append_turn(
            self.settings_dir,
            sid,
            role="assistant",
            text="Practice the timing window.",
            request_id=1,
            transparency=snapshot,
        )
        assert saved is not None
        assistant_turn = saved["turns"][-1]
        # kb_attached_notes (plan 58 phase 1) is a normalized field of its own, always present
        # even when the caller's snapshot said nothing about it -- see the dedicated tests below.
        self.assertEqual(assistant_turn["transparency"], {**snapshot, "kb_attached_notes": []})

        # Round-trips through disk unchanged.
        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual(reloaded["turns"][-1]["transparency"], {**snapshot, "kb_attached_notes": []})

    def test_transparency_with_no_chips_is_dropped(self):
        """A snapshot with an empty context_chips list is indistinguishable from no snapshot to
        the frontend filter (`t.transparency && chipsFromSnapshot(t.transparency).length > 0`),
        so persistence normalizes it to None rather than storing a chip-less placeholder.
        """
        slot = create_slot(self.settings_dir, label="chipless")
        sid = slot["id"]
        saved = append_turn(
            self.settings_dir,
            sid,
            role="assistant",
            text="answer",
            transparency={"route": "ollama", "success": True, "context_chips": []},
        )
        assert saved is not None
        self.assertIsNone(saved["turns"][-1]["transparency"])

    def test_user_turn_without_transparency_stores_none(self):
        slot = create_slot(self.settings_dir, label="no-transparency")
        sid = slot["id"]
        saved = append_turn(self.settings_dir, sid, role="user", text="question")
        assert saved is not None
        self.assertIsNone(saved["turns"][-1]["transparency"])

    def test_assistant_turn_persists_reasoning(self):
        """Plan 57: a turn made with thinking on keeps the text, its seconds and a token
        estimate, and round-trips through disk unchanged, the same as the transparency snapshot
        above.
        """
        slot = create_slot(self.settings_dir, first_question="how do i kill the boss")
        sid = slot["id"]
        saved = append_turn(
            self.settings_dir,
            sid,
            role="assistant",
            text="Stand behind it and swing.",
            request_id=1,
            reasoning={"text": "Thinking Process: the boss has a weak point.", "seconds": 41, "tokens": 380},
        )
        assert saved is not None
        assistant_turn = saved["turns"][-1]
        self.assertEqual(
            assistant_turn["reasoning"],
            {"text": "Thinking Process: the boss has a weak point.", "seconds": 41, "tokens": 380},
        )

        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual(reloaded["turns"][-1]["reasoning"], assistant_turn["reasoning"])

    def test_kb_attached_notes_persist_and_reload_byte_for_byte(self):
        """Plan 58 phase 1: the "From the notes" block's own material rides the saved
        transparency, so reopening a saved chat shows the same note again -- the same round trip
        `test_assistant_turn_persists_transparency_snapshot` proves for the chip list above."""
        slot = create_slot(self.settings_dir, first_question="is there a day limit")
        sid = slot["id"]
        note = {
            "name": "Starting out in Pikmin 2",
            "kind": "mechanic",
            "card": "There is no day limit this time: the goal is ten thousand Pokos of treasure.",
            "trust_tier": "wiki_verified",
            "source_host": "www.pikminwiki.com",
            "source_license": "CC-BY-SA-4.0",
            "domain": "strategy",
            "game_title": "Pikmin 2",
            "section_id": 0,
            "demoted": False,
        }
        snapshot = {
            "route": "ollama",
            "success": True,
            "context_chips": [{"id": "kb", "rank": 1, "label": "KB", "attached": True}],
            "overflow_skips": [],
            "kb_attached_notes": [note],
        }
        saved = append_turn(
            self.settings_dir,
            sid,
            role="assistant",
            text="Yes, Pikmin 2 keeps the day limit from the first game.",
            request_id=1,
            transparency=snapshot,
        )
        assert saved is not None
        self.assertEqual(saved["turns"][-1]["transparency"]["kb_attached_notes"], [note])

        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual(reloaded["turns"][-1]["transparency"]["kb_attached_notes"], [note])

    def test_a_note_keeps_its_library_id_and_its_lowered_mark_through_a_save(self):
        """Plan 98 lane C: reopening a saved chat must still know which note or tip each entry
        is, or a thumbs-down on the reopened answer could not reach the right one. A damaged
        id reads as 0 ("unknown"), never as some other note's number."""
        slot = create_slot(self.settings_dir, first_question="the spell casting boss")
        sid = slot["id"]
        base = {
            "name": "Soul Master", "kind": "boss", "card": "Hit him from below.",
            "trust_tier": "wiki_verified", "source_host": "", "source_license": "",
            "domain": "strategy", "game_title": "Hollow Knight",
        }
        snapshot = {
            "route": "ollama", "success": True, "overflow_skips": [],
            "context_chips": [{"id": "kb", "rank": 1, "label": "KB", "attached": True}],
            "kb_attached_notes": [
                {**base, "section_id": 123, "demoted": True},
                {**base, "name": "Old shape"},
                {**base, "name": "Hostile", "section_id": "123", "demoted": "yes"},
                {**base, "name": "Negative", "section_id": -4, "demoted": 1},
            ],
        }
        append_turn(self.settings_dir, sid, role="assistant", text="ok", request_id=1,
                    transparency=snapshot)
        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        got = [(n["name"], n["section_id"], n["demoted"])
               for n in reloaded["turns"][-1]["transparency"]["kb_attached_notes"]]
        self.assertEqual(got, [("Soul Master", 123, True), ("Old shape", 0, False),
                               ("Hostile", 0, False), ("Negative", 0, False)])

    def test_a_spoiler_protected_note_keeps_its_mark_through_a_save(self):
        """Plan 70 (D112 #7): a boss note the question never named is marked protected, and the
        "From the notes" block hides its name behind a neutral title. Reopening a saved chat must
        still know that, or the name shows in plain text the second time round."""
        slot = create_slot(self.settings_dir, first_question="the spell casting boss")
        sid = slot["id"]
        note = {
            "name": "Soul Master",
            "kind": "boss",
            "card": "Teleports between attacks; hit him from below while he conjures orbs.",
            "trust_tier": "wiki_verified",
            "source_host": "hollowknight.wiki",
            "source_license": "CC-BY-SA-3.0",
            "domain": "strategy",
            "game_title": "Hollow Knight",
            "spoiler_protected": True,
        }
        snapshot = {
            "route": "ollama",
            "success": True,
            "context_chips": [{"id": "kb", "rank": 1, "label": "KB", "attached": True}],
            "overflow_skips": [],
            "kb_attached_notes": [note, {**note, "name": "Soul Tyrant", "spoiler_protected": "yes"}],
        }
        saved = append_turn(
            self.settings_dir, sid, role="assistant", text="Hit him from below.", request_id=1,
            transparency=snapshot,
        )
        assert saved is not None
        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        notes = reloaded["turns"][-1]["transparency"]["kb_attached_notes"]
        self.assertIs(notes[0]["spoiler_protected"], True)
        # Only a real true counts; anything else is dropped, never guessed.
        self.assertNotIn("spoiler_protected", notes[1])

    def test_kb_attached_notes_absent_from_the_caller_normalizes_to_an_empty_list(self):
        slot = create_slot(self.settings_dir, label="no-notes")
        sid = slot["id"]
        saved = append_turn(
            self.settings_dir,
            sid,
            role="assistant",
            text="answer",
            transparency={
                "route": "ollama",
                "success": True,
                "context_chips": [{"id": "kb", "rank": 1, "label": "KB", "attached": False}],
            },
        )
        assert saved is not None
        self.assertEqual(saved["turns"][-1]["transparency"]["kb_attached_notes"], [])

    def test_a_note_missing_its_own_words_is_dropped_not_stored_blank(self):
        """A name with no card text is not something the block could ever show -- storing it
        as a placeholder would just move the "what do I draw" question onto the screen code."""
        slot = create_slot(self.settings_dir, label="bad-note")
        sid = slot["id"]
        saved = append_turn(
            self.settings_dir,
            sid,
            role="assistant",
            text="answer",
            transparency={
                "route": "ollama",
                "success": True,
                "context_chips": [{"id": "kb", "rank": 1, "label": "KB", "attached": True}],
                "kb_attached_notes": [
                    {"name": "", "card": "some text"},
                    {"name": "A name", "card": "   "},
                    {"name": "A real note", "card": "Real words."},
                ],
            },
        )
        assert saved is not None
        notes = saved["turns"][-1]["transparency"]["kb_attached_notes"]
        self.assertEqual([n["name"] for n in notes], ["A real note"])

    def test_kb_attached_notes_are_capped_in_count(self):
        slot = create_slot(self.settings_dir, label="many-notes")
        sid = slot["id"]
        many = [
            {"name": f"Note {i}", "card": f"Text {i}"} for i in range(12)
        ]
        saved = append_turn(
            self.settings_dir,
            sid,
            role="assistant",
            text="answer",
            transparency={
                "route": "ollama",
                "success": True,
                "context_chips": [{"id": "kb", "rank": 1, "label": "KB", "attached": True}],
                "kb_attached_notes": many,
            },
        )
        assert saved is not None
        self.assertEqual(len(saved["turns"][-1]["transparency"]["kb_attached_notes"]), 8)

    def test_a_turn_made_with_no_thinking_has_no_reasoning_key_at_all(self):
        """Not a key holding null -- the key is simply absent, the same rule
        ``_normalize_turn_transparency`` already follows for a chip-less snapshot.
        """
        slot = create_slot(self.settings_dir, label="no-reasoning")
        sid = slot["id"]
        saved = append_turn(self.settings_dir, sid, role="assistant", text="answer")
        assert saved is not None
        self.assertNotIn("reasoning", saved["turns"][-1])

    def test_an_explicit_none_reasoning_leaves_the_key_absent_too(self):
        slot = create_slot(self.settings_dir, label="explicit-none")
        sid = slot["id"]
        saved = append_turn(
            self.settings_dir, sid, role="assistant", text="answer", reasoning=None
        )
        assert saved is not None
        self.assertNotIn("reasoning", saved["turns"][-1])

    def test_an_older_turn_saved_before_reasoning_existed_loads_with_the_key_absent(self):
        """A slot file written before plan 57 has no ``reasoning`` key on its old turns at all --
        proven here by sanitizing a raw turn dict that never had the key, the same shape a file
        from before this feature landed would hand back.
        """
        from backend.chats.chat_slot_service import sanitize_slot

        raw_slot = {
            "id": "old-slot",
            "label": "Old chat",
            "turns": [
                {
                    "id": "t1",
                    "role": "assistant",
                    "text": "An answer from before thinking was ever kept.",
                    "created_at": 1,
                }
            ],
        }
        sanitized = sanitize_slot(raw_slot)
        assert sanitized is not None
        self.assertNotIn("reasoning", sanitized["turns"][0])

    def test_slot_keeps_the_game_name_it_was_created_under(self):
        """The slot row shows the game above the conversation title, and nothing else records the
        NAME - ``origin_app_id`` cannot be shown to a reader, and resolving it needs the game to be
        running, which it usually is not when you are browsing old chats.
        """
        slot = create_slot(
            self.settings_dir,
            first_question="How do I parry?",
            app_name="Elden Ring",
            origin_app_id="1245620",
        )
        self.assertEqual(slot["origin_app_name"], "Elden Ring")

        reloaded = load_slot(self.settings_dir, slot["id"])
        assert reloaded is not None
        self.assertEqual(reloaded["origin_app_name"], "Elden Ring")

        summaries = list_slot_summaries(self.settings_dir)
        self.assertEqual(summaries[0]["origin_app_name"], "Elden Ring")

    def test_slot_saved_before_the_game_name_existed_loads_with_an_empty_one(self):
        slot = create_slot(self.settings_dir, label="legacy")
        legacy = {k: v for k, v in slot.items() if k != "origin_app_name"}
        save_slot(self.settings_dir, legacy)
        reloaded = load_slot(self.settings_dir, slot["id"])
        assert reloaded is not None
        self.assertEqual(reloaded["origin_app_name"], "")

    def test_nothing_is_pruned_at_the_cap(self):
        # Plan 87 F2: the cap used to delete the oldest chat; it refuses now (test_chat_slot_limit.py).
        for i in range(MAX_CHAT_SLOTS):
            create_slot(self.settings_dir, label=f"slot-{i}")
        with self.assertRaises(ChatLimitReached):
            create_slot(self.settings_dir, label="one too many")
        self.assertEqual(len(list_slot_summaries(self.settings_dir)), MAX_CHAT_SLOTS)

    def test_delete_slot(self):
        slot = create_slot(self.settings_dir, label="delete-me")
        sid = slot["id"]
        self.assertTrue(delete_slot(self.settings_dir, sid))
        self.assertIsNone(load_slot(self.settings_dir, sid))

    def test_deleting_a_chat_whose_file_is_already_gone_still_removes_its_row(self):
        """The list is read from the index, not from the chat files. A chat whose file vanished
        (removed by hand, or a failed write) kept its row forever: delete gave up on the missing
        file before it ever reached the index, and said the chat was not found."""
        import os

        from backend.chats.chat_slot_service import slot_path

        slot = create_slot(self.settings_dir, label="file-already-gone")
        sid = slot["id"]
        keep = create_slot(self.settings_dir, label="keep-me")
        os.remove(slot_path(self.settings_dir, sid))
        self.assertIn(sid, [r["id"] for r in list_slot_summaries(self.settings_dir)])

        self.assertTrue(delete_slot(self.settings_dir, sid))

        ids = [r["id"] for r in list_slot_summaries(self.settings_dir)]
        self.assertNotIn(sid, ids)
        self.assertIn(keep["id"], ids)

    def test_deleting_a_chat_that_never_existed_still_says_not_found(self):
        create_slot(self.settings_dir, label="keep-me")
        self.assertFalse(delete_slot(self.settings_dir, "no-such-chat"))
        self.assertEqual(len(list_slot_summaries(self.settings_dir)), 1)

    def test_rename_persists_and_reindexes(self):
        slot = create_slot(self.settings_dir, label="old-name")
        sid = slot["id"]
        updated = update_slot_label(self.settings_dir, sid, "Elden Ring build")
        self.assertIsNotNone(updated)
        assert updated is not None
        self.assertEqual(updated["label"], "Elden Ring build")
        summaries = list_slot_summaries(self.settings_dir)
        self.assertEqual(len(summaries), 1)
        self.assertEqual(summaries[0]["label"], "Elden Ring build")

    def test_heuristic_label(self):
        self.assertIn("foo", heuristic_slot_label("foo bar baz", ""))
        # The question leads, and the game name is NOT prefixed onto it: a row of chats from one
        # game used to share the same opening twenty characters and read as identical at a glance.
        self.assertEqual(heuristic_slot_label("question", "Game"), "question")
        self.assertNotIn("Game", heuristic_slot_label("question", "Game"))
        # Only a slot with no question yet falls back to the game name.
        self.assertEqual(heuristic_slot_label("", "Game"), "Game")
        self.assertEqual(heuristic_slot_label("", ""), "New chat")

    def test_plus_chat_under_a_game_takes_its_first_question_as_its_name(self):
        # The + button under a running game asks for the label "New chat" and passes the game along
        # (plan 111 lane EC). The first question must still rename the chat, must not count as typed
        # by hand (the summary may still offer a title), and the game stays on the chat.
        slot = create_slot(self.settings_dir, label="New chat", origin_app_id="570", app_name="Dota 2")
        self.assertEqual(slot["label"], "New chat")
        append_turn(
            self.settings_dir,
            slot["id"],
            role="user",
            text="How do I beat Roshan?",
            app_id="570",
            app_name="Dota 2",
        )
        saved = load_slot(self.settings_dir, slot["id"])
        self.assertEqual(saved["label"], "How do I beat Roshan?")
        self.assertIs(saved["label_by_hand"], False)
        self.assertEqual(saved["origin_app_id"], "570")
        self.assertEqual(saved["origin_app_name"], "Dota 2")

    def test_wipe_all(self):
        create_slot(self.settings_dir, label="a")
        create_slot(self.settings_dir, label="b")
        wipe_all_slots(self.settings_dir)
        self.assertEqual(list_slot_summaries(self.settings_dir), [])

    def test_assistant_turn_persists_the_asked_entity(self):
        """Plan 54 gap 2: the named thing the backend worked out ("Wheatley" for "wheatley
        fight") must round-trip, so a reopened chat's boss tactics stay unfenced too.
        """
        slot = create_slot(self.settings_dir, first_question="wheatley fight")
        sid = slot["id"]
        append_turn(self.settings_dir, sid, role="user", text="wheatley fight")
        saved = append_turn(
            self.settings_dir,
            sid,
            role="assistant",
            text="Wheatley starts lying immediately.",
            asked_entity="Wheatley",
        )
        assert saved is not None
        self.assertEqual(saved["turns"][-1]["asked_entity"], "Wheatley")

        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual(reloaded["turns"][-1]["asked_entity"], "Wheatley")

    def test_turns_saved_before_the_asked_entity_field_existed_load_with_an_empty_one(self):
        slot = create_slot(self.settings_dir, label="old chat")
        sid = slot["id"]
        legacy = {
            **slot,
            "turns": [
                {"id": "u1", "role": "user", "text": "wheatley fight"},
                {"id": "a1", "role": "assistant", "text": "Wheatley starts lying immediately."},
            ],
        }
        save_slot(self.settings_dir, legacy)
        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual([t["asked_entity"] for t in reloaded["turns"]], ["", ""])

    def test_assistant_turn_persists_spoiler_consent(self):
        """Plan 77 (CONST-SPOIL-CONSENT-01): a turn answered with spoiler consent keeps that fact
        on disk, so the chat reloaded right after the reply lands still draws its spoiler boxes
        plain. An unmarked turn, and one saved before the field existed, stay False (re-fenced).
        """
        slot = create_slot(self.settings_dir, first_question="spoilers are okay, soul master")
        sid = slot["id"]
        append_turn(self.settings_dir, sid, role="user", text="spoilers are okay, soul master")
        append_turn(
            self.settings_dir, sid, role="assistant", text="Plain answer.", spoiler_consent=True
        )
        append_turn(self.settings_dir, sid, role="user", text="and the next one")
        append_turn(self.settings_dir, sid, role="assistant", text="Second answer.")
        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual(
            [t["spoiler_consent"] for t in reloaded["turns"]], [False, True, False, False]
        )

    def test_turns_saved_before_the_spoiler_consent_field_existed_load_as_not_consented(self):
        slot = create_slot(self.settings_dir, label="old chat")
        sid = slot["id"]
        legacy = {
            **slot,
            "turns": [
                {"id": "u1", "role": "user", "text": "q"},
                {"id": "a1", "role": "assistant", "text": "a"},
            ],
        }
        save_slot(self.settings_dir, legacy)
        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual([t["spoiler_consent"] for t in reloaded["turns"]], [False, False])

    # --- Plan 68 step 2: the chat's own summary and remembered subject ---

    def test_old_file_with_neither_summary_nor_subject_loads_as_none(self):
        """A slot file written before this existed has no ``summary`` or ``subject`` key at all --
        it must load as "none yet" on both, not fail."""
        slot = create_slot(self.settings_dir, label="pre-summary chat")
        legacy = {k: v for k, v in slot.items() if k not in ("summary", "subject")}
        save_slot(self.settings_dir, legacy)
        reloaded = load_slot(self.settings_dir, slot["id"])
        assert reloaded is not None
        self.assertIsNone(reloaded["summary"])
        self.assertIsNone(reloaded["subject"])

    def test_a_turn_appended_after_a_summary_was_saved_still_has_the_summary(self):
        """The field-list trap (plan 68 § 9): every load and save rebuilds a chat from a fixed
        list of known fields, so a field not carried all the way through ``append_turn`` vanishes
        the next time a question is saved into the chat. This is exactly that sequence.
        """
        slot = create_slot(self.settings_dir, label="summarised chat")
        sid = slot["id"]
        summary = {
            "text": "The player is fighting Wheatley and has tried the rocket turret twice.",
            "covers_through_turn_id": "t-9",
            "turns_covered": 12,
            "oldest_turns_unread": 0,
            "hidden_notes_left_out": 0,
            "written_at": "2026-09-25T00:00:00Z",
            "seconds": 4.5,
            "model": "qwen2.5:7b",
        }
        saved = save_slot_summary(self.settings_dir, sid, summary)
        assert saved is not None
        self.assertEqual(saved["summary"], summary)

        after_turn = append_turn(self.settings_dir, sid, role="user", text="what about now")
        assert after_turn is not None
        self.assertEqual(after_turn["summary"], summary)

        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual(reloaded["summary"], summary)

    def test_a_subject_survives_an_appended_turn_too(self):
        """Same field-list trap, the other new field."""
        slot = create_slot(self.settings_dir, label="subject chat")
        sid = slot["id"]
        subject = {"game_key": "appid:548430", "subject": "Wheatley"}
        saved = save_slot_subject(self.settings_dir, sid, subject)
        assert saved is not None
        self.assertEqual(saved["subject"], subject)

        after_turn = append_turn(self.settings_dir, sid, role="assistant", text="an answer")
        assert after_turn is not None
        self.assertEqual(after_turn["subject"], subject)

        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual(reloaded["subject"], subject)

    def test_delete_removes_the_file_and_so_both_fields(self):
        slot = create_slot(self.settings_dir, label="doomed chat")
        sid = slot["id"]
        save_slot_summary(self.settings_dir, sid, {"text": "a summary", "covers_through_turn_id": "t1"})
        save_slot_subject(self.settings_dir, sid, {"game_key": "appid:1", "subject": "a boss"})
        self.assertTrue(delete_slot(self.settings_dir, sid))
        self.assertIsNone(load_slot(self.settings_dir, sid))

    def test_save_slot_summary_never_creates_a_chat(self):
        self.assertIsNone(
            save_slot_summary(self.settings_dir, "does-not-exist", {"text": "x", "covers_through_turn_id": "t1"})
        )
        self.assertIsNone(load_slot(self.settings_dir, "does-not-exist"))

    def test_save_slot_subject_never_creates_a_chat(self):
        self.assertIsNone(
            save_slot_subject(self.settings_dir, "does-not-exist", {"game_key": "appid:1", "subject": "x"})
        )

    def test_a_malformed_summary_is_sanitised_not_crashed_on(self):
        slot = create_slot(self.settings_dir, label="malformed summary")
        sid = slot["id"]
        saved = save_slot_summary(
            self.settings_dir,
            sid,
            {
                "text": 12345,  # not a string
                "covers_through_turn_id": "t1",
                "turns_covered": -7,
                "oldest_turns_unread": -1,
                "hidden_notes_left_out": "not a number",
                "seconds": "not a number either",
                "written_at": None,
                "model": None,
            },
        )
        assert saved is not None
        summary = saved["summary"]
        assert summary is not None
        self.assertEqual(summary["text"], "12345")
        self.assertEqual(summary["turns_covered"], 0)
        self.assertEqual(summary["oldest_turns_unread"], 0)
        self.assertEqual(summary["hidden_notes_left_out"], 0)
        self.assertEqual(summary["seconds"], 0.0)
        self.assertEqual(summary["written_at"], "")
        self.assertEqual(summary["model"], "")

        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual(reloaded["summary"], summary)

    def _summary_with(self, **extra):
        return dict(
            text="The player is fighting Wheatley.", covers_through_turn_id="t-9", turns_covered=12,
            oldest_turns_unread=0, hidden_notes_left_out=0, written_at="2026-09-25T00:00:00Z",
            seconds=4.5, model="qwen2.5:7b", **extra,
        )

    def test_the_games_a_summary_covers_survive_save_and_load(self):
        sid = create_slot(self.settings_dir, label="games of a summary")["id"]
        for games in (["Hades", "Hollow Knight"], []):
            summary = self._summary_with(games=games)
            self.assertEqual(save_slot_summary(self.settings_dir, sid, summary)["summary"], summary)
            self.assertEqual(load_slot(self.settings_dir, sid)["summary"]["games"], games)
        # Anything but a list of names is as good as not said, like in a summary saved before games were.
        saved = save_slot_summary(self.settings_dir, sid, self._summary_with(games="Hades"))
        self.assertNotIn("games", saved["summary"])
        saved = save_slot_summary(self.settings_dir, sid, self._summary_with(games=[None, " Hades ", 7, "x" * 900]))
        self.assertEqual(saved["summary"]["games"], ["Hades", "x" * 120])

    def test_a_valid_spoiler_chance_survives_save_and_load(self):
        slot = create_slot(self.settings_dir, label="rated summary")
        sid = slot["id"]
        rating = {"level": "high", "reasons": ["ending_in_the_open", "answers_with_spoilers_on"]}
        summary = self._summary_with(spoiler_chance=rating)
        self.assertEqual(save_slot_summary(self.settings_dir, sid, summary)["summary"], summary)
        # A question saved into the chat afterwards must not lose the rating either.
        self.assertEqual(
            append_turn(self.settings_dir, sid, role="user", text="what now")["summary"]["spoiler_chance"],
            rating,
        )
        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual(reloaded["summary"], summary)

    def test_a_hostile_spoiler_chance_is_dropped_or_cleaned(self):
        slot = create_slot(self.settings_dir, label="hostile rating")
        sid = slot["id"]
        boss = "Moth Queen"
        cases = [
            ({"level": "banana", "reasons": []}, None),
            ({"level": "high", "reasons": "ending_in_the_open"}, None),
            ({"level": "med", "reasons": None}, None),
            ("high", None),
            (["high"], None),
            (
                {"level": "high", "reasons": ["ending_in_the_open"] * 60},
                {"level": "high", "reasons": ["ending_in_the_open"]},
            ),
            (
                {"level": "med", "reasons": ["made_up_code", boss, 7, None, "hidden_notes"]},
                {"level": "med", "reasons": ["hidden_notes"]},
            ),
        ]
        for raw, expected in cases:
            with self.subTest(raw=raw):
                saved = save_slot_summary(self.settings_dir, sid, self._summary_with(spoiler_chance=raw))
                assert saved is not None
                summary = saved["summary"]
                assert summary is not None
                if expected is None:
                    self.assertNotIn("spoiler_chance", summary)
                else:
                    self.assertEqual(summary["spoiler_chance"], expected)
                self.assertNotIn(boss, json.dumps(summary))

    def test_a_summary_saved_before_the_rating_existed_loads_and_saves_unchanged(self):
        slot = create_slot(self.settings_dir, label="older summary")
        sid = slot["id"]
        older = self._summary_with()
        saved = save_slot_summary(self.settings_dir, sid, older)
        assert saved is not None
        self.assertEqual(saved["summary"], older)
        self.assertNotIn("spoiler_chance", saved["summary"])
        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual(reloaded["summary"], older)
        again = save_slot_summary(self.settings_dir, sid, reloaded["summary"])
        assert again is not None
        self.assertEqual(again["summary"], older)

    def test_a_summary_with_no_text_is_dropped_entirely(self):
        slot = create_slot(self.settings_dir, label="blank summary")
        sid = slot["id"]
        saved = save_slot_summary(self.settings_dir, sid, {"text": "   ", "covers_through_turn_id": "t1"})
        assert saved is not None
        self.assertIsNone(saved["summary"])

    def test_a_subject_missing_either_half_is_dropped_entirely(self):
        slot = create_slot(self.settings_dir, label="half subject")
        sid = slot["id"]
        saved = save_slot_subject(self.settings_dir, sid, {"game_key": "", "subject": "Wheatley"})
        assert saved is not None
        self.assertIsNone(saved["subject"])
        saved2 = save_slot_subject(self.settings_dir, sid, {"game_key": "appid:1", "subject": "   "})
        assert saved2 is not None
        self.assertIsNone(saved2["subject"])

    def test_chat_summary_round_trips_on_an_assistant_turn(self):
        slot = create_slot(self.settings_dir, label="chat-summary mark")
        sid = slot["id"]
        saved = append_turn(
            self.settings_dir, sid, role="assistant", text="an answer", chat_summary="written"
        )
        assert saved is not None
        self.assertEqual(saved["turns"][-1]["chat_summary"], "written")

        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual(reloaded["turns"][-1]["chat_summary"], "written")

    def test_chat_summary_is_dropped_on_a_user_turn(self):
        slot = create_slot(self.settings_dir, label="user chat-summary")
        sid = slot["id"]
        saved = append_turn(self.settings_dir, sid, role="user", text="a question", chat_summary="written")
        assert saved is not None
        self.assertNotIn("chat_summary", saved["turns"][-1])

    def test_chat_summary_is_dropped_for_any_other_value(self):
        slot = create_slot(self.settings_dir, label="bogus chat-summary")
        sid = slot["id"]
        for bogus in ("", "maybe", "Written", None):
            saved = append_turn(
                self.settings_dir, sid, role="assistant", text=f"answer {bogus}", chat_summary=bogus or ""
            )
            assert saved is not None
            self.assertNotIn("chat_summary", saved["turns"][-1])

    def test_outcome_round_trips_on_an_assistant_turn(self):
        """A stopped or failed answer is saved marked, so a reopened chat does not treat it as a
        finished one (roadmap: stopped partial / saved error gets live Helpful after a switch)."""
        slot = create_slot(self.settings_dir, label="outcome mark")
        sid = slot["id"]
        for mark in ("stopped", "failed"):
            saved = append_turn(
                self.settings_dir, sid, role="assistant", text=f"half {mark}", outcome=mark
            )
            assert saved is not None
            self.assertEqual(saved["turns"][-1]["outcome"], mark)
        reloaded = load_slot(self.settings_dir, sid)
        assert reloaded is not None
        self.assertEqual([t["outcome"] for t in reloaded["turns"]], ["stopped", "failed"])

    def test_outcome_is_absent_for_a_finished_answer_a_user_turn_and_any_other_value(self):
        slot = create_slot(self.settings_dir, label="no outcome")
        sid = slot["id"]
        saved = append_turn(self.settings_dir, sid, role="assistant", text="finished")
        assert saved is not None
        self.assertNotIn("outcome", saved["turns"][-1])
        saved = append_turn(self.settings_dir, sid, role="user", text="q", outcome="stopped")
        assert saved is not None
        self.assertNotIn("outcome", saved["turns"][-1])
        for bogus in ("", "done", "Stopped"):
            saved = append_turn(
                self.settings_dir, sid, role="assistant", text=f"a {bogus}", outcome=bogus
            )
            assert saved is not None
            self.assertNotIn("outcome", saved["turns"][-1])


    def test_what_a_person_can_read_when_a_chat_cannot_be_saved_says_chat(self):
        with self.assertRaises(ValueError) as bad:
            save_slot(self.settings_dir, {"label": "no id"})
        self.assertEqual(str(bad.exception), "Invalid chat.")
        with self.assertRaises(ValueError) as bad_id:
            load_slot(self.settings_dir, "../elsewhere")
        self.assertEqual(str(bad_id.exception), "Invalid chat id.")
        with mock.patch("backend.chats.chat_slot_service.os.replace", side_effect=OSError(28, "No space left")):
            with self.assertRaises(RuntimeError) as full:
                create_slot(self.settings_dir, first_question="hello")
        self.assertEqual(str(full.exception), "Failed to save the chat: OSError: No space left")
        with mock.patch("backend.chats.chat_slot_service.os.replace", side_effect=OSError(28, "No space left")):
            with self.assertRaises(RuntimeError) as index:
                save_index(self.settings_dir, {"slots": []})
        self.assertEqual(str(index.exception), "Failed to save the chat list: OSError: No space left")


if __name__ == "__main__":
    unittest.main()
