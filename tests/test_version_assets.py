import base64
import hashlib
import importlib.util
import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("version_assets", ROOT / "scripts" / "version-assets.py")
version_assets = importlib.util.module_from_spec(spec)
spec.loader.exec_module(version_assets)

INLINE = "\n  go('x')\n"
PAGE = f'<head>\n<meta charset="utf-8">\n<title>t</title>\n<script>{INLINE}</script>\n</head>'
CSP_TAG = re.compile(r'<meta http-equiv="Content-Security-Policy"')


def sha(text):
    return "'sha256-" + base64.b64encode(hashlib.sha256(text.encode()).digest()).decode() + "'"


class Policy(unittest.TestCase):
    def test_hash_matches_browser(self):
        self.assertIn(f"script-src 'self' {sha(INLINE)};", version_assets.csp_for(PAGE))

    def test_skips_external_and_json_ld(self):
        html = '<script src="script.js?v=1"></script><script type="application/ld+json">{"a":1}</script>'
        self.assertIn("script-src 'self';", version_assets.csp_for(html))

    def test_same_script_twice_is_listed_once(self):
        self.assertEqual(version_assets.csp_for(PAGE + PAGE).count("sha256-"), 1)

    def test_rest_of_policy(self):
        self.assertEqual(
            version_assets.csp_for(""),
            "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
            "font-src 'self'; media-src 'self'; connect-src 'self' https://noembed.com; "
            "frame-src https://www.youtube-nocookie.com; base-uri 'self'; form-action 'none'")


class Stamp(unittest.TestCase):
    def test_tag_position(self):
        self.assertRegex(version_assets.stamp_csp(PAGE), r'<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="[^"]+">\n<title>')

    def test_restamp(self):
        once = version_assets.stamp_csp(PAGE)
        self.assertEqual(version_assets.stamp_csp(once), once)
        edited = version_assets.stamp_csp(once.replace("go('x')", "go('y')"))
        self.assertIn(sha(INLINE.replace("x", "y")), edited)
        self.assertNotIn(sha(INLINE), edited)
        self.assertEqual(len(CSP_TAG.findall(edited)), 1)

    def test_page_without_charset_is_an_error(self):
        with self.assertRaises(ValueError):
            version_assets.stamp_csp("<head><title>t</title></head>")

    def test_every_page_is_current(self):
        for page in sorted(ROOT.glob("*.html")):
            with self.subTest(page=page.name):
                text = page.read_bytes().decode("utf-8")
                self.assertEqual(len(CSP_TAG.findall(text)), 1)
                self.assertEqual(version_assets.stamp_csp(text), text)


if __name__ == "__main__":
    unittest.main()
