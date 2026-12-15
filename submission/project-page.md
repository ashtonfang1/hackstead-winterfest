# Frostline — Devpost project page fields

Each section below matches one field on the Devpost project page. Copy the content of that section into the field.

## Project name

Frostline

## Elevator pitch (tagline, 140 characters max)

Most winter apps stop at the forecast. Frostline turns it into a household plan that works when the power goes out.

(115 characters.)

## About the project (Project Story)

About 1,350 words, Markdown, with one LaTeX equation.

## Inspiration

Most winter apps answer one question: what will the weather do? At 2 A.M., with the heat off, the useful question is different: what do I do next?

Plows reach a side street late. A crew reaches a house later. A neighbour can reach a neighbour in minutes. I wanted to build the plan that sits between the forecast and the 911 call: what to buy, what to fix, when to leave, who to call, and what to do when the lights go out.

The first version was one long command screen. It looked like a dashboard. That was the wrong shape for the moment it needed to work. I rebuilt it around three real moments: **before**, **during**, and **after** a winter storm.

## What it does

Frostline reads the next 48 hours of live forecast for a real address and turns it into a plan for a real household.

- **Today and Storm.** A storm severity score from 0 to 100, built from wind chill, wind, snow and ice. It shows the peak time, the main hazard, outage risk, the safe-to-stay window, a 48-hour chart and a plain hourly table.
- **Prepare.** A readiness score, a kit with quantities calculated from the household, 28 room-by-room home tasks, and 44 jobs placed on the real clock before the storm starts.
- **Cold clock.** A first-order cooling model. If the heat fails, it uses the actual hourly forecast, the insulation and the building type to estimate when indoor air reaches the 12 °C planning line, and when the pipes may freeze. Backup heat moves the whole curve.
- **During an outage.** A persistent outage clock, fridge and freezer windows, an indoor-temperature check with a leave warning, and six short playbooks for power, cold, carbon monoxide, pipes, food and a stranded car.
- **2 A.M. mode.** A separate full-screen emergency surface. Four pictures replace the dashboard: fire or CO, medical, power out, or a cold house. One instruction per screen, one large button, a permanent 911 button and read-aloud steps. It uses the real outage clock, freezer setting and room reading, and adds steps for refrigerated medicine, medical power, pets and mobility.
- **Street and brief.** Rank the neighbours who need a check first, build a two-call phone tree for the whole street, get a walking sweep route, and print a one-page hand-off brief or a large-print fridge card.
- **Guides and offline.** Fourteen plain-language guides with sources from CDC, Ready.gov, Red Cross, CPSC, FDA, WHO and NOAA. The app, guides, plan and timers are stored on the device after the first visit.

No account, no app server, no analytics. The saved household profile, checklists, outage state, log and neighbour list stay in the browser. The app sends coordinates to Open-Meteo for the forecast and to BigDataCloud for a place name; a place search sends the text you type. A JSON backup exports the saved data.

The demo household, its address, its 555 phone numbers and all neighbour names are fictional sample data.

## How I built it

- **Front end:** React 19, TypeScript and Vite, with hand-written CSS. Lucide supplies icons and Fontsource supplies self-hosted fonts. There is no UI kit.
- **Weather:** Open-Meteo forecast and geocoding APIs. No API key. The last forecast is kept for offline use and labelled “Saved weather” when the network is gone.
- **The models:** The storm index combines peak hourly hazard with the number of hazardous hours. The household score combines storm exposure with vulnerability points. The cold clock is a first-order model:

  $$T(t+\Delta t)=T_\text{out}+(T_\text{in}-T_\text{out})e^{-\Delta t/\tau}$$

  A pipe-cavity model sits between indoor and outdoor air, so the app can show a pipe-freeze time as well as the indoor planning line. Kit quantities use 4 L of water per person per day, three days of no-cook food and seven days of medicine. The phone tree is breadth-first over the risk ranking; the sweep route is a nearest-neighbour loop.
- **Offline:** `vite-plugin-pwa` and Workbox precache the app shell, guides, checklist data and fonts. The forecast uses a network-first cache. Deep links work because the host serves `index.html` for unknown paths.
- **Art:** Every scene is hand-built inline SVG. There are no image files, so the art adds no image requests and works in a blackout.
- **Privacy:** The saved plan is local. There is no login, no app database and no tracking script. The only network calls are forecast and place lookups to Open-Meteo and BigDataCloud.
- **Testing:** I used Playwright and manual browser checks for every route, the 2 A.M. paths, the outage clock, the indoor-temperature warning, the print layout, keyboard focus and an offline reload.

## Challenges I ran into

**The 2 A.M. screen cannot be a dashboard.** A dashboard is useful when you have time to think. At 2 A.M. you need one instruction, one button and a voice. I made 2 A.M. mode a separate surface with its own focus trap, a permanent 911 button, a screen wake lock where the browser allows it, and a 2 A.M. layout that does not load the app shell behind it.

**Conditional steps moved the art.** The outage path adds steps for pets, refrigerated medicine, medical power and mobility. At first, the step scene followed the step number, so turning pets off shifted every later drawing. I moved the scene onto each step’s data. Now the picture follows the instruction, not the list position.

**Live data and a dead network are opposites.** The app needs a live forecast to plan, but the plan has to survive without one. The service worker precaches the app and guides, the forecast is cached, and the interface says “Saved weather” instead of pretending the data is live.

