"""Title: Deck download brake (what it applies, what it refuses, when it undoes)

Purpose: Test scripts/deck/deck_netblock.py without a Deck. A pretend Deck (a list of every command asked, with
    answers set by each test) stands in for sudo, nft, systemd-run, the name server and the network, so the tests
    prove the exact commands sent and their order: private, router and name-server addresses never reach the rule
    text; seconds are capped at 120; the undo timer is armed before the first rule; a table or timer already in
    place stops the run before anything changes; a failed self-check undoes at once; --probe only reads.
Used for: the security read of the script before its first use on the Deck (plan 109, lane TA1).
Solves: A script that cuts the Deck's own network must be proven narrow and self-undoing on the PC first.
Does not: Send a real command, resolve a real name or open a real connection. It cannot prove that nft accepts the
    rule text or that a real download slows to about 50 KB a second: the first Deck use measures that.
"""

import importlib.util
import ipaddress
import re
import unittest
import unittest.mock
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location("deck_netblock", ROOT / "scripts" / "deck" / "deck_netblock.py")
nb = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(nb)

# Real-looking public addresses: the ipaddress module calls the documentation ranges (203.0.113.0/24 and the like)
# non-global, so they cannot stand in for a public address here.
PUBLIC = {name: ["93.184.%d.%d" % (i + 1, 10)] for i, name in enumerate(nb.DOWNLOAD_SITES)}
PUBLIC["huggingface.co"].append("2606:4700:10::6814:1")
OUTSIDE = {"example.com": ["151.101.1.1"], "www.wikipedia.org": ["151.101.2.2"], "ollama.com": ["151.101.3.3"]}


class FakeHost:
    def __init__(self, sudo=True, nft=True, systemd_run=True, table=False, timer=False, names=None,
                 protected=(), connects=None, apply_ok=True):
        self.calls = []
        self.sudo, self.nft, self.systemd_run = sudo, nft, systemd_run
        self.table, self.timer = table, timer
        self.names = dict(names if names is not None else {**PUBLIC, **OUTSIDE})
        self.protected_set = set(protected)
        self.connects = connects  # function (ip) -> bool; default: named fail, everything else answers
        self.apply_ok = apply_ok
        self.rules_text = None
        self.resolved = []
        self.timer_loaded_after_arm = False

    def run(self, argv, stdin_text=None):
        self.calls.append(list(argv))
        if argv[:2] == ["sudo", "-n"]:
            if not self.sudo:
                return 1, "sudo: a password is required"
            cmd = argv[2:]
            if cmd == ["true"]:
                return 0, ""
            if cmd[0] == "nft" and not self.nft:
                return 1, "sudo: nft: command not found"
            if cmd == ["nft", "--version"]:
                return 0, "nftables v1.0.9 (Old Doldrums)"
            if cmd[:4] == ["nft", "list", "table", "inet"]:
                return (0, "table inet bonsai_netblock") if self.table else (1, "No such file or directory")
            if cmd[:2] == ["nft", "-f"]:
                self.rules_text = stdin_text
                if not self.apply_ok:
                    return 1, "Error: syntax"
                self.table = True
                return 0, ""
            if cmd[:3] == ["nft", "delete", "table"]:
                if self.table:
                    self.table = False
                    return 0, ""
                return 1, "No such file or directory"
            if cmd[0] == "systemd-run":
                self.timer = True
                return 0, "Running timer as unit: bonsai-netblock-undo.timer"
            if cmd[:2] == ["systemctl", "stop"]:
                self.timer = False
                return 0, ""
        if argv[:1] == ["systemd-run"] and argv[1:] == ["--version"]:
            return (0, "systemd 255") if self.systemd_run else (127, "not found")
        if argv[:2] == ["systemctl", "show"]:
            if "LoadState" in argv:
                return 0, "loaded" if self.timer and argv[-1].endswith(".timer") else "not-found"
            if "ActiveState" in argv:
                return 0, "active" if self.timer else "inactive"
        raise AssertionError("an unexpected command: %r" % (argv,))

    def resolve(self, name):
        self.resolved.append(name)
        if name not in self.names:
            raise OSError("no such name")
        return list(self.names[name])

    def connect(self, ip, port, timeout):
        if self.connects:
            return self.connects(ip)
        # A working rule: a block makes every address in its sets fail, a slow rule lets them connect.
        in_rule = set(re.findall(r"([0-9a-f:.]+) timeout", self.rules_text or ""))
        return not ("hook output" in (self.rules_text or "") and ip in in_rule)

    def now(self):
        return 1_000_000.0

    def protected(self):
        return set(self.protected_set)

    # Helpers for the tests.
    def index_of(self, *prefix):
        for i, call in enumerate(self.calls):
            if call[: len(prefix)] == list(prefix):
                return i
        return -1


