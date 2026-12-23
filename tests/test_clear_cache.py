import os
import pathlib
import re
import stat
import subprocess
import tempfile
import textwrap
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
WORKFLOW = ROOT / ".github/workflows/clear-cache.yml"

# Stands in for curl. Counts clears; the live site shows the published text once LIVE_AFTER clears have happened.
FAKE_CURL = """#!/bin/bash
count="$FAKE_DIR/clears"
url="${@: -1}"
echo "$*" >> "$FAKE_DIR/calls"
case "$url" in
  https://api.cloudflare.com/*)
    [ "$(cat "$count" 2>/dev/null || echo 0)" -ge "$REFUSE_AFTER" ] && exit 22
    echo $(( $(cat "$count" 2>/dev/null || echo 0) + 1 )) > "$count"
    echo '{"success":true}' ;;
  https://raw.githubusercontent.com/*)
    [ "$RAW_DOWN" = 1 ] && exit 22
    echo "new ${url##*/}" ;;
  https://kunaldsoni.com/*)
    file="${url##*/}"
    if [ "$(cat "$count" 2>/dev/null || echo 0)" -ge "$LIVE_AFTER" ] || [ "$file" != about.html ]; then
      echo "new ${file:-index.html}"
    else
      echo "old $file"
    fi ;;
  *) echo "unexpected address: $url" >&2; exit 1 ;;
esac
"""


class ClearCache(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.text = WORKFLOW.read_text(encoding="utf-8")
        cls.shell = textwrap.dedent(cls.text.split("run: |\n", 1)[1])

    def run_job(self, live_after=1, refuse_after=99, raw_down=False):
        with tempfile.TemporaryDirectory() as folder:
            for name, code in (("curl", FAKE_CURL), ("sleep", "#!/bin/bash\n")):
                path = pathlib.Path(folder, name)
                path.write_text(code)
                path.chmod(path.stat().st_mode | stat.S_IXUSR)
            env = {"PATH": f"{folder}:{os.environ['PATH']}", "FAKE_DIR": folder, "LIVE_AFTER": str(live_after),
                   "REFUSE_AFTER": str(refuse_after), "RAW_DOWN": "1" if raw_down else "0", "PURGE_TOKEN": "test-purge-value", "ZONE_ID": "zone",
                   "REPO": "owner/site", "COMMIT": "abc123"}
            done = subprocess.run(["bash", "-e", "-c", self.shell], env=env, capture_output=True, text=True, timeout=60)
            clears = pathlib.Path(folder, "clears")
            calls = pathlib.Path(folder, "calls")
            return (done.returncode, done.stdout + done.stderr, int(clears.read_text()) if clears.exists() else 0,
                    calls.read_text() if calls.exists() else "")

    def test_no_outside_code(self):
        self.assertNotIn("uses:", self.text)
        self.assertEqual(re.findall(r"^permissions:\n((?:  .*\n)+)", self.text, re.M), ["  contents: read\n"])

    def test_trigger(self):
        triggers = self.text.split("\non:\n")[1].split("\n\n")[0]
        self.assertIn("  page_build:", triggers)
        self.assertIn("  workflow_dispatch:", triggers)
        self.assertNotIn("workflow_run:", self.text)

    def test_key_only_reachable_from_main(self):
        self.assertIn("environment: cloudflare", self.text)
        self.assertIn("github.ref == 'refs/heads/main'", self.text)

    def test_no_expressions_in_shell(self):
        self.assertNotIn("${{", self.shell)

    def test_skipped_runs_do_not_stop_a_running_one(self):
        """Set for the whole workflow, a failed publish would cancel the previous good publish's check."""
        before_jobs, jobs = self.text.split("\njobs:\n")
        self.assertNotIn("concurrency:", before_jobs)
        self.assertIn("    concurrency:\n      group: clear-cache\n      cancel-in-progress: true\n", jobs)

    def test_succeeds_when_live_matches(self):
        """The second clear drops anything stored just before the new version went live."""
        code, output, clears, calls = self.run_job(live_after=1)
        self.assertEqual((code, clears), (0, 2), output)
        self.assertIn("https://raw.githubusercontent.com/owner/site/abc123/index.html", calls)

    def test_retries_until_live_matches(self):
        code, output, clears, _ = self.run_job(live_after=3)
        self.assertEqual((code, clears), (0, 4), output)

    def test_fails_when_never_updated(self):
        code, output, clears, _ = self.run_job(live_after=99)
        self.assertEqual((code, clears), (1, 8), output)
        self.assertIn("about.html", output)

    def test_fails_when_clear_refused(self):
        code, output, clears, _ = self.run_job(refuse_after=0)
        self.assertEqual((code, clears), (1, 0), output)
        self.assertNotIn("test-purge-value", output)

    def test_fails_when_last_clear_refused(self):
        code, output, clears, _ = self.run_job(refuse_after=1)
        self.assertEqual((code, clears), (1, 1), output)

    def test_clears_even_when_it_cannot_check(self):
        code, output, clears, _ = self.run_job(raw_down=True)
        self.assertEqual((code, clears), (1, 8), output)
        self.assertIn("could not download", output)

    def test_key_never_in_a_command_line(self):
        self.assertNotIn("test-purge-value", self.run_job()[3])

    def test_live_checks_say_who_they_are(self):
        _, _, _, calls = self.run_job()
        live = [line for line in calls.splitlines() if "https://kunaldsoni.com/" in line]
        self.assertEqual(len(live), 5)
        for line in live:
            self.assertIn("kunaldsoni-publish-check", line)
            self.assertNotIn("test-purge-value", line)


if __name__ == "__main__":
    unittest.main()
