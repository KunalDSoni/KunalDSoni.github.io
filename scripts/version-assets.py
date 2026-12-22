#!/usr/bin/env python3
"""Stamp every page with two things that must match the files they describe:
  - a content hash on styles.css / script.js / CV PDF links (?v=abc123), so browsers fetch the new file
    right after a deploy instead of a cached copy
  - a Content-Security-Policy listing the page's own inline scripts, so no other script can run
Run from the repo root after editing styles.css, script.js, an inline <script> or rebuilding the CV:
  python3 scripts/version-assets.py"""
import base64, glob, hashlib, re, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
CHARSET = '<meta charset="utf-8">'
CSP_TAG = re.compile(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n?')
SCRIPT = re.compile(r"<script\b([^>]*)>(.*?)</script>", re.S | re.I)

def short_hash(name):
    return hashlib.sha1((root / name).read_bytes()).hexdigest()[:8]

def csp_for(html):
    """The policy for one page. Outside connections: the YouTube title lookup and player on the About page."""
    hashes = []
    for attrs, code in SCRIPT.findall(html):
        if re.search(r"\bsrc\s*=|application/ld\+json", attrs):
            continue
        digest = base64.b64encode(hashlib.sha256(code.encode("utf-8")).digest()).decode()
        if f"'sha256-{digest}'" not in hashes:
            hashes.append(f"'sha256-{digest}'")
    return "; ".join([
        "default-src 'none'",
        " ".join(["script-src 'self'", *hashes]),
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self'",
        "media-src 'self'",
        "connect-src 'self' https://noembed.com",
        "frame-src https://www.youtube-nocookie.com",
        "base-uri 'self'",
        "form-action 'none'",
    ])

def stamp_csp(html):
    html = CSP_TAG.sub("", html)
    if CHARSET not in html:
        raise ValueError(f"no {CHARSET} to put the Content-Security-Policy after")
    return html.replace(CHARSET, f'{CHARSET}\n<meta http-equiv="Content-Security-Policy" content="{csp_for(html)}">', 1)

def main():
    versions = {name: short_hash(name) for name in ("styles.css", "script.js", "Kunal-D-Soni-CV.pdf")}
    for page in glob.glob(str(root / "*.html")):
        text = pathlib.Path(page).read_text(encoding="utf-8")
        new = text
        for name, v in versions.items():
            new = re.sub(r'((?:href|src)=["\'])' + re.escape(name) + r'(?:\?v=[0-9a-f]+)?(["\'])', r'\g<1>' + name + '?v=' + v + r'\2', new)
        new = stamp_csp(new)
        if new != text:
            pathlib.Path(page).write_text(new, encoding="utf-8")
    print("versions:", versions)

if __name__ == "__main__":
    main()
