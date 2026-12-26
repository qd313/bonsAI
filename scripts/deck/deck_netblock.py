#!/usr/bin/env python3
"""Title: Deck download brake (slow or block the library's download sites for at most two minutes)

Purpose: Make the Deck's own network to the sites the knowledge library comes from slow (about 50 KB a second)
    or dead, for a short time, so a 5.9 MB download takes about two minutes instead of 1.5 seconds. Then
    "cancel part way", "two jobs at once" and "cancel while connecting" can be tried on a real, slow download.
Used for: the plan 109 Deck checks of the library download's Cancel. Piped to the Deck like deck_send_ask.py. The
    flags MUST sit inside the quoted remote command (see Run with below).
Solves: On a fast line the library installs before a person can press Cancel, so those cases were never caught.
Does not: Touch any site but the fixed list in DOWNLOAD_SITES (no option adds a name). Touch the router, the name
    server, the SSH peer or any private, local or link-local address (they are refused, so SSH cannot be cut).
    Use tc, the hosts file or iptables. Ask for or take a password. Leave anything on disk. Run for more than 120
    seconds. Start when its own table or timer is already there.

How it works: nftables only, in its own table `inet bonsai_netblock`, in memory, so a restart clears it. Each
    address sits in a set with a kernel timeout equal to the seconds asked (capped at MAX_SECONDS), and a root timer
    (`systemd-run --on-active`, unit bonsai-netblock-undo) that deletes the table is armed BEFORE any rule goes in, so
    a dead session still undoes. `block` drops outgoing port 443 traffic to the addresses; `slow` drops incoming
    port 443 traffic from them above SLOW_KBYTES_PER_S. After applying, `apply_and_check()` tests itself (block: a
    named site must fail within 3 seconds; slow: it must still connect; both: an outside site must answer) and
    `undo_all()` runs at once if the test fails. As root it runs only: nft (list, add table and set and chain and
    rule from stdin, delete table), systemd-run (the timer) and systemctl (stop the timer). Everything else runs as
    the Deck user. All system calls go through `Host`, so tests replace it.

Run with (from the PC, flags inside the quotes; the Deck must have had setup-dev run once):

    ssh deck@<ip> 'python3 - --probe'          < scripts/deck/deck_netblock.py   # changes nothing
    ssh deck@<ip> 'python3 - block --seconds 20'  < scripts/deck/deck_netblock.py
    ssh deck@<ip> 'python3 - slow --seconds 120'  < scripts/deck/deck_netblock.py
    ssh deck@<ip> 'python3 - undo'             < scripts/deck/deck_netblock.py
"""
import argparse
import ipaddress
import os
import signal
import socket
import struct
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor

TABLE = "bonsai_netblock"
TIMER = "bonsai-netblock-undo"
MAX_SECONDS = 120
DEFAULT_SECONDS = 30
TIMER_SLACK_S = 3
SLOW_KBYTES_PER_S = 50
CHECK_TIMEOUT_S = 3

# The only names this script ever resolves or touches. First two: where the library is looked up
# (knowledge_base_schema.py: DEFAULT_MANIFEST_HF_URL, DEFAULT_MANIFEST_GITHUB_URL). The rest: the file sites those two
# hand the download to. Read on 2026-12-01 from the real addresses with header-only requests: github.com sends to
# release-assets.githubusercontent.com (objects.githubusercontent.com before 2026-11), huggingface.co to
# us.aws.cdn.hf.co; the other Hugging Face file sites are the ones it has used or may use in another region.
DOWNLOAD_SITES = (
    "huggingface.co",
    "github.com",
    "release-assets.githubusercontent.com",
    "objects.githubusercontent.com",
    "us.aws.cdn.hf.co",
    "eu.aws.cdn.hf.co",
    "cas-bridge.xethub.hf.co",
    "cdn-lfs.hf.co",
)
# Only asked, never blocked: an unrelated site that must still answer after the rule is in place.
OUTSIDE_SITES = ("example.com", "www.wikipedia.org", "ollama.com")

SETUP_DEV_MESSAGE = ("Stopped: the Deck will not run admin commands without a password, and this script never "
                     "asks for one. Run setup-dev (scripts/setup-dev.ps1) from the PC once, then try again.")


class Failed(Exception):
    """A step did not work; the caller undoes whatever is in place and reports this text."""


