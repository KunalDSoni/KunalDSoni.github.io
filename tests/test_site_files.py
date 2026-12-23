import datetime
import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent


class SecurityContact(unittest.TestCase):
    def test_security_contact(self):
        text = (ROOT / ".well-known/security.txt").read_text(encoding="utf-8")
        self.assertIn("Contact: mailto:kunal@kunaldsoni.com\n", text)
        self.assertIn("Canonical: https://kunaldsoni.com/.well-known/security.txt\n", text)
        expires = datetime.datetime.fromisoformat(re.search(r"^Expires: (\S+)$", text, re.M).group(1).replace("Z", "+00:00"))
        left = expires - datetime.datetime.now(datetime.timezone.utc)
        self.assertGreater(left.days, 30, "security.txt is about to expire: move its Expires date forward a year")

    def test_well_known_is_published(self):
        """GitHub's site builder leaves out folders that start with a dot unless they are listed."""
        self.assertIn('include: [".well-known"]', (ROOT / "_config.yml").read_text(encoding="utf-8"))


class SiteBuild(unittest.TestCase):
    def test_working_notes_are_left_out(self):
        """GitHub's site builder reads {{ in a note as a template tag; one stopped a publish on 2026-12-23."""
        self.assertIn('exclude: ["docs"]', (ROOT / "_config.yml").read_text(encoding="utf-8"))


class LinkedPhotos(unittest.TestCase):
    def test_no_photo_hidden_from_screen_readers(self):
        page = (ROOT / "about.html").read_text(encoding="utf-8")
        links = re.findall(r'<a class="book-link"[^>]*>', page)
        self.assertTrue(links)
        self.assertEqual([link for link in links if 'aria-hidden="true"' in link], [])


if __name__ == "__main__":
    unittest.main()