def run_main(host, *argv):
    lines = []
    code = nb.main(list(argv), host=host, out=lines.append)
    return code, "\n".join(lines)


class RefusalOfAddresses(unittest.TestCase):
    def test_private_local_and_link_local_addresses_never_reach_the_rule(self):
        names = {**PUBLIC, **OUTSIDE}
        names["github.com"] = ["192.168.86.1", "10.0.0.5", "127.0.0.1", "169.254.1.1", "100.64.0.9",
                               "fe80::1", "::1", "fd00::5", "224.0.0.1", "::ffff:192.168.1.1", "140.82.112.3"]
        host = FakeHost(names=names)
        code, text = run_main(host, "block", "--seconds", "20")
        self.assertEqual(code, 0)
        added = {a for a in re.findall(r"\b([0-9a-fA-F:.]+) timeout", host.rules_text)}
        self.assertIn("140.82.112.3", added)
        for text_ip in added:
            ip = ipaddress.ip_address(text_ip)
            self.assertTrue(ip.is_global and not ip.is_private and not ip.is_multicast, text_ip)
        for refused in ("192.168.86.1", "10.0.0.5", "127.0.0.1", "169.254.1.1", "100.64.0.9", "fe80::1", "::1",
                        "fd00::5", "224.0.0.1", "192.168.1.1"):
            self.assertNotIn(refused, host.rules_text)
            self.assertIn("refused", text)

    def test_the_router_a_name_server_and_the_ssh_peer_are_refused_even_when_public(self):
        names = {**PUBLIC, **OUTSIDE}
        names["github.com"] = ["140.82.112.3", "8.8.8.8", "1.1.1.1", "198.18.0.1"]
        names["huggingface.co"] = ["52.0.0.9", "9.9.9.9"]
        host = FakeHost(names=names, protected={"8.8.8.8", "1.1.1.1", "9.9.9.9"})
        code, text = run_main(host, "block", "--seconds", "20")
        self.assertEqual(code, 0)
        for kept_out in ("8.8.8.8", "1.1.1.1", "9.9.9.9"):
            self.assertNotIn(kept_out, host.rules_text)
            self.assertIn("the router, a name server or the SSH peer", text)
        self.assertIn("140.82.112.3", host.rules_text)

    def test_stops_with_nothing_changed_when_both_lookup_sites_resolve_only_to_refused_addresses(self):
        names = {**PUBLIC, **OUTSIDE, "github.com": ["192.168.86.1"], "huggingface.co": ["10.1.1.1"]}
        host = FakeHost(names=names)
        code, text = run_main(host, "block", "--seconds", "20")
        self.assertEqual(code, 2)
        self.assertIsNone(host.rules_text)
        self.assertEqual(host.index_of("sudo", "-n", "systemd-run"), -1)
        self.assertIn("Nothing was changed", text)

    def test_only_the_fixed_names_are_ever_resolved_and_no_option_adds_one(self):
        host = FakeHost()
        run_main(host, "block", "--seconds", "20")
        self.assertTrue(set(host.resolved) <= set(nb.DOWNLOAD_SITES) | set(nb.OUTSIDE_SITES))
        self.assertTrue({"huggingface.co", "github.com"} <= set(nb.DOWNLOAD_SITES))
        for flag in (["--site", "evil.example"], ["--host", "x"], ["evil.example"]):
            with self.assertRaises(SystemExit):
                nb.main(["block"] + flag, host=FakeHost(), out=lambda _l: None)

    def test_the_outside_check_never_uses_an_address_the_rule_blocks(self):
        names = {**PUBLIC, **OUTSIDE, "example.com": [PUBLIC["github.com"][0]]}
        host = FakeHost(names=names)
        code, text = run_main(host, "block", "--seconds", "20")
        self.assertEqual(code, 0)
        self.assertNotIn("example.com", text.split("self-check: outside site answered")[-1])


