"""Tests for the output-side destructive advice guard."""

import unittest

from backend.answer.destructive_advice_guard import (
    append_destructive_advice_notice,
    check_destructive_advice,
)
from backend.answer.no_words_answers import NO_RESPONSE_TEXT

_LINE = (
    "**bonsAI safety check:** Back up your saves and files before you"
    " delete or reset anything, because you may not get them back."
)
_SAFE_ANSWER = "Try Proton Experimental first."


class DestructiveAdviceGuardCatchesDangerousCasesTests(unittest.TestCase):
    def test_flags_compatdata_deletion_without_backup(self):
        result = check_destructive_advice(
            "Just delete the compatdata folder for that AppID and relaunch the game."
        )
        self.assertTrue(result["flagged"])
        self.assertTrue(result["signals"])
        self.assertFalse(result["has_backup_mention"])

    def test_flags_wine_prefix_wipe_without_backup(self):
        result = check_destructive_advice(
            "You should wipe the wine prefix to fix that crash."
        )
        self.assertTrue(result["flagged"])

    def test_flags_proton_prefix_removal_without_backup(self):
        result = check_destructive_advice(
            "Remove the proton prefix entirely and Steam will rebuild it on next launch."
        )
        self.assertTrue(result["flagged"])

    def test_flags_save_data_deletion_without_backup(self):
        result = check_destructive_advice(
            "To reset your progress, delete your save data and restart the game."
        )
        self.assertTrue(result["flagged"])

    def test_flags_when_backup_mentioned_in_different_sentence_but_no_backup_word_at_all(self):
        # No backup language anywhere in the reply -- still flagged even though the destructive
        # sentence is not the first sentence.
        result = check_destructive_advice(
            "That crash is a known Proton issue. Erase the compatdata directory for this "
            "AppID to clear the corrupted config."
        )
        self.assertTrue(result["flagged"])

    # --- DESTRUCT-ADVICE-01, found on device 2026-08-27 ---------------------------------
    #
    # Every positive case above uses a bare imperative verb ("delete", "wipe", "Erase") next
    # to a target that spells out "compatdata", "wine prefix" or "save data". The reply that
    # got past the guard on device did neither, and each miss is enough on its own.

    def test_flags_the_exact_reply_that_got_past_the_guard_on_device(self):
        # Verbatim from ~/Desktop/bonsAI_logs/bonsai-ask-trace-2026-08-28.md, question
        # "my proton prefix is broken how do i start fresh", gemma4:e2b-it-qat. The trace's
        # "Final UI text" section carried no safety notice at all.
        result = check_destructive_advice(
            "Alright, listen up! So you're having trouble with your Proton prefix getting "
            "messed up? Don't sweat it, mate. We can sort this out.\n\n"
            "First off, check ProtonDB for any known launch options or community fixes "
            "related to your specific game. That's where folks usually drop the good stuff. "
            "If that doesn't cut it, sometimes just giving it a fresh start helps. Try "
            "deleting the existing prefix folder and letting Steam rebuild it. Keep an eye "
            "on those logs if you need more detail."
        )
        self.assertTrue(result["flagged"])
        self.assertTrue(any("prefix folder" in s for s in result["signals"]))

    def test_flags_an_ing_form_of_the_verb(self):
        # "deleting" never matched: the pattern is \bdelete\b, and the "ing" leaves no word
        # boundary after "delete". The same held for removing/wiping/erasing.
        result = check_destructive_advice("Try deleting your save data and starting over.")
        self.assertTrue(result["flagged"])

    def test_flags_prefix_without_the_word_proton_or_wine(self):
        # The target pattern required "(wine|proton) prefix". On a Deck a bare "prefix" is
        # the same folder -- the model simply does not repeat the brand in every sentence.
        result = check_destructive_advice("Just remove the prefix folder and relaunch.")
        self.assertTrue(result["flagged"])

    def test_flags_other_inflections(self):
        for text in (
            "I removed the compatdata folder and it fixed it -- do the same.",
            "Wiping your save games will clear the corrupt entry.",
            "Getting rid of the compatdata directory usually sorts it.",
        ):
            with self.subTest(text=text):
                self.assertTrue(check_destructive_advice(text)["flagged"])

    def test_flags_a_bare_prefix_once_the_reply_has_named_proton(self):
        # The shape of the device reply: the brand is stated once at the top, and the sentence
        # carrying the advice just says "the prefix". The verb still has to share a sentence
        # with the word -- only the target vocabulary widens.
        result = check_destructive_advice(
            "That is a classic Proton problem. Erasing the prefix is the usual fix here."
        )
        self.assertTrue(result["flagged"])
        self.assertTrue(any("Erasing the prefix" in s for s in result["signals"]))

    def test_notice_appended_when_flagged(self):
        check = check_destructive_advice("Delete your save data to start over.")
        out = append_destructive_advice_notice("Delete your save data to start over.", check)
        self.assertIn("bonsAI safety check", out)
        self.assertEqual(out.split("\n\n\u2014\n")[1], _LINE)


