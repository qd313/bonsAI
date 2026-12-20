"""
Title: Support for the KB answer eval harness tests

Purpose: Hold the two things every eval-harness test file needs the same way: loading the harness script
         as a module, and the small builders for a minimal sample result and a minimal case.
Used for: the tests/test_eval_kb_answers_*.py files. Not a test itself: the runner only collects test_*.py.
Solves: Five test files repeating the same set-up, and one class lending its builders to the others.
Does not: Run anything on its own, or touch Ollama.
"""

from script_loader import load_script


def _load_eval_module():
    return load_script("eval_kb_answers", register=True)


class EvalSampleBuilders:
    """Mix-in: needs `self.mod` (the loaded harness module)."""

    def _sample(self, **overrides):
        """A minimal SampleResult; every field the dataclass needs, override what a test cares about."""
        mod = self.mod
        base = dict(
            case_id="c1",
            sample=1,
            success=True,
            elapsed_s=1.0,
            model="m",
            reply="hello",
            kb_attached=True,
            cards=[],
            card_ok=None,
            attached_ok=None,
            mention_hits=[],
            mention_ok=None,
            notsay_hits=[],
            notsay_ok=None,
            fence_present=False,
            fence_ok=None,
            branches_present=False,
            branches_ok=None,
            payload_bytes=None,
            prompt_eval_tokens=None,
            system_prompt_chars=None,
            window_warning=False,
            prompt_tokens_est=None,
        )
        base.update(overrides)
        return mod.SampleResult(**base)

    def _case(self, **overrides):
        """A minimal Case; every field the dataclass needs, override what a test cares about."""
        mod = self.mod
        base = dict(
            id="c1",
            app_id="1",
            app_name="Game",
            ask_mode="strategy",
            question="q",
            expect_card=None,
            must_mention=[],
            must_not_say=[],
            expect_fence=None,
            expect_branches=None,
            expect_attached=None,
            note="",
        )
        base.update(overrides)
        return mod.Case(**base)