class Host:
    """Every system call of the script. Tests replace this class; nothing else here touches the machine."""

    def run(self, argv, stdin_text=None):
        try:
            done = subprocess.run(argv, input=stdin_text, stdin=None if stdin_text is not None else subprocess.DEVNULL,
                                  capture_output=True, text=True, timeout=20)
        except (OSError, subprocess.SubprocessError) as exc:
            return 127, str(exc)
        return done.returncode, (done.stdout + done.stderr).strip()

    def resolve(self, name):
        infos = socket.getaddrinfo(name, 443, proto=socket.IPPROTO_TCP)
        return sorted({info[4][0].split("%")[0] for info in infos})

    def connect(self, ip, port, timeout):
        try:
            with socket.create_connection((ip, port), timeout=timeout):
                return True
        except OSError:
            return False

    def now(self):
        return time.time()

    def protected(self):
        """The router, the name servers and the SSH peer: addresses that must never be dropped."""
        found = set()
        for row in _read_lines("/proc/net/route")[1:]:
            f = row.split()
            if len(f) > 2 and f[1] == "00000000":
                found.add(socket.inet_ntoa(struct.pack("<L", int(f[2], 16))))
        for row in _read_lines("/proc/net/ipv6_route"):
            f = row.split()
            if len(f) > 4 and f[0] == "0" * 32 and f[1] == "00":
                found.add(str(ipaddress.IPv6Address(int(f[4], 16))))
        for path in ("/etc/resolv.conf", "/run/systemd/resolve/resolv.conf"):
            for row in _read_lines(path):
                f = row.split()
                if len(f) > 1 and f[0] == "nameserver":
                    found.add(f[1].split("%")[0])
        found.add((os.environ.get("SSH_CONNECTION") or "").split(" ")[0])
        return {text for text in found if text}


def _read_lines(path):
    try:
        with open(path, encoding="utf-8", errors="replace") as handle:
            return handle.read().splitlines()
    except (OSError, ValueError):
        return []


def refusal_reason(ip, protected):
    """Why this address must not be touched, or '' when it is a public address that is not ours to keep."""
    if ip.version == 6 and ip.ipv4_mapped:
        ip = ip.ipv4_mapped
    if str(ip) in protected:
        return "the router, a name server or the SSH peer"
    if (ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast or ip.is_reserved
            or ip.is_unspecified or not ip.is_global):
        return "a private, local or link-local address"
    return ""


def resolve_sites(host, names, protected):
    """(addresses by name, refused [(name, address, why)], names that did not resolve). Public addresses only."""
    found, refused, missing = {}, [], []
    for name in names:
        try:
            texts = host.resolve(name)
        except OSError:
            missing.append(name)
            continue
        for text in texts:
            try:
                ip = ipaddress.ip_address(text)
            except ValueError:
                continue
            why = refusal_reason(ip, protected)
            if why:
                refused.append((name, text, why))
            else:
                found.setdefault(name, []).append(str(ip))
        if name not in found:
            missing.append(name)
    return found, refused, missing


def build_ruleset(mode, addresses, seconds):
    """The nft script for one run. Only addresses that passed refusal_reason() ever get here."""
    t = f"inet {TABLE}"
    v4 = sorted({a for a in addresses if ":" not in a})
    v6 = sorted({a for a in addresses if ":" in a})
    lines = [f"add table {t}"]
    for label, kind, group in (("sites4", "ipv4_addr", v4), ("sites6", "ipv6_addr", v6)):
        lines.append(f"add set {t} {label} {{ type {kind}; flags timeout; }}")
        if group:
            elements = ", ".join(f"{a} timeout {seconds}s" for a in group)
            lines.append(f"add element {t} {label} {{ {elements} }}")
    if mode == "block":
        lines.append(f"add chain {t} out {{ type filter hook output priority 0; policy accept; }}")
        lines.append(f"add rule {t} out ip daddr @sites4 tcp dport 443 drop")
        lines.append(f"add rule {t} out ip6 daddr @sites6 tcp dport 443 drop")
    else:
        brake = f"limit rate over {SLOW_KBYTES_PER_S} kbytes/second burst 10 kbytes drop"
        lines.append(f"add chain {t} in {{ type filter hook input priority 0; policy accept; }}")
        lines.append(f"add rule {t} in ip saddr @sites4 tcp sport 443 {brake}")
        lines.append(f"add rule {t} in ip6 saddr @sites6 tcp sport 443 {brake}")
    return "\n".join(lines) + "\n"


