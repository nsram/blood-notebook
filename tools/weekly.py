"""Compare the browser package with Blood. Optionally stage a copy for testing."""
import argparse
import base64
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import tarfile

ROOT = Path(__file__).resolve().parents[1]
ENGINE = ROOT / "vendor/blood-wasm"
NPM = "https://registry.npmjs.org/@sigmasd%2fblood-wasm"
BLOOD = "https://api.github.com/repos/anomalyco/blood/releases/latest"


def get(url):
    curl = "curl.exe" if os.name == "nt" else "curl"
    return subprocess.check_output([curl, "--proto", "=https", "--fail", "--silent", "--show-error",
                                    "--retry", "2", "--max-time", "120", url])


def version(s):
    if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", s):
        raise ValueError("Review nonstandard version manually")
    return tuple(map(int, s.split(".")))


def stage(target, tag, dist):
    if target.exists() or ROOT in target.parents:
        raise SystemExit("Choose a new directory outside this source tree.")
    url = f"https://registry.npmjs.org/@sigmasd/blood-wasm/-/blood-wasm-{tag}.tgz"
    if dist["tarball"] != url:
        raise ValueError("Unexpected npm package URL")
    data = get(url)
    digest = "sha512-" + base64.b64encode(hashlib.sha512(data).digest()).decode()
    if digest != dist["integrity"]:
        raise ValueError("npm digest mismatch")
    shutil.copytree(ROOT, target, ignore=shutil.ignore_patterns(".git", "Blood-Notebook.html",
                                                               "blood-wasm", "__pycache__", ".venv"))
    engine = target / "vendor/blood-wasm"
    engine.mkdir(parents=True)
    with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as archive:
        for entry in archive:
            if entry.isdir():
                continue
            path = PurePosixPath(entry.name)
            if (not entry.isfile() or path.parts[0] != "package" or ".." in path.parts
                    or "\\" in entry.name or ":" in entry.name):
                raise ValueError("Unexpected archive entry")
            dest = engine.joinpath(*path.parts[1:])
            dest.parent.mkdir(parents=True, exist_ok=True)
            with dest.open("xb") as output:
                shutil.copyfileobj(archive.extractfile(entry), output)
    info = json.loads((engine / "package.json").read_text(encoding="utf8"))
    if (info["name"], info["version"]) != ("@sigmasd/blood-wasm", tag):
        raise ValueError("Package metadata mismatch")
    (target / "candidate.json").write_text(json.dumps({"url":url,"integrity":digest}, indent=2), encoding="utf8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--stage", type=Path, help="Create a candidate copy only for a newer browser package")
    args = parser.parse_args()
    local = json.loads((ENGINE / "package.json").read_text(encoding="utf8"))["version"]
    releases = json.loads(get(NPM))
    latest = releases["dist-tags"]["latest"]
    official = json.loads(get(BLOOD))["tag_name"].removeprefix("v")
    newer = version(latest) > version(local)
    lag = version(official) > version(latest)
    summary = [f"Bundled Blood {local} · Browser package {latest} · Native release {official}"]
    if lag:
        summary.append("The browser port trails the native compiler. Use the browser version for these notebooks.")
    if newer:
        summary.append("New browser build available for compatibility testing.")
        if args.stage:
            stage(args.stage.resolve(), latest, releases["versions"][latest]["dist"])
            summary.append(f"Candidate staged at {args.stage}. The original files are unchanged.")
    else:
        summary.append("No newer stable browser build available.")
    print("\n".join(summary))
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf8") as log:
            print("\n\n".join(summary), file=log)


if __name__ == "__main__":
    main()
