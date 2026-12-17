"""Compare an archived standalone v4 page with the local TEDOOM entry point."""
import argparse
from pathlib import Path
from statistics import median

from playwright.sync_api import sync_playwright


def sample(page, path, level):
    page.goto(path.as_uri())
    page.wait_for_function("window.TEDOOM_API?.screen==='start'")
    load = page.evaluate("Math.round(performance.now())")
    page.evaluate("i=>TEDOOM_API.begin(false,i)", level)
    page.wait_for_timeout(350)
    fps = page.evaluate("""async()=>{
        const ticks=[];
        for(let i=0;i<120;i++)ticks.push(await new Promise(requestAnimationFrame));
        return 119000/(ticks.at(-1)-ticks[0]);
    }""")
    return load, fps


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("before", type=Path, help="Original standalone tedoom.html from before the campaign expansion")
    args = parser.parse_args()
    versions = [
        ("v4", args.before.resolve(), [0, 1, 2]),
        ("v5", Path(__file__).resolve().parents[1]/"tedoom.html", [0, 9, 20]),
    ]
    results = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        print("Chrome", browser.version)
        for i in range(3):
            for version, path, indices in reversed(versions) if i == 1 else versions:
                page = browser.new_page(viewport={"width":1366,"height":768})
                for label, index in zip(("E1M1","E2M1","E3M3"), indices):
                    load, fps = sample(page, path, index)
                    assert page.evaluate("TedoomModel.LEVELS.length") == (3 if version=="v4" else 27)
                    print(i+1,version,label,load,round(fps,2))
                    results.setdefault((version,label),[]).append((load,fps))
                page.close()
        browser.close()
    for key, values in results.items():
        print(*key,"median ms / fps",*(round(median(v),2) for v in zip(*values)))
