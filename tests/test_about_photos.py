import pathlib
import re
import struct
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMG = re.compile(r"<img\b[^>]*>")


def webp_width(path):
    data = path.read_bytes()
    kind = data[12:16]
    if kind == b"VP8X":
        return 1 + int.from_bytes(data[24:27], "little")
    if kind == b"VP8L":
        return 1 + (struct.unpack_from("<I", data, 21)[0] & 0x3FFF)
    return struct.unpack_from("<H", data, 26)[0] & 0x3FFF


class AboutPhotos(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        page = (ROOT / "about.html").read_text(encoding="utf-8")
        cls.images = IMG.findall(re.sub(r"<!--.*?-->", "", page, flags=re.S))
        cls.srcsets = []
        for img in cls.images:
            found = re.search(r'srcset="([^"]+)"', img)
            if found:
                pairs = [entry.split() for entry in found.group(1).split(",")]
                cls.srcsets.append([(name, int(width.rstrip("w"))) for name, width in pairs])

    def test_there_are_photos(self):
        self.assertGreater(len(self.srcsets), 60)

    def test_files_exist_and_widths_match(self):
        for name, width in {pair for srcset in self.srcsets for pair in srcset}:
            with self.subTest(photo=name):
                self.assertTrue((ROOT / name).is_file())
                if name.endswith(".webp"):
                    self.assertEqual(webp_width(ROOT / name), width)

    def test_smallest_is_phone_sized(self):
        for srcset in self.srcsets:
            with self.subTest(photo=srcset[0][0]):
                self.assertLessEqual(srcset[0][1], 400)

    def test_largest_is_last(self):
        """The full-screen viewer opens the last entry."""
        for srcset in self.srcsets:
            widths = [width for _, width in srcset]
            with self.subTest(photo=srcset[0][0]):
                self.assertEqual(widths, sorted(set(widths)))

    def test_no_jpg_photos(self):
        self.assertEqual([img for img in self.images if re.search(r"\.jpe?g", img)], [])

    def test_gallery_copies_stay_lazy(self):
        """cloneNode() on a lazy <img> makes Chrome download it at once: 39 photos instead of a few."""
        page = (ROOT / "about.html").read_text(encoding="utf-8")
        gallery_script = page[page.index("'.photo-marquee__track').forEach"):].split("</script>")[0]
        self.assertNotIn("cloneNode(true)", gallery_script)


if __name__ == "__main__":
    unittest.main()
