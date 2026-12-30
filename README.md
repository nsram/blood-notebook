# Blood Notebook

**Course 0.3.3 · 29 December 2026 · Blood 0.0.25 · 9 modules · 51 runnable examples · 8 Second Look puzzles**

Open **index.html** from your computer in a recent desktop Chrome. You can disconnect from the internet before the first launch. Everything needed to run the course is in that file, including the compiler, standard library, editor and lessons. No local server, installed Blood toolchain or account is required. Allow a few seconds for the Run buttons to become available. The browser compiler uses several hundred megabytes of memory, so use one tab.

## Explore both courses

[Blood Notebook](https://nsram.github.io/blood-notebook/) teaches the language. [Second Look](https://nsram.github.io/blood-notebook/second-look/) offers eight interactive algorithm puzzles. Each lesson lists related puzzles, and each puzzle links back to relevant lessons. Use the course map to jump to any puzzle. Hints and worked repairs are available from the start.

[Thinking in Blood](https://nsram.github.io/thinking-in-blood/) is the illustrated companion book, available as HTML and PDF.

Share a specific destination with a link such as [Pattern matching](https://nsram.github.io/blood-notebook/#module-05) or [The tree with two answers](https://nsram.github.io/blood-notebook/#puzzle-04). Both views use the same WebAssembly worker, standard library and editor. Download the root `index.html` for offline use. The small page at `second-look/index.html` only forwards visitors to the puzzle view.

## Publish on GitHub Pages

1. Keep the root `index.html`, the `second-look/` directory and the existing `.nojekyll` file in the repository. If replacing an earlier checkout, remove the obsolete generated `Blood-Notebook.html` from Git.
2. Commit the files and push to `main` using Git or GitHub Desktop. The entry file exceeds GitHub’s browser upload limit.
3. Under **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then save. Once deployed, open the project URL ending in `/blood-notebook/`.

The site is static. GitHub Pages serves `index.html` directly, with no build step. The included compatibility workflow only runs checks. After changing lessons or source code, run `python3 build.py` and commit the regenerated `index.html` alongside those edits. For a standalone download you can rename a copy to `Blood-Notebook.html`. Renaming a local file can change which saved drafts your browser can access, so export important edits first.

The single HTML file is 49.57 MB (47.28 MiB) in this release. The compiler and standard library are gzip-compressed by the upstream project. Embedding them in an HTML-safe Base85 alphabet saves about 3.25 MB compared with Base64. Browsers only need the HTML to run the notebook.

## Try this first

1. In Module 1, run the greeting and change the text. Look for the value and its type under the cell.
2. Run cell 5. The notebook first evaluates the earlier cells. You should get 12 from calling `double` twice on 3.
3. In cell 4 change the body to `x + x + x`. Run cell 5 again. It should now return 27. Reset cell 4 to recover the original definition.
4. Select **Run all** for a fresh run. Finish the separate Celsius exercise and answer the exit question. A checkmark in the sidebar records a passed coding practice.

**Shift + Enter** runs and advances. **Ctrl + Enter** or **⌘ + Enter** stays in the cell. Use **Stop** for a long computation. Restarting preserves source. Clear outputs hides the results. Each cell accepts a Blood REPL input. Put `// %%` on a line by itself to separate several inputs in the same cell. Inspect `:list` or `:type 1i64` in a new code cell.

## Follow the course

| Module | Code cells | Apply the idea |
| --- | ---: | --- |
| 1. First steps in Blood | 6 | Read types, connect two cells and test temperature conversion. |
| 2. Expressions and decisions | 5 | Catch a boundary error using scores on either side of a cutoff. |
| 3. Functions, recursion and loops | 5 | Compare three power functions on a range of small inputs. |
| 4. Modeling data | 5 | Build a tree for the expression `(x + 3) * 2`. |
| 5. Pattern matching | 4 | Evaluate a tree and test two simplification rules. |
| 6. Higher-order programming | 5 | Use the same tree traversal to evaluate the formula and count nodes. |
| 7. Ownership, failures and services | 5 | Move a vector, recover from a typed failure and supply a clock or a grading policy. |
| 8. Refinements and verification | 7 | Find the best split of five measurements. Check ties and invalid input. |
| 9. Testing and confidence | 9 | Reproduce an overbooking bug, test a repair and check every transition of a finite model. |

Each module includes a prediction before every example, an explanation, an experiment, one independent coding exercise with tests, a hint, a reference solution and an exit question. The supplied practice function intentionally fails a test. **Run all** excludes practice. Click **Check answer** to test it separately.

In Module 8 run through cell 5, then move the divider. Blood calculates the cost at each cut. The display uses those values and calculates the two group means for the selected cut. For the supplied data, cut 2 produces the lowest total squared error of 12.5. The plot supports short, strictly increasing lists of literal numbers. The later code separately tests repeated observations.

## Try the path explorer

Run Module 9 and open the output of cell 8. Select **Shortest violation**. The original rule reaches 0 → 1 → 2 → 3. The repaired rule stops accepting guests at two. Use Undo to back up one step and try Cancel. The two cards follow the same sequence. Try changing the comparison in cell 1, then rerun cell 8 to see the search respond to new Blood output.

The workshop model assumes one event at a time and a complete state described by a single count. Book and Cancel are the only actions. Blood calculates both transition tables. The notebook uses JavaScript to search each table breadth-first, remembering visited states. Cell 9 checks the initial state and every transition from every safe count in Blood. The short proof by induction is valid for that model only. A double-booking race would need additional states for partially completed reservations.

The diagnostic lab demonstrates a separate compiler check, use after a conditional move. The property example uses a small repeatable generator written in Blood. Terminal-only generated tests and the optional [verify library](https://github.com/anomalyco/blood/blob/v0.0.25/pkg/verify/README.md) are discussed separately. The browser edition does not load that package or claim to verify arbitrary programs.

## Keep your edits

- **Save** downloads the current notebook as a small `.bloodnb` file containing editable code, notes and the practice draft. **Open** imports a copy without running it. The nine original files are in `lessons/`.
- **Export HTML** embeds the current edited notebook in a standalone copy of the course. Outputs are recomputed on demand. Save each edited module you want to transfer.
- Drafts and practice completion use browser storage when available. Storage for local HTML can depend on the path and the browser. Save an explicit copy before moving files, leaving scratch work, resetting a lesson or clearing browser data.
- **New** opens a blank notebook. Add code or Markdown cells. Double-click a note to edit it. Use the sidebar to return to a course module.

## How it runs

The interface adapts the October 2026 Scala 3 Core Notebook, including its cell operations, Markdown rendering, CodeMirror editor, save controls and Stop/Restart workflow. The [OCaml course](https://fplaunchpad.org/ocaml_nptel/) inspired the teaching structure. The lessons and compiler integration are specific to Blood.

The [community browser port](https://github.com/sigmaSd/blood-repl) supplies [Blood](https://github.com/anomalyco/blood) through the pinned package `@sigmasd/blood-wasm@0.0.25`. The package contains the WebAssembly compiler and bundled library. A dedicated Web Worker hosts the interpreter. The engine reuses an unchanged sequence of previously evaluated cells when moving forward. It replays definitions after a relevant edit, a restart or a practice run. Replaying can repeat side effects. Each module starts independently.

Blood programs see a simulated disk and clock and have no network access. Use a native toolchain for external services, native performance measurements or packages outside the embedded library. Keep the version visible when comparing diagnostics with other Blood installations.

## Rebuild offline

Extract the archive, open a terminal in the `blood-notebook` directory and use Python 3.9 or newer. The build uses only the standard library. On Windows, `py -3 build.py` also works.

```sh
python3 build.py
```

This replaces the generated HTML in that directory. Edit the JSON files under `lessons/` or the HTML, CSS and JavaScript under `src/` before rebuilding. Edit the puzzle sources under `second-look/` and the shared lesson links in `src/companions.js`. The same root build generates both views. Keep module and cell IDs stable to preserve the connection to saved drafts. If changing lesson counts, update the count check in `build.py` and review the test record. The original compressed Blood compiler assets are included, so rebuilding the page needs no download. Recompiling the compiler itself is a separate upstream process.

## Test the course

The command-line tests need Node 24.11 or newer. Browser automation also needs Playwright and its browser. Installing those test tools requires a connection. They are optional for learners.

```sh
node tests/payload.mjs
node tests/cells.mjs
node tests/diagnostics.mjs
python3 -m pip install playwright==1.62.0
python3 -m playwright install chromium
python3 tests/pages.py
python3 tests/browser.py
python3 tests/history.py
python3 tests/companions.py
python3 second-look/test.py
```

The payload test compares decoded bytes with the vendored runtime. The Pages test starts a temporary loopback server, opens the project root, disconnects and runs the first cell.

Use the `CHROME` environment variable to select an existing Chromium executable. The browser tests open a local file with network access disabled. The `core` and `ux` arguments run the two halves separately. `tests/verification.json` contains the accepted Blood results for all starter cells and both variants of each coding exercise. The browser compares exact returned values, result kinds and displayed value types against this record. Review intentional changes before regenerating it with `node tests/cells.mjs . tests/verification.json`. Refer to `tests/results.txt` for the test environment and scope.

## Weekly compatibility checks

`python3 tools/weekly.py` uses curl to compare the pinned version with the native GitHub release and the browser package on npm. Add `--stage ../blood-candidate` to prepare a separate source directory when a newer browser release is available. It checks the npm archive digest and leaves the current bundle in place.

The supplied GitHub Actions workflow checks on Mondays at 12:21 UTC and can also run manually. It takes effect when the contents of this directory are at the root of a GitHub repository with Actions and schedules enabled on its default branch. The jobs target Chromium on Linux, macOS and Windows. Each job runs the course tests against the staged candidate if available, otherwise against the pinned build. The workflow has read-only repository access and does not publish or replace the course.

For a release, review the changes and notices, resolve any failed checks, and run the full suite on the candidate. Keep the last known working HTML, update the pinned package, refresh the version manifest and preserve the original module IDs. A newer native release alone cannot update the browser compiler.

## Provenance

The editor and runtime retain their license files under `vendor/`, including the Blood third-party and Unicode notices. The Scala upstream license is in `licenses/Scala-upstream.txt`. The Help menu also includes these notices. `manifest.json` records the package digest, generated HTML checksum and release inputs.

## How we got here

Open the disclosure below a module introduction for a timeline, a comparison of syntax and a connection to [Power in the Blood](https://nsram.github.io/podcast-courses/happy-path-programming-128-power-in-the-blood-dec-2026.html). Historical comparisons do not imply direct influence. Dates identify the period discussed in each entry. The snippets illustrate notation and may require surrounding definitions. Click a name for a personal profile, an institutional archive, a joint publication or the project’s own history.

The interview notes paraphrase Kit Langton on Happy Path Programming episode 128, 24 December 2026. The [cleaned transcript](https://github.com/nsram/podcast-courses/blob/00fa02568201b130b9ae903be680fe5bf6b209e3/happy-path-programming-128-transcript-dec-2026.md) is based on caption data with reconstructed speaker labels. The links use that snapshot and point to the original video for context. The follow-up questions are course exercises. The text and timelines work offline. External sources and videos require a connection.

Edit the history object in a module’s source file to change these notes. It is read from the bundled curriculum so that the latest history is also available to learners who reopen an older draft.

Search for **Unison** in Module 1 to explore definition identity and caching. **ZIO** appears in Modules 6, 7 and 9 for effect composition, resource scopes and service substitution. Module 7 also covers TypeScript Effect. Each comparison links to the relevant interview segment.

## Optional Lean proof

In Module 9, open the Lean panel after the transition lab. The notebook displays the checked source and offers a download. Run `lean examples/Booking.lean` with Lean 4.12.0 or paste the file into the Lean Playground. The proof requires no external packages. The notebook itself runs Blood only.

The induction covers every finite sequence of Book and Cancel from any valid count for any natural-number capacity. This is a proof about the Lean model. It assumes atomic events and does not establish equivalence with the Blood program. As a negative check, substituting a non-strict comparison in the booking branch prevents the proof from closing.
