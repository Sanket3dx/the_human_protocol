# AI Doomsday Clock · 18 December 2026

The owner requested a clean static homepage on main. The previous main tip is retained on backup-main-5036662. The separate phase1 branch was left intact. Its old deployment workflow can still publish to the same Pages URL if someone pushes there.

The site directory is self-contained. Serve it as static files. Indexing stays disabled for the Pages preview.

## Verification before push

- node --check dist/clock.js passed locally (the preview directory is committed as site).
- Parsed the Pages workflow with Python yaml.safe_load. It has build and deploy jobs.
- Checked the desktop layout and 390px and 320px phone frames in Chromium. Fixed and rechecked the narrow header.
- Verified all three scenario choices, reloaded the 2040 URL, generated the poster and observed the PNG download event. Native phone sharing remains device-dependent.
- The countdown dates are fictional. Signals and threat sources require manual review. When updating the leading signal, update the poster text in clock.js too.

## 18 December 2026 · Evidence update

- Kept the sections and five indicators. Added expandable sources to the three Signals entries for model releases, model redistribution, science, power, vulnerability reporting and incidents.
- Ran node --check dist/clock.js and an HTMLParser check for three signal trails, five indicators, valid section targets, 21 distinct external source URLs and the quarterly CVE change.
- Verified desktop fit, opened evidence in 320px and 390px frames, and confirmed the updated poster rendered. Signals remain manually curated. The social link is commentary, and the model redistribution study is a preprint.

## 18 December 2026 · Model timeline

- Extended Point of No Return with a sourced US–China comparison and 18 dated milestones. Region follows company affiliation, including Google’s UK-based DeepMind lab. The milestones are a selection. The table uses independent annual data and a March Arena snapshot.
- node --check dist/clock.js passed. HTMLParser checks covered region counts, descending dates, section targets and unique IDs.
- Browser checks covered the four-row default, both region filters, expanding and collapsing the list, and all 18 entries. Table and expanded list scroll widths matched client widths at 320px and 390px. The mobile screenshot capture timed out, so sizing was checked using browser layout measurements.

## 18 December 2026 · Safety timeline

- Added three incident reports and two studies of emergent communication. The #safety view includes all five and the existing blackmail simulation. Dates refer to the source publication. Experimental language findings are separate from the incidents.
- node --check dist/clock.js passed. HTMLParser checks found 23 chronological milestones, 6 safety entries and 42 distinct external sources. Verified #safety in the local browser, including the shortcut from Signals, switching back to China and All events, and six visible entries without list overflow at 320px and 390px.
- The first Pages check returned a new filter with stale script behavior. The Pages workflow now uses commit-specific CSS and JavaScript filenames in the published HTML and retains the original files for older cached pages.

## 18 December 2026 · Breakthroughs

- Made Breakthroughs the initial timeline view. Added ten milestones alongside AlphaGo, including the formal Riemann proof announcement and a separate December preprint. The timeline compares different systems over time. The chronology can run from 1997 forward or newest first.
- node --check dist/clock.js and HTMLParser checks passed. There are 33 dated entries, including 11 breakthroughs and 6 safety entries. The browser confirmed both sort orders and switching to All events, US, China and AI safety. Filter and list widths fit 320px, 390px, 770px and desktop previews.

## 18 December 2026 · Scenario artwork

- Replaced the skull with a human facing a machine under a red eclipse. The default scene is 2030. Alternate scenes load on selection. A downloaded poster uses the chosen scene and scenario name. Static social metadata uses the 2030 scene for every link.
- Checked all three scenes in Chromium, including 320px and 390px mobile layouts, reloaded the 2040 link and verified its poster preview and PNG download. The local Pages build checks passed, including all three WebP assets and the noindex directive.

## 18 December 2026 · Single progress clock and Theories

- Superseded the illustrative dates and three artworks with one countdown and monolith. Old scenario links resolve to this clock. The timer and PNG poster use the same METR projection. Theories are independent of the calculation.
- When METR publishes a comparable combined benchmark, update site/benchmark.js, the method, source dates, fallback text, poster and tests together. Figure 10 uses human task minutes at 50% success. The clock stops at the projected threshold until evidence is reviewed.
- Verified the local Pages build, three benchmark tests, old links, method dialog, PNG download, expanded theories and layouts at 320px, 390px, 770px and desktop. Indexing remains disabled.

## 18 December 2026 · Theories

- Removed the four original entries. Only add theories supplied by the owner. The first asks whether a superintelligence could secretly run a leading AI company. It opens by default.

## 18 December 2026 · Robot animation

- Added three patrol drones over the monolith and a moving robot portrait inside The Unseen CEO. The poster captures the drone layer. The robot reacts to pointer movement locally. No camera or network access is involved.
- Three.js math drives the perspective and articulated parts. Canvas draws the panels. To regenerate the checked-in site/robots.js, run npm ci and npm run build from graphics. Pages serves the local bundle with a versioned filename.
- Reviewed both canvases in desktop and 320px and 390px Chromium layouts. The Pages checks include tests for offscreen rendering, Pause, reduced motion and tab visibility.

## 18 December 2026 · Restore the original headline

- Restored “AI Doomsday Clock” and “How much time do we have left?” across the homepage and sharing surfaces. The countdown still labels the projected software benchmark. Its calculation is unchanged.
- Verified the two-line title at 320px, 390px, 770px and desktop widths and inspected the PNG poster. All four automated tests passed.

## 18 December 2026 · Interactive trail

- Five fragments unlock a fictional ending to The Unseen CEO. Progress is local to the browser, syncs across open views and can be reset after completion. The footer opens the hint dialog. The clock projection and evidence are independent of the puzzle.
- The patrol responds to the pointer. Threat panels tilt and scan. The milestone slider follows visible events and links to the selected entry. A simulated radio, timeline tunnel and mechanical iris use the existing Three.js projection and motion controls.
- Verified a five-fragment playthrough, persistence across reload, reset, synchronized discoveries, keyboard controls, filter changes and 320px, 390px and 770px widths. The build and four tests passed.
