#!/usr/bin/env python3
from __future__ import annotations

import json
import mimetypes
import re
import subprocess
import sys
from pathlib import Path
from urllib.request import Request, urlopen

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
STANDALONE = ROOT / ".standalone"
SERVER = "http://127.0.0.1:4173"


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def verify_manifest_and_http() -> dict[str, object]:
    manifest = json.loads((PUBLIC / "frames-manifest.json").read_text())
    require(manifest["frameCount"] == 300, "Expected 300 frames.")
    require(manifest["firstFrame"] == 0 and manifest["lastFrame"] == 299, "Frame endpoints are incorrect.")
    require(len(manifest["files"]) == 300, "Manifest length is incorrect.")

    for index, relative in enumerate(manifest["files"]):
        require(relative.endswith(f"frame_{index:04d}.webp"), f"Incorrect order at frame {index}.")
        require((PUBLIC / relative).is_file(), f"Missing frame file: {relative}")
        request = Request(f"{SERVER}/{relative}", method="HEAD")
        with urlopen(request, timeout=15) as response:
            require(response.status == 200, f"HTTP {response.status} for {relative}")

    return manifest


def build_inline_page() -> str:
    css = (STANDALONE / "standalone.css").read_text()
    js = (STANDALONE / "standalone.js").read_text()
    return f"""<!doctype html><html><head>
<meta charset='UTF-8'><meta name='viewport' content='width=device-width,initial-scale=1,viewport-fit=cover'>
<base href='http://test.local/'><style>{css}</style>
<script>window.SCROLL_SEQUENCE_CONFIG={{}};</script></head>
<body><div id='root'></div><script>{js}</script></body></html>"""


def install_route(page, requested: list[str], missing: list[str]) -> None:
    def handler(route) -> None:
        from urllib.parse import urlparse

        url = route.request.url
        if not url.startswith("http://test.local/"):
            route.abort()
            return
        pathname = urlparse(url).path
        requested.append(pathname)
        file_path = PUBLIC / pathname.lstrip("/")
        if not file_path.is_file():
            missing.append(pathname)
            route.fulfill(status=404, body="Not found", content_type="text/plain")
            return
        route.fulfill(
            status=200,
            body=file_path.read_bytes(),
            content_type=mimetypes.guess_type(str(file_path))[0] or "application/octet-stream",
        )

    page.route("**/*", handler)


def browser_checks(html: str) -> dict[str, object]:
    results: dict[str, object] = {}
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            executable_path="/usr/bin/chromium",
            args=["--no-sandbox", "--disable-gpu"],
        )

        for name, viewport in {
            "desktop": {"width": 1440, "height": 900},
            "tablet": {"width": 1024, "height": 768},
            "mobile": {"width": 390, "height": 844},
        }.items():
            page = browser.new_page(viewport=viewport)
            requested: list[str] = []
            missing: list[str] = []
            page_errors: list[str] = []
            install_route(page, requested, missing)
            page.on("pageerror", lambda error, errors=page_errors: errors.append(str(error)))
            page.set_content(html, wait_until="domcontentloaded", timeout=30_000)
            page.wait_for_timeout(4_500)
            page.evaluate("document.documentElement.style.scrollBehavior = 'auto'")

            initial = page.evaluate("({...window.__scrollSequenceDebug})")
            require(initial["ready"] is True, f"{name}: player did not initialize.")
            require(initial["targetFrame"] == 0 and initial["renderedFrame"] == 0, f"{name}: first frame mismatch.")
            require(not missing and not page_errors, f"{name}: runtime errors: {missing or page_errors}")

            geometry = page.evaluate("""() => ({
              header: document.querySelector('#site-header').getBoundingClientRect(),
              canvas: document.querySelector('canvas').getBoundingClientRect(),
              overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
            })""")
            require(geometry["overflow"] == 0, f"{name}: horizontal overflow detected.")
            require(abs(geometry["canvas"]["top"] - geometry["header"]["bottom"]) < 2, f"{name}: header/canvas overlap.")

            if name == "desktop":
                end_y = page.evaluate("""() => {
                  const story = document.querySelector('.scroll-story');
                  const sticky = document.querySelector('.scroll-story__sticky');
                  const top = scrollY + story.getBoundingClientRect().top;
                  return top + story.offsetHeight - sticky.getBoundingClientRect().height;
                }""")
                page.evaluate("y => scrollTo(0, y)", end_y)
                page.wait_for_timeout(3_500)
                last = page.evaluate("({...window.__scrollSequenceDebug})")
                require(last["targetFrame"] == 299 and last["renderedFrame"] == 299, "Desktop: final frame mismatch.")
                page.evaluate("scrollTo(0, 0)")
                page.wait_for_timeout(2_500)
                reverse = page.evaluate("({...window.__scrollSequenceDebug})")
                require(reverse["targetFrame"] == 0 and reverse["renderedFrame"] == 0, "Desktop: reverse playback failed.")

            results[name] = {
                "initial_frame": initial["renderedFrame"],
                "cache_limit": initial["cacheLimit"],
                "startup_max_frame": initial["maxRequestedFrame"],
                "horizontal_overflow": geometry["overflow"],
            }
            page.close()

        page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
        requested: list[str] = []
        missing: list[str] = []
        install_route(page, requested, missing)
        page.set_content(html, wait_until="domcontentloaded", timeout=30_000)
        page.wait_for_timeout(3_500)
        reduced = page.evaluate("({...window.__scrollSequenceDebug})")
        require(reduced["reducedMotion"] is True, "Reduced-motion mode was not detected.")
        require(reduced["renderedFrame"] == 149, "Reduced-motion representative frame is incorrect.")
        require(not missing, f"Reduced-motion missing assets: {missing}")
        results["reduced_motion"] = {"representative_frame": reduced["renderedFrame"]}
        page.close()
        browser.close()

    return results


def main() -> None:
    subprocess.run(["node", "scripts/generate-manifest.mjs"], cwd=ROOT, check=True)
    subprocess.run(["node", "scripts/build-standalone.mjs"], cwd=ROOT, check=True)
    manifest = verify_manifest_and_http()
    browser = browser_checks(build_inline_page())
    report = {"manifest": {"frameCount": manifest["frameCount"], "format": manifest["format"]}, "browser": browser}
    (ROOT / "TEST_RESULTS.json").write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"TEST FAILURE: {error}", file=sys.stderr)
        raise