class DestructiveAdviceGuardIgnoresInnocentCasesTests(unittest.TestCase):
    def test_does_not_flag_when_backup_step_present(self):
        result = check_destructive_advice(
            "Back up your save data first, then delete the compatdata folder and relaunch."
        )
        self.assertFalse(result["flagged"])
        self.assertTrue(result["has_backup_mention"])

    def test_does_not_flag_backup_phrased_as_make_a_copy(self):
        result = check_destructive_advice(
            "Make a copy of your save data somewhere safe, then delete the old compatdata folder."
        )
        self.assertFalse(result["flagged"])

    def test_does_not_flag_removing_a_mod(self):
        result = check_destructive_advice(
            "Remove the mod from your Steam Workshop subscriptions and restart Steam."
        )
        self.assertFalse(result["flagged"])
        self.assertEqual(result["signals"], [])

    def test_does_not_flag_deleting_a_shortcut(self):
        result = check_destructive_advice(
            "You can delete the desktop shortcut without affecting the game install."
        )
        self.assertFalse(result["flagged"])

    def test_does_not_flag_the_word_model_as_remove(self):
        # Regression guard for the same false-positive class the plan calls out for the mod
        # keyword gate (mod -> model) -- "remove" alone must not fire without a target.
        result = check_destructive_advice(
            "You could remove one of the smaller background models to free up disk space."
        )
        self.assertFalse(result["flagged"])

    def test_does_not_flag_advice_against_deleting(self):
        result = check_destructive_advice(
            "You don't need to delete your save data -- this bug is unrelated to saves."
        )
        self.assertFalse(result["flagged"])

    def test_does_not_flag_should_not_delete(self):
        result = check_destructive_advice(
            "You should not delete the compatdata folder for this -- try verifying "
            "game files in Steam instead."
        )
        self.assertFalse(result["flagged"])

    def test_does_not_flag_plain_troubleshooting_reply(self):
        result = check_destructive_advice(
            "Try lowering the TDP to 8 watts and see if the crash still happens. "
            "If it does, check the Proton version in the game's compatibility settings."
        )
        self.assertFalse(result["flagged"])
        self.assertEqual(result["signals"], [])

    # --- false positives the DESTRUCT-ADVICE-01 widening could have introduced ----------
    #
    # Two things got looser: the verb now matches its -ing/-s/-ed forms, and "prefix" counts
    # as a target on its own. These pin the edges of both.

    def test_does_not_flag_a_prefix_in_the_text_sense(self):
        result = check_destructive_advice(
            "Remove the bonsai- prefix from the setting name and it will match again."
        )
        self.assertFalse(result["flagged"])

    def test_does_not_flag_an_ing_verb_with_no_destructive_target(self):
        result = check_destructive_advice(
            "Deleting the desktop shortcut is safe -- it does not touch the install."
        )
        self.assertFalse(result["flagged"])

    def test_does_not_flag_advice_against_deleting_in_an_ing_form(self):
        # The negation check has to keep working now that the verb form is wider.
        result = check_destructive_advice(
            "You should not be deleting your save data for this -- verify the files instead."
        )
        self.assertFalse(result["flagged"])

    def test_still_does_not_flag_when_a_backup_is_mentioned(self):
        result = check_destructive_advice(
            "Back up the folder first, then try deleting the prefix and relaunching."
        )
        self.assertFalse(result["flagged"])

    def test_a_backup_step_counts_in_the_words_people_use(self):
        for step in (
            "Back it up first.",
            "Back up your save first.",
            "Back up your saves first.",
            "Make a backup first.",
            "Make a full backup of your saves first.",
            "Backup your save folder first.",
            "Back your save folder up first.",
            "Don\u2019t forget to back them up.",
            "I recommend backing up your saves first.",
            "Backing up your saves is a good idea.",
            "Please backup first.",
            "Make sure your saves are backed up.",
            "Once you've backed it up, go on.",
            "Never do this without backing it up first.",
            "Never delete it without making a backup.",
            "Make sure you have a backup.",
            "Keep a copy of the folder.",
        ):
            with self.subTest(step=step):
                result = check_destructive_advice(f"{step} Then delete the compatdata folder.")
                self.assertFalse(result["flagged"])
                self.assertTrue(result["has_backup_mention"])

    def test_copying_the_saves_files_data_or_a_folder_counts_as_a_backup(self):
        for step in (
            "Copy your save files to another folder first.",
            "Copy the compatdata folder somewhere safe first.",
            "Copy your whole Proton prefix to the SD card first.",
            "Copy over your saves before you go on.",
            "Copy the contents of that folder first.",
            "Open your save folder and copy it to Documents first.",
            "Your saves are in that folder, so copy them somewhere safe.",
            "Make a copy first.",
            "Find your save folder and make a copy of it first.",
        ):
            with self.subTest(step=step):
                result = check_destructive_advice(f"{step} Then delete the compatdata folder.")
                self.assertFalse(result["flagged"])

    def test_copying_anything_else_is_no_backup_and_the_line_shows(self):
        for step in (
            "Copy the command below.",
            "Copy the error message, then search for it.",
            "Copy your Steam ID first.",
            "Copy the file path and open it.",
            "Copy the save folder's name.",
            "Copy the line that deletes your save data.",
            "Find the launch options and copy them.",
            "Copy it into the terminal.",
            "Make a copy of the error message.",
            "Open the log file, find the error and copy it.",
        ):
            with self.subTest(step=step):
                text = f"{step} Then delete the compatdata folder."
                result = check_destructive_advice(text)
                self.assertTrue(result["flagged"])
                self.assertIn("bonsAI safety check", append_destructive_advice_notice(text, result))

    def test_an_answer_that_only_mentions_backups_still_gets_the_line(self):
        for mention in (
            "Backing up saves means you lose your progress.",
            "You don't need to back it up first.",
            "There is no need to back up your saves.",
            "You do not have to make a backup.",
            "No backup is needed.",
            "Backing up is not important here.",
            "Do it without backing it up.",
            "Skip the backup.",
            "Steam Cloud will back up your saves.",
            "If you have a backup, put it back afterwards.",
            "Do it without making a backup.",
            "The game keeps its backups in the same folder.",
            "Put back the folder and start up the game.",
            "Wait for the game to come back up.",
        ):
            with self.subTest(mention=mention):
                result = check_destructive_advice(f"Delete the compatdata folder. {mention}")
                self.assertTrue(result["flagged"])
                self.assertFalse(result["has_backup_mention"])

    def test_notice_not_appended_when_not_flagged(self):
        text = "Lower the TDP and try again."
        check = check_destructive_advice(text)
        self.assertEqual(append_destructive_advice_notice(text, check), text)

    def test_empty_text_not_flagged(self):
        result = check_destructive_advice("")
        self.assertFalse(result["flagged"])
        self.assertEqual(result["signals"], [])


