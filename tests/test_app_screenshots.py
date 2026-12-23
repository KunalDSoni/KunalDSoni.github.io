import pathlib
import re
import unittest

from webp import webp_width

ROOT = pathlib.Path(__file__).resolve().parent.parent


def attribute(tag, name):
    found = re.search(rf'\b(?<!-){name}="([^"]*)"', tag)
    return found.group(1) if found else None


class AppScreenshots(unittest.TestCase):
    """Home shows each app screen about 140px wide; ordinary screens get a 160px copy, sharp ones the 300px file."""

    @classmethod
    def setUpClass(cls):
        page = (ROOT / "index.html").read_text(encoding="utf-8")
        cls.shots = [tag for tag in re.findall(r"<img\b[^>]*>", page) if "data-full=" in tag]

    def test_count(self):
        self.assertEqual(len(self.shots), 46)

    def test_offers_small_copy(self):
        for tag in self.shots:
            name = attribute(tag, "src").removesuffix(".webp")
            with self.subTest(photo=name):
                self.assertEqual(attribute(tag, "srcset"), f"{name}-160.webp 160w, {name}.webp 300w")
                self.assertEqual(attribute(tag, "sizes"), "140px")

    def test_widths_are_real(self):
        for tag in self.shots:
            for entry in (attribute(tag, "srcset") or "").split(", "):
                with self.subTest(photo=entry or tag):
                    file, width = entry.split()
                    self.assertEqual(webp_width(ROOT / file), int(width.removesuffix("w")))

    def test_full_size_kept(self):
        for tag in self.shots:
            with self.subTest(photo=attribute(tag, "src")):
                self.assertRegex(attribute(tag, "src"), r"-\d+\.webp$")
                self.assertTrue((ROOT / attribute(tag, "data-full")).is_file())


if __name__ == "__main__":
    unittest.main()
