"""Photos are built byte by byte here, so no image library is needed."""
import pathlib
import struct
import sys
import unittest
import zlib

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "scripts"))
from photo_metadata import has_gps, strip  # noqa: E402

ICC = b"\xff\xe2" + struct.pack(">H", 2 + 14 + 6) + b"ICC_PROFILE\0\x01\x01" + b"colour"
SCAN = b"\xff\xda\x00\x04\x01\x02" + b"pixels\xff\x00more" + b"\xff\xd9"


def tiff(order="<", orientation=1, gps=True):
    """A small EXIF body: camera make, orientation and, optionally, a GPS latitude and longitude."""
    entries = [(0x010F, 2, 4, b"Cam\0"), (0x0112, 3, 1, struct.pack(order + "HH", orientation, 0))]
    gps_at = 8 + 2 + 12 * 3 + 4
    if gps:
        entries.append((0x8825, 4, 1, struct.pack(order + "I", gps_at)))
    out = (b"II" if order == "<" else b"MM") + struct.pack(order + "HI", 42, 8)
    out += struct.pack(order + "H", len(entries))
    for tag, kind, count, value in entries:
        out += struct.pack(order + "HHI", tag, kind, count) + value
    out += struct.pack(order + "I", 0)
    if gps:
        data_at = gps_at + 2 + 24 + 4
        out += struct.pack(order + "H", 2)
        out += struct.pack(order + "HHII", 2, 5, 3, data_at) + struct.pack(order + "HHII", 4, 5, 3, data_at)
        out += struct.pack(order + "I", 0) + struct.pack(order + "6I", 25, 1, 12, 1, 30, 1)
    return out


def app1(body):
    body = b"Exif\0\0" + body
    return b"\xff\xe1" + struct.pack(">H", len(body) + 2) + body


def jpeg(*segments):
    return b"\xff\xd8" + b"".join(segments) + SCAN


def png(*chunks):
    def chunk(kind, body):
        return struct.pack(">I", len(body)) + kind + body + struct.pack(">I", zlib.crc32(kind + body))
    ends = [(b"IHDR", b"\0" * 13)], [(b"IDAT", b"pixels"), (b"IEND", b"")]
    return b"\x89PNG\r\n\x1a\n" + b"".join(chunk(*c) for c in [*ends[0], *chunks, *ends[1]])


def webp(*chunks):
    body = b"WEBP" + b"".join(k + struct.pack("<I", len(b)) + b + b"\0" * (len(b) % 2) for k, b in chunks)
    return b"RIFF" + struct.pack("<I", len(body)) + body


class Jpeg(unittest.TestCase):
    def test_jpeg_gps_removed(self):
        for order in "<>":
            with self.subTest(order=order):
                src = jpeg(app1(tiff(order)))
                self.assertTrue(has_gps(src))
                self.assertFalse(has_gps(strip(src)))

    def test_jpeg_without_gps_is_not_flagged(self):
        self.assertFalse(has_gps(jpeg(app1(tiff(gps=False)))))

    def test_jpeg_orientation_kept(self):
        for order in "<>":
            with self.subTest(order=order):
                out = strip(jpeg(app1(tiff(order, orientation=6))))
                body = out[out.index(b"Exif\0\0") + 6:]
                o = "<" if body[:2] == b"II" else ">"
                self.assertEqual(struct.unpack(o + "H", body[8:10])[0], 1, "only one tag left")
                self.assertEqual(struct.unpack(o + "HHIH", body[10:20]), (0x0112, 3, 1, 6))
                self.assertNotIn(b"Cam", out)

    def test_upright_jpeg_keeps_no_exif(self):
        self.assertEqual(strip(jpeg(app1(tiff()))), jpeg())

    def test_jpeg_colour_profile_kept(self):
        self.assertEqual(strip(jpeg(app1(tiff()), ICC)), jpeg(ICC))

    def test_jpeg_scan_data_unchanged(self):
        self.assertTrue(strip(jpeg(app1(tiff()), ICC)).endswith(SCAN))

    def test_comments_and_editor_data_go(self):
        comment = b"\xff\xfe\x00\x06note"
        iptc = b"\xff\xed\x00\x06iptc"
        mpf = b"\xff\xe2\x00\x08MPF\0xx"
        self.assertEqual(strip(jpeg(comment, iptc, mpf)), jpeg())


class OtherFormats(unittest.TestCase):
    def test_png(self):
        src = png((b"eXIf", tiff()), (b"tEXt", b"a\0b"), (b"iTXt", b"c"), (b"zTXt", b"d"), (b"iCCP", b"colour"))
        self.assertTrue(has_gps(src))
        self.assertEqual(strip(src), png((b"iCCP", b"colour")))

    def test_webp(self):
        src = webp((b"VP8X", b"\x2c" + b"\0" * 9), (b"ICCP", b"col"), (b"VP8 ", b"pix"), (b"EXIF", tiff()), (b"XMP ", b"x"))
        self.assertTrue(has_gps(src))
        self.assertEqual(strip(src), webp((b"VP8X", b"\x20" + b"\0" * 9), (b"ICCP", b"col"), (b"VP8 ", b"pix")))

    def test_mp4_location_detected(self):
        self.assertTrue(has_gps(b"\0\0\0\x18ftypmp42" + b"com.apple.quicktime.location.ISO6709"))

    def test_unknown_data_is_left_alone(self):
        self.assertEqual(strip(b"<svg/>"), b"<svg/>")

    def test_strip_is_idempotent(self):
        for src in (jpeg(app1(tiff(orientation=6)), ICC), png((b"eXIf", tiff())), webp((b"VP8 ", b"pix"), (b"EXIF", tiff()))):
            self.assertEqual(strip(strip(src)), strip(src))


if __name__ == "__main__":
    unittest.main()