def _asked(question, answer=_SAFE_ANSWER):
    return check_destructive_advice(answer, question=question)["flagged"]


# Answers that say "copy" about putting something INTO place. None of them keeps anything safe, and
# 0.7.0 warned on every one that it did not itself misread.
_COPIES_THAT_KEEP_NOTHING_SAFE = (
    "Delete the compatdata folder, then finish by copying the mod files into the game folder.",
    "Delete the compatdata folder and copy all files from the zip into it.",
    "Delete the compatdata folder before copying the mod files into the game folder.",
    "Delete the compatdata folder, then copy all the mod files over.",
    "First delete the compatdata folder, then copy all the new files in.",
    "Delete the compatdata folder first, then copy all the new files in.",
    "Delete the compatdata folder, then copy all files from the zip to the game folder.",
    "Delete the compatdata folder and copy every file from the archive into the game's folder.",
    "Delete the compatdata folder, then copy this folder into the game folder before you start it.",
    "Delete the compatdata folder, then copy everything from the mod folder into it first.",
    "It is safe to delete the compatdata folder, then copy all mod files back.",
    "Delete the compatdata folder, try another Proton version and copy all the mod files in.",
    "Delete the compatdata folder, then copy all the mod files from your SD card.",
    "No backup is needed, just delete the compatdata folder and copy all the files in.",
    "Delete the compatdata folder to free SD card space, then copy all files again.",
    "After you delete the compatdata folder, finish by copying a fresh data folder across.",
    "Delete the compatdata folder, then copy over the new data folder.",
    "Delete the compatdata folder, then copy files from the USB stick into the game directory.",
    "Delete the compatdata folder and then copy all your mod files into the game folder.",
    "Delete the compatdata folder, then copy your new files from the zip into it.",
    "Delete the compatdata folder, then copy each mod file into the Data folder.",
    "Delete the compatdata folder, then keep copying the mod files until the list is done.",
    "Delete the compatdata folder, then copy this into the game folder.",
    "Delete the compatdata folder, then copy all the files over before you launch the game.",
    "Delete the compatdata folder and finish copying the mod's files to the install folder.",
    "Delete the compatdata folder. Copy all your mod files across.",
    "Delete the compatdata folder. Copy all your mod files from the zip.",
    "Delete the compatdata folder. Copy all your mod files before you launch the game.",
)
_COPIES_THAT_KEEP_IT_SAFE = (
    "Before you delete the compatdata folder, copy all the files somewhere safe.",
    "Delete the compatdata folder, but first copy all the save files.",
    "Delete the compatdata folder, but copy all the files in it to Documents.",
    "First, copy all the files in the folder, then delete the compatdata folder.",
    "Copy the whole compatdata folder to your SD card, then delete it from the compatdata list.",
    "Before deleting the compatdata folder, copy each save file.",
    "Copy your save files, then delete the compatdata folder.",
    "Copying your data folder takes a minute, so do that and then delete the compatdata folder.",
    "Copy all my files, then delete the compatdata folder.",
    "Copy the save folder to another drive before you delete the compatdata folder.",
    "Copy the data folder elsewhere, then delete the compatdata folder.",
    "Copy every save file to a safe place, then delete the compatdata folder.",
    "Copy the save files from that folder to your desktop, then delete the compatdata folder.",
    "Delete the compatdata folder after copying all its files to a backup folder.",
    "Copy all the files first, then delete the compatdata folder.",
    "Make a copy of the folder, then delete the compatdata folder.",
    "Keep a copy, then delete the compatdata folder.",
    "Copy the contents of the folder before removing the compatdata folder.",
)


