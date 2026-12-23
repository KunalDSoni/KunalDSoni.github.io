import json
import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent


class SearchDetails(unittest.TestCase):
    """Both roles are named only where search engines and AI assistants read, not on the page."""

    @classmethod
    def setUpClass(cls):
        cls.home = (ROOT / "index.html").read_text(encoding="utf-8")

    def test_structured_data_names_both_roles(self):
        person = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', self.home, re.S).group(1))
        self.assertEqual(person["jobTitle"], ["Product Manager", "QA Lead"])
        self.assertNotIn("worksFor", person)

    def test_description_and_llms_name_both_roles(self):
        description = re.search(r'<meta name="description" content="([^"]*)"', self.home).group(1)
        for text in (description, (ROOT / "llms.txt").read_text(encoding="utf-8")):
            self.assertIn("Product manager and QA lead", text)

    def test_old_fintech_address_forwards_home(self):
        page = (ROOT / "Fintech/index.html").read_text(encoding="utf-8")
        self.assertIn('http-equiv="refresh" content="0; url=/"', page)
        self.assertIn('rel="canonical" href="https://kunaldsoni.com/"', page)


if __name__ == "__main__":
    unittest.main()