class SecondsAndTimer(unittest.TestCase):
    def test_seconds_are_capped_at_120_in_the_elements_and_the_timer(self):
        host = FakeHost()
        code, text = run_main(host, "slow", "--seconds", "9999")
        self.assertEqual(code, 0)
        self.assertIn("capped at 120", text)
        self.assertIn("timeout 120s", host.rules_text)
        self.assertNotIn("9999", host.rules_text)
        arm = host.calls[host.index_of("sudo", "-n", "systemd-run")]
        self.assertIn("--on-active=%ds" % (120 + nb.TIMER_SLACK_S), arm)

    def test_zero_or_negative_seconds_are_refused_before_anything_runs(self):
        for bad in ("0", "-5"):
            host = FakeHost()
            code, _ = run_main(host, "block", "--seconds", bad)
            self.assertEqual(code, 2)
            self.assertEqual(host.calls, [])

    def test_the_undo_timer_is_armed_before_the_first_rule_goes_in(self):
        host = FakeHost()
        code, _ = run_main(host, "block", "--seconds", "20")
        self.assertEqual(code, 0)
        arm = host.index_of("sudo", "-n", "systemd-run")
        rules = host.index_of("sudo", "-n", "nft", "-f")
        self.assertGreaterEqual(arm, 0)
        self.assertGreater(rules, arm)
        armed = host.calls[arm]
        self.assertIn("--unit=%s" % nb.TIMER, armed)
        self.assertEqual(armed[-5:], ["nft", "delete", "table", "inet", nb.TABLE])

    def test_no_rule_goes_in_when_the_timer_cannot_be_armed(self):
        host = FakeHost()
        original = host.run

        def run(argv, stdin_text=None):
            if argv[:3] == ["sudo", "-n", "systemd-run"]:
                host.calls.append(list(argv))
                return 1, "Failed to start transient timer"
            return original(argv, stdin_text)

        host.run = run
        code, text = run_main(host, "block", "--seconds", "20")
        self.assertEqual(code, 3)
        self.assertIsNone(host.rules_text)
        self.assertIn("no rule was put in", text)


class Refusals(unittest.TestCase):
    def test_refuses_to_start_when_its_table_or_its_timer_already_exists_and_changes_nothing(self):
        for mode, leftover in (("block", {"table": True}), ("slow", {"timer": True})):
            host = FakeHost(**leftover)
            code, text = run_main(host, mode, "--seconds", "20")
            self.assertEqual(code, 2)
            self.assertIn("already in place", text)
            self.assertIsNone(host.rules_text)
            for changing in (("systemd-run",), ("nft", "delete"), ("systemctl", "stop")):
                self.assertEqual(host.index_of("sudo", "-n", *changing), -1)
            self.assertEqual((host.table, host.timer), (leftover.get("table", False), leftover.get("timer", False)))

    def test_without_passwordless_sudo_it_stops_and_says_run_setup_dev(self):
        host = FakeHost(sudo=False)
        code, text = run_main(host, "block", "--seconds", "20")
        self.assertEqual(code, 2)
        self.assertIn("run setup-dev", text.lower())
        self.assertEqual(host.calls, [["sudo", "-n", "true"]])

    def test_without_nft_it_stops_and_names_no_other_tool_as_a_fallback(self):
        host = FakeHost(nft=False)
        code, text = run_main(host, "block", "--seconds", "20")
        self.assertEqual(code, 2)
        self.assertIn("nft is missing", text)
        self.assertEqual(host.index_of("sudo", "-n", "systemd-run"), -1)
        self.assertIsNone(host.rules_text)
        for call in host.calls:
            self.assertNotIn("tc", call)
            self.assertNotIn("iptables", call)

    def test_without_systemd_run_it_stops_before_any_rule(self):
        host = FakeHost(systemd_run=False)
        code, text = run_main(host, "block", "--seconds", "20")
        self.assertEqual(code, 2)
        self.assertIn("no way to undo", text)
        self.assertIsNone(host.rules_text)