**Safety copy needs limits, not confidence.** The cold clock is an estimate. The 12 °C line is a planning threshold, not an official limit. The storm index is a planning aid, not a warning scale. Those limits are written on the screen, next to the number they qualify. Each guide carries its sources and a “do not do this” list.

**One state, many screens.** The kit, home check, countdown and action plan all feed one readiness score. The 2 A.M. path and the During page read the same outage clock and freezer setting. I had to keep the IDs and timestamps consistent so a checkbox on one page changed the number on another.

## What I learned

- **A forecast is not a plan.** The app became useful when it could say what to buy, what to switch off and when to leave.
- **A model is only useful if the screen shows its assumptions.** The cold clock is one line of maths, but the version people can trust says why it gives 9 hours and what would change that number.
- **In an emergency, less is more.** The guides are for preparation. The playbooks are short because nobody reads a page when the alarm sounds.
- **Offline is a design constraint, not a checkbox.** It changes the data model, the copy, the service worker and the demo.
- **AI tools make more code possible, but they do not remove the review.** The best results came from testing real flows, especially the conditional 2 A.M. steps and the offline reload.

## What's next

- Test the plan with older adults and people who have lived through a multi-day outage.
- Add local emergency numbers and translations instead of assuming 911.
- Make the phone tree and sweep route easier to share with a whole street.
- Add a native install target and a stronger wake-lock path on iOS.
- Work with a local emergency agency to review the safety copy and the model limits.

## Tools and what I wrote

I set the product direction, the household data model, the scoring rules and the scope, reviewed the safety copy, and tested the app in the browser. An AI coding assistant inside Freebuff wrote first drafts of the code and copy, and helped refactor and test. The app uses the open-source libraries and public APIs listed below. Everything was built for Hackstead: Winterfest 2026.

## Built with (20 tags, one at a time; 25 max)

```text
React 19
TypeScript
Vite
CSS
HTML5
Lucide
Open-Meteo API
Progressive Web App
Workbox
Service Worker
Web App Manifest
Fontsource
Web Speech API
Screen Wake Lock API
localStorage
SVG
Node.js
Playwright
Accessibility
Responsive design
```

## "Try it out" links

| Label | URL |
| --- | --- |
| Live app | https://frostline-1andn5-preview.freebuff.site/ |
| Code on GitHub | https://github.com/ashtonfang1/hackstead-winterfest |

Do not paste `https://frostline-1andn5.freebuff.site` yet; that clean production address is not live.

## Project Media — image gallery (upload in this order)

All 12 files are 1536 × 1024 (3:2), PNG, and under 1 MB.

**One download for all 12:** https://raw.githubusercontent.com/ashtonfang1/hackstead-winterfest/main/submission/frostline-gallery.zip (5.8 MB). Unzip it, open the `frostline-gallery` folder, select all 12 images in the Devpost file picker (they sort 01 to 12), and upload them in one step. Drag and drop works too.

1. `submission/gallery/01-today.png` — Today: the storm and the next move. **Cover image.**
2. `submission/gallery/02-storm.png` — A live 48-hour forecast, scored for risk.
3. `submission/gallery/03-prepare.png` — Get ready, one door at a time.
4. `submission/gallery/04-kit.png` — A kit sized for this household.
5. `submission/gallery/05-cold-clock.png` — How long the house stays safe without heat.
6. `submission/gallery/06-during.png` — The power is out. The clock is running.
7. `submission/gallery/07-street.png` — Who to call first, and who to check.
8. `submission/gallery/08-brief.png` — One page a responder can use.
9. `submission/gallery/09-guides-offline.png` — Fourteen guides, with sources. Works offline.
10. `submission/gallery/10-countdown.png` — Practice mode: every job on the real clock.
11. `submission/gallery/11-two-am-triage.png` — 2 A.M. mode: four pictures, no dashboard.
12. `submission/gallery/12-two-am-step.png` — One action per screen, with your real numbers.

## Video demo link

Devpost embeds a video from YouTube, Vimeo or Youku only. A GitHub link or a raw MP4 link is rejected with a red error.

1. Upload `submission/video/frostline-demo.mp4` to YouTube and set visibility to **Public**.
2. Wait until YouTube finishes processing the HD version (it can take a few minutes).
3. Open the video, pick **1440p** in the quality menu, and check it in fullscreen.
4. Paste the YouTube URL into the Video demo link field.

The file: 3:06 long, 2560 × 1440 (1440p), 25 fps, H.264 High (about 3.4 Mbps), AAC stereo, 84.7 MB, −14.4 LUFS. Upload this file as-is. YouTube gives 1440p uploads its VP9/AV1 stream, which keeps small text sharp in fullscreen and theatre.

Suggested YouTube title:

```text
Frostline — Winter, handled | Hackstead: Winterfest 2026
```

Suggested YouTube description:

```text
Most winter apps stop at the forecast. Frostline turns it into a household plan that works when the power goes out.

A 3-minute demo (3:06) of the live forecast, the calculated kit, the cold clock, the 2 A.M. emergency mode, the street phone tree, the printable brief, and the offline guides.

Live app: https://frostline-1andn5-preview.freebuff.site/
Code: https://github.com/ashtonfang1/hackstead-winterfest

Built with React, TypeScript and Vite. Weather by Open-Meteo. No account, no app server, no tracking. The household and neighbours in the demo are fictional sample data.

0:00 Cold open
0:10 Today and Storm
0:35 Prepare and kit
1:02 Cold clock
1:20 2 A.M. mode
2:01 During, Street and brief
2:28 Guides, offline and close

Tip: pick 1440p in the quality menu for the sharpest text.
```
