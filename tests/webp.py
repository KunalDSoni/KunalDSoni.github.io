"""Shared by the photo tests: read a WebP file's width from its header."""
import struct


def webp_width(path):
    data = path.read_bytes()
    kind = data[12:16]
    if kind == b"VP8X":
        return 1 + int.from_bytes(data[24:27], "little")
    if kind == b"VP8L":
        return 1 + (struct.unpack_from("<I", data, 21)[0] & 0x3FFF)
    return struct.unpack_from("<H", data, 26)[0] & 0x3FFF
