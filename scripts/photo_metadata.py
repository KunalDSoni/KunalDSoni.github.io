#!/usr/bin/env python3
"""Keep camera and location data out of published photos. Pixels are never re-encoded.

  python3 scripts/photo_metadata.py --strip   remove metadata from every tracked image
  python3 scripts/photo_metadata.py --check   fail if a tracked image or video says where it was taken (CI runs this)

Kept: the colour profile, and the rotation of photos stored sideways."""
import pathlib
import re
import struct
import subprocess
import sys

IMAGES = (".jpg", ".jpeg", ".png", ".webp")
VIDEOS = (".mp4", ".mov")
ORIENTATION, GPS_POINTER = 0x0112, 0x8825
GPS_LATITUDE, GPS_LONGITUDE = 2, 4


def _tags(tiff, offset, order):
    """{tag: position of its value} for one directory of an EXIF body."""
    count = struct.unpack_from(order + "H", tiff, offset)[0]
    return {struct.unpack_from(order + "H", tiff, offset + 2 + 12 * i)[0]: offset + 10 + 12 * i for i in range(count)}


def _byte_order(tiff):
    return "<" if tiff[:2] == b"II" else ">"


def _orientation(tiff):
    try:
        order = _byte_order(tiff)
        tags = _tags(tiff, struct.unpack_from(order + "I", tiff, 4)[0], order)
        return struct.unpack_from(order + "H", tiff, tags[ORIENTATION])[0]
    except (struct.error, KeyError):
        return 1


def _tiff_has_gps(tiff):
    try:
        order = _byte_order(tiff)
        tags = _tags(tiff, struct.unpack_from(order + "I", tiff, 4)[0], order)
        gps = _tags(tiff, struct.unpack_from(order + "I", tiff, tags[GPS_POINTER])[0], order)
        return GPS_LATITUDE in gps or GPS_LONGITUDE in gps
    except (struct.error, KeyError):
        return False


def has_gps(data):
    if b"location.ISO6709" in data or b"\xa9xyz" in data or b"exif:GPSLatitude" in data:
        return True
    return any(_tiff_has_gps(data[m.start():]) for m in re.finditer(rb"II\*\0|MM\0\*", data))


# Inside picture data, FF 00 is a plain FF and FF D0-D7 are resync marks; any other marker ends the scan
SCAN_END = re.compile(rb"\xff+[^\x00\xd0-\xd7\xff]", re.S)


def _strip_jpeg(data):
    """Walk the file part by part. Whatever follows the main picture (phones add previews there) is dropped."""
    out, pos, orientation = [data[:2]], 2, 1
    while True:
        if data[pos] != 0xFF:
            raise ValueError("not a readable JPEG")
        while data[pos + 1] == 0xFF:  # legal padding before a marker
            pos += 1
        marker = data[pos + 1]
        if marker == 0xD9:
            out.append(data[pos:pos + 2])
            break
        end = pos + 2 + struct.unpack_from(">H", data, pos + 2)[0]
        if marker == 0xDA:
            scan_end = SCAN_END.search(data, end)
            if not scan_end:
                raise ValueError("the picture is cut short")
            end = scan_end.start()
        body = data[pos + 4:end]
        if marker == 0xE1 and body.startswith(b"Exif\0\0"):
            orientation = _orientation(body[6:])
        if marker not in (0xE1, 0xED, 0xFE) and not (marker == 0xE2 and body.startswith(b"MPF\0")):
            out.append(data[pos:end])
        pos = end
    if orientation != 1:
        exif = b"Exif\0\0MM\0*" + struct.pack(">IHHHIHHI", 8, 1, ORIENTATION, 3, 1, orientation, 0, 0)
        out.insert(1, b"\xff\xe1" + struct.pack(">H", len(exif) + 2) + exif)
    return b"".join(out)


def _strip_png(data):
    out, pos = [data[:8]], 8
    while pos < len(data):
        end = pos + 12 + struct.unpack_from(">I", data, pos)[0]
        if data[pos + 4:pos + 8] not in (b"eXIf", b"tEXt", b"iTXt", b"zTXt"):
            out.append(data[pos:end])
        pos = end
    return b"".join(out)


def _strip_webp(data):
    out, pos = [], 12
    while pos < len(data):
        kind, size = data[pos:pos + 4], struct.unpack_from("<I", data, pos + 4)[0]
        end = pos + 8 + size + size % 2
        chunk = data[pos:end]
        if kind == b"VP8X":  # clear the "has EXIF" and "has XMP" flags
            chunk = chunk[:8] + bytes([chunk[8] & ~0x0C]) + chunk[9:]
        if kind not in (b"EXIF", b"XMP "):
            out.append(chunk)
        pos = end
    body = b"WEBP" + b"".join(out)
    return b"RIFF" + struct.pack("<I", len(body)) + body


def strip(data):
    """The same picture without metadata. Raises ValueError if the file is damaged."""
    try:
        if data[:2] == b"\xff\xd8":
            return _strip_jpeg(data)
        if data[:8] == b"\x89PNG\r\n\x1a\n":
            return _strip_png(data)
        if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
            return _strip_webp(data)
    except (IndexError, struct.error):
        raise ValueError("the file is damaged or cut short") from None
    return data


def _tracked(suffixes):
    names = subprocess.check_output(["git", "ls-files", "-z"], text=True).split("\0")
    return [p for p in map(pathlib.Path, names) if p.suffix.lower() in suffixes and p.is_file()]


def main(args):
    if args == ["--strip"]:
        changed = failed = 0
        for path in _tracked(IMAGES):
            data = path.read_bytes()
            try:
                clean = strip(data)
            except ValueError as problem:
                print(f"left alone: {path} - {problem}; export the photo again")
                failed += 1
                continue
            if clean != data:
                path.write_bytes(clean)
                changed += 1
        print("metadata removed from", changed, "images")
        return 1 if failed else 0
    if args == ["--check"]:
        found = [p for p in _tracked(IMAGES + VIDEOS) if has_gps(p.read_bytes())]
        for path in found:
            print(f"::error::{path} says where it was taken - run: python3 scripts/photo_metadata.py --strip")
        return 1 if found else 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