def sudo(host, *argv, stdin_text=None):
    return host.run(["sudo", "-n", *argv], stdin_text)


def have_admin(host):
    return sudo(host, "true")[0] == 0


def state_in_place(host):
    """What of our own is already there: a list such as ['table', 'timer'] (empty when nothing)."""
    there = []
    if sudo(host, "nft", "list", "table", "inet", TABLE)[0] == 0:
        there.append("table")
    for unit in (f"{TIMER}.timer", f"{TIMER}.service"):
        rc, text = host.run(["systemctl", "show", "-p", "LoadState", "--value", unit])
        if rc == 0 and text.strip() == "loaded":
            there.append("timer" if unit.endswith(".timer") else "timer service")
    return there


def undo_all(host):
    """Delete our table and stop our timer. Returns what was really removed."""
    removed = []
    if sudo(host, "nft", "delete", "table", "inet", TABLE)[0] == 0:
        removed.append(f"table inet {TABLE}")
    for unit in (f"{TIMER}.timer", f"{TIMER}.service"):
        rc, text = host.run(["systemctl", "show", "-p", "LoadState", "--value", unit])
        if rc == 0 and text.strip() == "loaded" and sudo(host, "systemctl", "stop", unit)[0] == 0:
            removed.append(f"timer unit {unit}")
    return removed


def arm_timer(host, seconds):
    """The root timer that deletes the table. Armed before any rule so a killed session still undoes."""
    rc, text = sudo(host, "systemd-run", f"--unit={TIMER}", f"--on-active={seconds + TIMER_SLACK_S}s", "--collect",
                    "--description=bonsAI test: undo the download brake", "nft", "delete", "table", "inet", TABLE)
    if rc != 0:
        raise Failed(f"could not arm the undo timer, so no rule was put in: {text}")
    rc, text = host.run(["systemctl", "show", "-p", "ActiveState", "--value", f"{TIMER}.timer"])
    if rc != 0 or text.strip() != "active":
        raise Failed("the undo timer is not running, so no rule was put in")


def _pick(ips):
    """One address to test with: an IPv4 one when there is one (the Deck may have no IPv6 route)."""
    return next((a for a in ips if ":" not in a), ips[0])


def self_check(host, mode, found, outside_found):
    """Raise Failed unless the rule acts as asked. Returns a plain-words line per check."""
    named = [(n, _pick(ips)) for n, ips in sorted(found.items())]
    outside = [(n, _pick(ips)) for n, ips in sorted(outside_found.items())]
    with ThreadPoolExecutor(max_workers=max(1, len(named) + len(outside))) as pool:
        jobs = [(n, pool.submit(host.connect, ip, 443, CHECK_TIMEOUT_S)) for n, ip in named + outside]
        results = {n: job.result() for n, job in jobs}
    named_ok = [n for n, _ in named if results[n]]
    out_ok = [n for n, _ in outside if results[n]]
    notes = []
    if mode == "block":
        if named_ok:
            raise Failed("the block did not work: " + ", ".join(named_ok) + " still answered")
        notes.append(f"named sites failed within {CHECK_TIMEOUT_S} s, as wanted ({len(named)} tried)")
    else:
        if named and not named_ok:
            raise Failed("the slow rule acts like a block: no named site connected")
        notes.append(f"named sites still connect ({len(named_ok)} of {len(named)}); only the speed is held")
    if not out_ok:
        raise Failed("an outside site did not answer, so the rule may be cutting more than it should")
    notes.append("outside site answered: " + ", ".join(out_ok))
    return notes


def apply_and_check(host, mode, seconds, found, outside_found):
    arm_timer(host, seconds)
    addresses = [a for ips in found.values() for a in ips]
    rc, text = sudo(host, "nft", "-f", "-", stdin_text=build_ruleset(mode, addresses, seconds))
    if rc != 0:
        raise Failed(f"nft refused the rules: {text}")
    rc, text = sudo(host, "nft", "list", "table", "inet", TABLE)
    if rc != 0:
        raise Failed("the rules are not in place after applying")
    return self_check(host, mode, found, outside_found)