class SelfCheckUndoes(unittest.TestCase):
    def test_a_block_that_does_not_block_is_undone_at_once(self):
        host = FakeHost(connects=lambda ip: True)  # every site still answers: the rule did nothing
        code, text = run_main(host, "block", "--seconds", "20")
        self.assertEqual(code, 3)
        self.assertIn("FAILED and undone", text)
        self.assertFalse(host.table)
        self.assertFalse(host.timer)
        self.assertIn("removed", text)

    def test_a_rule_that_also_cuts_an_outside_site_is_undone_at_once(self):
        host = FakeHost(connects=lambda ip: False)  # nothing answers, not even the outside sites
        code, text = run_main(host, "block", "--seconds", "20")
        self.assertEqual(code, 3)
        self.assertIn("outside site did not answer", text)
        self.assertFalse(host.table)
        self.assertFalse(host.timer)

    def test_a_slow_rule_that_acts_like_a_block_is_undone(self):
        host = FakeHost(connects=lambda ip: ip in {a for ips in OUTSIDE.values() for a in ips})
        code, text = run_main(host, "slow", "--seconds", "20")
        self.assertEqual(code, 3)
        self.assertFalse(host.table)

    def test_nft_refusing_the_rule_text_undoes_and_leaves_no_timer(self):
        host = FakeHost(apply_ok=False)
        code, text = run_main(host, "block", "--seconds", "20")
        self.assertEqual(code, 3)
        self.assertIn("nft refused", text)
        self.assertFalse(host.timer)
        self.assertFalse(host.table)

    def test_a_session_killed_after_the_rules_are_in_undoes_before_it_dies(self):
        host = FakeHost()

        def killed(ip, port, timeout):
            raise KeyboardInterrupt()

        host.connect = killed
        with self.assertRaises(KeyboardInterrupt):
            run_main(host, "block", "--seconds", "20")
        self.assertFalse(host.table)  # a kill that cannot be caught is left to the root timer armed before the rules
        self.assertFalse(host.timer)

    def test_a_good_block_stays_in_place_and_reports_the_undo_time(self):
        host = FakeHost()
        code, text = run_main(host, "block", "--seconds", "20")
        self.assertEqual(code, 0)
        self.assertTrue(host.table and host.timer)
        self.assertEqual(host.index_of("sudo", "-n", "nft", "delete"), -1)
        for needle in ("mode      : block", "huggingface.co", "github.com", "seconds   : 20", "undo      :",
                       "named sites failed within 3 s", "removed   : nothing yet"):
            self.assertIn(needle, text)


class RuleText(unittest.TestCase):
    def test_block_drops_only_outgoing_port_443_to_the_sets(self):
        text = nb.build_ruleset("block", ["93.184.1.10", "2606:4700::1"], 20)
        self.assertIn(f"add table inet {nb.TABLE}", text)
        self.assertIn("hook output", text)
        self.assertNotIn("hook input", text)
        self.assertIn("ip daddr @sites4 tcp dport 443 drop", text)
        self.assertIn("ip6 daddr @sites6 tcp dport 443 drop", text)
        self.assertIn("93.184.1.10 timeout 20s", text)
        self.assertIn("2606:4700::1 timeout 20s", text)

    def test_slow_limits_only_incoming_port_443_from_the_sets_to_50_kb_a_second(self):
        text = nb.build_ruleset("slow", ["93.184.1.10"], 120)
        self.assertIn("hook input", text)
        self.assertNotIn("hook output", text)
        self.assertIn("ip saddr @sites4 tcp sport 443 limit rate over 50 kbytes/second", text)
        self.assertTrue(all(line.startswith("add ") for line in text.strip().splitlines()))
        self.assertNotIn("delete", text)
        self.assertNotIn("flush", text)


