import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent


class HomeFirstScreen(unittest.TestCase):
    def test_cv_and_contact_links_follow_the_headline(self):
        page = (ROOT / "index.html").read_text(encoding="utf-8")
        intro = page[page.index('id="swim-title"'):page.index('id="work-head"')]
        self.assertLess(intro.index('class="hero-links"'), intro.index('<p class="swim__intro'))
        for target in ("Kunal-D-Soni-CV.pdf?v=", "mailto:kunal@kunaldsoni.com", "linkedin.com/in/kunaldsoni"):
            with self.subTest(link=target):
                self.assertIn(target, intro)


class AboutFirstPhoto(unittest.TestCase):
    """The gallery's opening photo is picked in <head>, so its download starts before the styles and the page."""

    @classmethod
    def setUpClass(cls):
        cls.page = (ROOT / "about.html").read_text(encoding="utf-8")

    def test_picked_before_the_stylesheet(self):
        self.assertIn("firstPhotos", self.page)
        self.assertLess(self.page.index("firstPhotos"), self.page.index('rel="stylesheet"'))

    def test_every_candidate_matches_its_gallery_photo(self):
        """A different srcset or sizes would make the browser download two copies."""
        head = self.page[:self.page.index("</head>")]
        names = re.search(r"var picks='([\d ]+)'\.split", head).group(1).split()
        sizes = re.search(r"imageSizes='([^']+)'", head).group(1)
        self.assertGreaterEqual(len(names), 6)
        for n in names:
            base = f"assets/life/louvre-abu-dhabi-{n}"
            srcset = f"{base}-320.webp 320w, {base}-600.webp 450w, {base}.webp 750w"
            with self.subTest(photo=n):
                self.assertIn(f'srcset="{srcset}" sizes="{sizes}"', self.page)


if __name__ == "__main__":
    unittest.main()