def probe(host, out):
    """Report what is there. Changes nothing: only reads."""
    admin = have_admin(host)
    out(f"sudo -n   : {'there, no password needed' if admin else 'NOT there'}")
    if not admin:
        out(SETUP_DEV_MESSAGE)
        return 2
    nft_rc, nft_text = sudo(host, "nft", "--version")
    out(f"nft       : {nft_text.splitlines()[0] if nft_rc == 0 and nft_text else 'MISSING'}")
    run_rc, _ = host.run(["systemd-run", "--version"])
    out(f"systemd-run: {'there' if run_rc == 0 else 'MISSING'}")
    there = state_in_place(host)
    out(f"already in place: {', '.join(there) if there else 'nothing'}")
    return 0 if nft_rc == 0 and run_rc == 0 else 2


def start(host, mode, requested, out):
    if requested < 1:
        out("Stopped: seconds must be 1 or more.")
        return 2
    seconds = min(requested, MAX_SECONDS)
    if not have_admin(host):
        out(SETUP_DEV_MESSAGE)
        return 2
    if sudo(host, "nft", "--version")[0] != 0:
        out("Stopped: nft is missing on this Deck. This script uses nothing else (no tc, no hosts file, no iptables).")
        return 2
    if host.run(["systemd-run", "--version"])[0] != 0:
        out("Stopped: systemd-run is missing, so there is no way to undo on a timer. Nothing was changed.")
        return 2
    there = state_in_place(host)
    if there:
        out(f"Stopped: its own {', '.join(there)} is already in place. Run undo first. Nothing was changed.")
        return 2
    protected = host.protected()
    found, refused, missing = resolve_sites(host, DOWNLOAD_SITES, protected)
    for name, text, why in refused:
        out(f"refused   : {name} {text} ({why})")
    if "huggingface.co" not in found and "github.com" not in found:
        out("Stopped: neither huggingface.co nor github.com gave a public address. Nothing was changed.")
        return 2
    taken = {a for ips in found.values() for a in ips}
    outside_found, _, _ = resolve_sites(host, OUTSIDE_SITES, protected | taken)
    if seconds != requested:
        out(f"seconds capped at {MAX_SECONDS} (asked for {requested})")
    try:
        notes = apply_and_check(host, mode, seconds, found, outside_found)
    except Failed as exc:
        removed = undo_all(host)
        out(f"FAILED and undone: {exc}")
        out(f"removed   : {', '.join(removed) if removed else 'nothing (nothing was in place)'}")
        return 3
    except BaseException:
        undo_all(host)
        raise
    undo_at = time.strftime("%H:%M:%S", time.localtime(host.now() + seconds + TIMER_SLACK_S))
    out(f"mode      : {mode}" + (f" (about {SLOW_KBYTES_PER_S} KB a second in)" if mode == "slow" else " (port 443 out dropped)"))
    for name, ips in sorted(found.items()):
        out(f"site      : {name} {' '.join(ips)}")
    if missing:
        out(f"no address: {', '.join(missing)} (skipped)")
    out(f"seconds   : {seconds}")
    out(f"undo      : addresses expire in the kernel after {seconds} s; the Deck's own timer deletes the table "
        f"at {undo_at}; or run undo")
    for note in notes:
        out(f"self-check: {note}")
    out("removed   : nothing yet (it undoes itself)")
    return 0


def undo_command(host, out):
    if not have_admin(host):
        out(SETUP_DEV_MESSAGE)
        return 2
    removed = undo_all(host)
    out(f"removed   : {', '.join(removed) if removed else 'nothing (nothing was in place)'}")
    return 0


def main(argv=None, host=None, out=print):
    parser = argparse.ArgumentParser(prog="deck_netblock", description="Slow or block the library's download sites.")
    parser.add_argument("action", nargs="?", choices=("block", "slow", "undo"))
    parser.add_argument("--seconds", type=int, default=DEFAULT_SECONDS, help=f"capped at {MAX_SECONDS}")
    parser.add_argument("--probe", action="store_true", help="report only; change nothing")
    args = parser.parse_args(argv)
    host = host or Host()
    if args.probe:
        if args.action:
            parser.error("--probe changes nothing and takes no action")
        return probe(host, out)
    if args.action is None:
        parser.error("say block, slow, undo or --probe")
    if args.action == "undo":
        return undo_command(host, out)
    return start(host, args.action, args.seconds, out)


def _hang_up(signum, _frame):
    raise SystemExit(128 + signum)


if __name__ == "__main__":
    for name in ("SIGHUP", "SIGTERM"):
        if hasattr(signal, name):
            signal.signal(getattr(signal, name), _hang_up)
    sys.exit(main())