class ProtectedAddresses(unittest.TestCase):
    def test_the_router_name_servers_and_ssh_peer_are_read_from_the_deck(self):
        files = {
            "/proc/net/route": "Iface\tDestination\tGateway\tFlags\nwlan0\t00000000\t0101A8C0\t0003\nwlan0\t0001A8C0\t00000000\t0001",
            "/proc/net/ipv6_route": "00000000000000000000000000000000 00 00000000000000000000000000000000 00 "
                                    "fe800000000000000000000000000001 00000400 00000001 00000000 00000003 wlan0",
            "/etc/resolv.conf": "# comment\nnameserver 192.168.1.1\nnameserver 9.9.9.9\nsearch lan",
        }
        original = nb._read_lines
        nb._read_lines = lambda path: files.get(path, "").splitlines()
        try:
            with unittest.mock.patch.dict("os.environ", {"SSH_CONNECTION": "203.0.113.4 51000 192.168.1.20 22"}):
                found = nb.Host().protected()
        finally:
            nb._read_lines = original
        self.assertTrue({"192.168.1.1", "fe80::1", "9.9.9.9", "203.0.113.4"} <= found)


class ProbeAndUndo(unittest.TestCase):
    READ_ONLY = (["sudo", "-n", "true"], ["sudo", "-n", "nft", "--version"], ["systemd-run", "--version"],
                 ["sudo", "-n", "nft", "list", "table", "inet", nb.TABLE])

    def test_probe_only_reads_and_reports_sudo_and_nft(self):
        host = FakeHost()
        code, text = run_main(host, "--probe")
        self.assertEqual(code, 0)
        for call in host.calls:
            self.assertTrue(call in [list(c) for c in self.READ_ONLY] or call[:2] == ["systemctl", "show"], call)
        self.assertIsNone(host.rules_text)
        self.assertEqual(host.resolved, [])
        self.assertFalse(host.table or host.timer)
        self.assertIn("sudo -n   : there", text)
        self.assertIn("nft       : nftables", text)

    def test_probe_reports_a_missing_nft_and_a_missing_sudo_without_changing_anything(self):
        for host, word in ((FakeHost(nft=False), "MISSING"), (FakeHost(sudo=False), "NOT there")):
            code, text = run_main(host, "--probe")
            self.assertEqual(code, 2)
            self.assertIn(word, text)
            self.assertFalse(host.table or host.timer)

    def test_probe_leaves_an_existing_table_and_timer_alone(self):
        host = FakeHost(table=True, timer=True)
        code, text = run_main(host, "--probe")
        self.assertIn("already in place: table, timer", text)
        self.assertTrue(host.table and host.timer)

    def test_probe_with_an_action_is_refused(self):
        with self.assertRaises(SystemExit):
            nb.main(["block", "--probe"], host=FakeHost(), out=lambda _l: None)

    def test_undo_removes_the_table_and_the_timer_and_says_so(self):
        host = FakeHost(table=True, timer=True)
        code, text = run_main(host, "undo")
        self.assertEqual(code, 0)
        self.assertFalse(host.table or host.timer)
        self.assertIn("table inet bonsai_netblock", text)
        self.assertIn("timer unit", text)

    def test_undo_with_nothing_in_place_says_nothing_to_remove(self):
        host = FakeHost()
        code, text = run_main(host, "undo")
        self.assertEqual(code, 0)
        self.assertIn("nothing", text)

    def test_nothing_runs_without_an_action_or_probe(self):
        with self.assertRaises(SystemExit):
            nb.main([], host=FakeHost(), out=lambda _l: None)


if __name__ == "__main__":
    unittest.main()