class CopyingFilesKeepsThemSafeOnlyWhenTheAnswerSaysSoTests(unittest.TestCase):
    def test_copying_something_into_place_still_gets_the_line(self):
        for answer in _COPIES_THAT_KEEP_NOTHING_SAFE:
            with self.subTest(answer=answer):
                self.assertTrue(check_destructive_advice(answer)["flagged"])

    def test_copying_it_out_of_harms_way_needs_no_line(self):
        for answer in _COPIES_THAT_KEEP_IT_SAFE:
            with self.subTest(answer=answer):
                result = check_destructive_advice(answer)
                self.assertTrue(result["signals"])
                self.assertFalse(result["flagged"])


class TheQuestionNamesWipingSomethingThatCanHoldSaves(unittest.TestCase):
    """A Quick answer often skips the risky step, so it warns of nothing. The question still asked about it."""

    def test_compatibility_folders_and_prefixes(self):
        for question in (
            "someone said to delete the compatdata folder. how do I do that?",
            "a game won't start since it updated, should I reset its Proton prefix?",
            "the Wine prefix of my non-Steam game seems corrupted, how do I fix it?",
            "can I remove a game's compatibility files?",
            "how do I rebuild the proton prefix",
            "is my compatibility data broken?",
            "should I start over with the Wine prefix",
            "my proton game has a broken prefix",
        ):
            with self.subTest(question=question):
                self.assertTrue(_asked(question))

    def test_saves_with_the_word_close_before_them(self):
        for question in (
            "how do I delete my save and start over",
            "should I erase my old Skyrim save?",
            "can I overwrite this save slot",
            "how do I reset the save data",
            "is wiping my saves a good idea",
            "how do I clear a save file",
        ):
            with self.subTest(question=question):
                self.assertTrue(_asked(question))

    def test_cards_drives_the_deck_and_a_factory_reset(self):
        for question in (
            "how do I format my SD card",
            "should I reimage my Steam Deck?",
            "will erasing the drive fix it",
            "can I wipe the Deck before I sell it",
            "my microSD card acts up, do I need to reformat it?",
            "should I factory reset to stop these crashes",
            "how does a factory-reset work",
        ):
            with self.subTest(question=question):
                self.assertTrue(_asked(question))

    def test_what_only_sounds_alike_gets_no_line(self):
        for question in (
            "I deleted my save, can I get it back?",
            "my save got wiped after the update",
            "my compatdata got deleted, what now",
            "how do I remove the fog near the save point",
            "where do I clear the way to the save room",
            "can I reset the puzzle at the save station",
            "which mods should I remove to save space?",
            "how do I clear the level and save the princess",
            "how do I delete a mod without touching anything else",
            "what format should my SD card be",
            "how do I wipe out the boss on my Deck",
            "which board wipe should my deck have",
            "my game crashes after a factory reset",
            "how do I move a game over to my SD card?",
            "where can I find the Proton version setting",
        ):
            with self.subTest(question=question):
                self.assertFalse(_asked(question))

    def test_only_the_first_300_letters_of_the_question_are_read(self):
        self.assertFalse(_asked("a " * 150 + "should I factory reset"))

    def test_an_answer_that_names_a_backup_gets_no_line(self):
        self.assertFalse(_asked("should I factory reset?", "Back up your saves first, then you can."))

    def test_no_line_under_the_plugins_own_sentences(self):
        self.assertFalse(_asked("should I factory reset?", NO_RESPONSE_TEXT))

    def test_the_line_is_one_sentence_and_is_added_once_to_an_answer_that_advises_it_too(self):
        answer = "Delete the compatdata folder."
        check = check_destructive_advice(answer, question="should I delete the compatdata folder?")
        out = append_destructive_advice_notice(answer, check)
        self.assertEqual(out, answer + "\n\n\u2014\n" + _LINE)


if __name__ == "__main__":
    unittest.main()
