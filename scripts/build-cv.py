#!/usr/bin/env python3
"""Build Kunal-D-Soni-CV.pdf from the two CV page designs.

The pages are designed on the Claude design canvas and copied here as
scripts/cv/page1.dc.html and page2.dc.html. This script flattens them into
one print page (scripts/cv/cv.html) and prints it to PDF with headless Chrome.

    python3 scripts/build-cv.py
"""
import re, subprocess, sys, pathlib, shutil, html as htmllib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "scripts" / "cv"
OUT_HTML = SRC / "cv.html"
OUT_PDF = ROOT / "Kunal-D-Soni-CV.pdf"
ACCENT = "#2222EE"
CHROME = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    shutil.which("google-chrome") or "", shutil.which("chromium") or "",
]

def page(path):
    s = path.read_text()
    css = re.search(r"<style>(.*?)</style>", s, re.S).group(1)
    body = re.search(r"</helmet>\s*(.*?)\s*</x-dc>", s, re.S).group(1)
    accent = re.search(r"accent \?\? '([^']+)'", s)
    color = accent.group(1) if accent else ACCENT
    body = body.replace("{{accent}}", color)
    if "{{" in body:
        sys.exit(f"{path.name}: unresolved template hole")
    return css, body

def scope(css, cls):
    # prefix every rule except body/a so the two pages' styles can't collide
    out = []
    for sel, rule in re.findall(r"([^{}]+)\{([^{}]*)\}", css):
        sel = sel.strip()
        if sel in ("body",):
            continue
        sels = ",".join(f".{cls} {x.strip()}" for x in sel.split(","))
        out.append(f"{sels}{{{rule}}}")
    return "\n".join(out)

def site_stack():
    """The home page's Stack section as [(group, [tool, ...])], in page order."""
    site = (ROOT / "index.html").read_text()
    groups = []
    for label, body in re.findall(r'<dt class="stack__label">(.*?)</dt><dd>(.*?)</dd>', site, re.S):
        tools = []
        for li in re.findall(r"<li>(.*?)</li>", body, re.S):
            li = re.sub(r'<span class="[^"]*__go"[^>]*>.*?</span>', "", li)  # drop the "domain ↗" hover label
            name = htmllib.unescape(re.sub(r"<[^>]+>", "", li)).strip()
            if not name:  # logo-only tools (AFS): take the name from the link's aria-label
                m = re.search(r'aria-label="([^"]+?), opens', li)
                name = htmllib.unescape(m.group(1)).strip() if m else ""
            if not name:
                sys.exit(f"index.html: a Stack tool in {label!r} has no name")
            tools.append(name)
        groups.append((htmllib.unescape(label).strip(), tools))
    if not groups:
        sys.exit("index.html: no Stack groups found")
    return groups

def sync_skills(path):
    """Rewrite the CV's "Skills and tools" list from the site's Stack, so the two always match."""
    s = path.read_text()
    groups = site_stack()
    rows = []
    for i, (label, tools) in enumerate(groups):
        last = ' style="border-bottom: 1px solid #d4d4d8"' if i == len(groups) - 1 else ""
        e = lambda t: htmllib.escape(t, quote=False)
        rows.append(f'<div class="sk"{last}><dt>{e(label)}</dt><dd>{e(", ".join(tools))}</dd></div>')
    new, n = re.subn(r'(Skills and tools</h2>\s*<dl[^>]*>\n).*?(\n</dl>)',
                     lambda m: m.group(1) + "\n".join(rows) + m.group(2), s, count=1, flags=re.S)
    if n != 1:
        sys.exit(f"{path.name}: Skills and tools list not found")
    if new != s:
        path.write_text(new)

def main():
    sync_skills(SRC / "page2.dc.html")
    parts, styles = [], []
    for i, name in enumerate(["page1.dc.html", "page2.dc.html"], 1):
        css, body = page(SRC / name)
        styles.append(scope(css, f"p{i}"))
        parts.append(f'<section class="sheet p{i}">\n{body}\n</section>')
    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Kunal D Soni - CV</title>
<meta name="robots" content="noindex">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;family=Inter+Tight:wght@500;600;700;800;900&amp;family=JetBrains+Mono:wght@500;700&amp;display=swap" rel="stylesheet">
<style>
@page{{size:794px 1123px;margin:0}}
html,body{{margin:0;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.sheet{{width:794px;height:1123px;overflow:hidden;break-after:page}}
.sheet:last-child{{break-after:auto}}
{chr(10).join(styles)}
</style>
</head>
<body>
{chr(10).join(parts)}
</body>
</html>
"""
    OUT_HTML.write_text(html)
    chrome = next((c for c in CHROME if c and pathlib.Path(c).exists()), None)
    if not chrome:
        sys.exit("Google Chrome not found; open scripts/cv/cv.html and print to PDF by hand")
    subprocess.run([chrome, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                    "--virtual-time-budget=8000", f"--print-to-pdf={OUT_PDF}",
                    OUT_HTML.as_uri()], check=True, capture_output=True)
    print(f"wrote {OUT_PDF.relative_to(ROOT)} ({OUT_PDF.stat().st_size // 1024} KB)")
    # re-stamp the Download CV link (?v=hash) so visitors get this build, not a cached one
    subprocess.run([sys.executable, str(ROOT / "scripts" / "version-assets.py")], check=True)

if __name__ == "__main__":
    main()
