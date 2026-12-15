# Frostline

**A winter emergency plan for a real household, not a forecast app.**

Built for [Hackstead: Winterfest](https://hackstead.devpost.com/) — theme: Winter Emergency Services.

> Plows reach a side street late. Crews reach a house later. A neighbour reaches a neighbour in minutes.
> Frostline turns the next 48 hours of forecast into a plan that people can act on **before** the power fails — and keeps that plan on the phone when the internet does not.

- **Live app:** [Frostline](https://frostline-1andn5-preview.freebuff.site/) — public preview build, hosted on Freebuff Sites. The clean production URL, `https://frostline-1andn5.freebuff.site`, is not live yet; publishing it needs your OK.
- **Demo video:** [3:06 captioned demo](submission/video/frostline-demo.mp4) — upload it to YouTube before you submit; Devpost embeds YouTube, Vimeo or Youku links only. The 8 s ending extension is in [submission/video/extend/](submission/video/extend/).
- **Submission package:** [SUBMISSION.md](SUBMISSION.md) · paste-ready project page fields: [submission/project-page.md](submission/project-page.md)
- **Source:** https://github.com/ashtonfang1/hackstead-winterfest — the app, gallery and video are on `main`.

---

## The problem

Winter emergencies kill in ordinary ways: a cold house, a blocked vent, a frozen pipe, a driveway nobody can find, a neighbour nobody called. Official warnings tell you a storm is coming. They do not tell you what to do tonight, in your house, with your people.

Most winter apps stop at the forecast. Frostline starts there and answers six questions:

1. **How bad is it here, and when?**
2. **What does that mean for *this* household?**
3. **What should I buy, pack, fix and switch off — and when?**
4. **If the heat stops, how long is the house safe?**
5. **What do I do in the first ten minutes of an outage?**
6. **Who checks on whom, and what does a responder need to know?**

## Why this is not another dashboard

- **It shows before it explains.** Today opens with a winter street scene. Each module is a picture card. The 2 A.M. triage is four scenes, and every step gets a scene. The art is inline SVG, so it works offline and makes no image requests.
- **It is built for 2 A.M., not for browsing.** The emergency button opens 2 A.M. mode: one action per screen, giant type, spoken steps and a permanent 911 button. You do not read a dashboard when the lights go out.
- **The plan ends on paper and on the street.** A one-page hand-off, a fridge card and a roster with tap-to-call numbers. The app does not stop at a score.
- **It models the parts people cannot see.** The house cooling curve, the fridge window, the pipe freeze time and the street call tree are calculated from this household, not copied from a generic checklist.

## What is new in v2

The first version was one long command screen. This version is a real multi-page app built around how people actually use it: **before**, **during** and **after** a storm.

- **A real page structure.** Twenty routes with real URLs, deep links, back-button support and a 404 page.
- **A Prepare section.** Readiness score, a calculated emergency kit, a room-by-room home check, and a 72-hour countdown anchored to the forecast onset.
- **A During section.** Outage clock, fridge and freezer windows, indoor-temperature check, and six step-by-step emergency playbooks.
- **2 A.M. mode.** A separate full-screen emergency path with one action per screen, large type, spoken steps, a permanent 911 button, and no dashboard. It opens with four illustrated choices and gives every step a scene. It works offline and uses the household's own contacts.
- **A guides library.** Fourteen plain-language guides with sources, a key-points box, "do not do this" lists and 911 guidance.
- **An incident log.** Time-stamped notes, automatic outage events, export and print.
- **Search.** Press `Ctrl/⌘ K` anywhere. Search every page, tool and guide.
- **Offline support.** The app, guides, plan and timers are precached by a service worker. Fonts are self-hosted.
- **Backup and restore.** Download the household profile as JSON and restore it on another device.
- **A printable fridge card.** Large print, emergency numbers, outage steps and the people to check.

## Every page

| Page | URL | Question it answers |
| --- | --- | --- |
| Welcome | `/welcome` | Set a place or pick a drill (first visit only). |
| Today | `/` | What is happening, and what do I do next? |
| Storm | `/situation` | How bad is it here, and when? |
| Prepare | `/prepare` | How ready are we, and what is missing? |
| Plan and risk | `/plan` | What does the storm mean for this household? |
| Household profile | `/plan/household` | Who are we planning for, and who do we call? |
| Emergency kit | `/prepare/kit` | What do we need, and how much? |
| Home winter check | `/prepare/home` | What should we fix in the house? |
| 72-hour countdown | `/prepare/countdown` | What do we do, and when? |
| Cold clock | `/clock` | If the heat stops, how long is the house safe? |
| During an outage | `/during` | What do I do right now? |
| 2 A.M. mode | `/night` | The lights are out. What is the next single action? |
| Incident log | `/log` | What happened, and when? |
| Street and check-ins | `/network` | Who needs a check, and who calls first? |
| Call tree and sweep | `/network/call-tree` | Who calls whom, and what is the walking route? |
| Guides | `/guides` | How do I do this safely? |
| Guide detail | `/guides/:slug` | A full guide with sources. |
| Hand-off brief | `/brief` | What does a responder need to know? |
| Fridge card | `/brief/card` | What does everyone in the house need to see? |
| Settings | `/settings` | Location, units, drills, offline and saved data. |

## The parts that matter

### 01 · Today
A real landing page, not a wall of charts. It shows the storm score, the next three actions, the four numbers that matter, a 24-hour chart, the street check and links into every module. "I need help now" goes straight to 2 A.M. mode, so the emergency button does not open a dashboard.

### 02 · Storm
Live 48-hour forecast with a **storm severity index (0–100)** built from wind chill, wind, snow and ice. A new hourly table shows the next 12 hours in plain numbers, and three cards translate the forecast into what it means for driving, walking/shovelling and the house.

### 03 · Prepare
A readiness score combines four things: the ranked plan (40%), the emergency kit (25%), the home check (20%) and the 72-hour countdown (15%). The hub shows the next six open tasks across all four, not another generic checklist.

### 04 · Emergency kit
About 45 items with quantities calculated from the household profile:

- Water: **4 L per person per day × 3 days**, plus a two-week home target.
- Food: **three days of no-cook meals**, nine meals per person.
- Medicine: **7 days minimum**, with a separate flag for refrigerated medicine.
- Power banks, batteries, radio, first aid, hygiene, warmth, alarms, tools, papers, cash, car kit and pet kit.
- Conditional items: baby supplies, pet supplies, car kit and generator fuel only appear when they apply.

### 05 · Home winter check
Twenty-eight tasks in six zones: heat and alarms, water and pipes, power and light, doors and windows, outside and car, papers and people. Each task says **why it matters, how to do it, how long it takes and what it costs**. Essentials are marked so a household can start with the highest-consequence work.

### 06 · 72-hour countdown
Forty-four tasks placed on the real clock at **3 days, 2 days, 1 day, 12 hours, 6 hours, onset, during and after**. If the storm starts Tuesday at 08:00, the list says when to shop, charge, drip faucets, freeze water bottles, stage the generator and start the outage clock. Past-due tasks stay visible and marked.

### 07 · During an outage
The page people open when the lights go out.

- **Outage clock.** Start it once. Frostline counts the **4-hour fridge** window and the **48-hour full freezer / 24-hour half freezer** window, and keeps counting after a reload.
- **Indoor temperature check.** Enter the room temperature and get a plain verdict: above 18 °C, below 18 °C, or below our 12 °C planning line — leave. The app labels 12 °C as a planning threshold, not an official limit.
- **Six playbooks.** Power out, house getting cold, possible carbon monoxide, frozen or burst pipe, food safety and stranded in a car. Each has short numbered steps, a "do not do this" list and an emergency line.
- **Quick dial.** 911, the utility outage line and the warming centre are one tap away.

### 08 · Cold clock (the core model)
If the heat fails, the house becomes the emergency. Frostline runs a first-order thermal model against the *actual* forecast:

```
T(t+Δt) = T_out + (T_in − T_out) · e^(−Δt/τ)
```

`τ` comes from insulation and building type (13–48 hours). A pipe-cavity model sits between indoor and outdoor air, so the app can say **"safe to stay: 8 h"** and **"pipes freeze: 21 h"** for a real address, not a generic checklist. Backup heat (0/4/8/16 h) shifts the whole curve. You can watch the 12 °C planning line and the pipe-freeze marker move as you edit the building.

### 09 · Street and call tree
A neighbour roster with distance, direction, phone number and risk flags. Frostline ranks who to call first, builds a **balanced phone tree** (everyone makes two calls, so five people are reached in three rounds), plots the street as a radar map, and gives a suggested **door-to-door sweep route** with a walking time. Check-in states (unknown / safe / needs help) sort the list. Each number is a tap-to-call link, and a call script is one tap away.

### 10 · Guides
Fourteen guides: staying warm without heat, frozen pipes, generator/CO safety, space heaters, food safety, hypothermia and frostbite, shovelling, winter driving, phone power, pets, medicines and devices, after the storm, family communication and warming centres.

Each guide has a short version, detailed sections, a "do not do this" list, 911 guidance and **source links** to CDC, Ready.gov, Red Cross, CPSC, FDA/FoodSafety.gov, WHO, NOAA and the American Heart Association.

### 11 · Incident log
Time-stamped notes and automatic outage events. Quick buttons for the common events ("power out", "food thrown out", "called a neighbour"). The log can be printed, downloaded as text and included in the hand-off brief.

### 12 · Brief and fridge card
The hand-off brief is one printed page for a crew, a dispatcher or the neighbour who checks on you: street address and phone, storm summary, household vulnerabilities, medical notes, safe-to-stay window, action plan, neighbour list with numbers, emergency contacts, access notes and meeting place. The incident log stays in the app, and the **fridge card** is a large-print version for the kitchen door.

### 13 · 2 A.M. mode
This is the part that is not another dashboard. It is a separate full-screen mode at `/night`, reachable from Today and During.

- **Picture first.** One question: fire/CO, medical, power out, or house getting cold. Four large scenes replace the old paragraph cards. "I am not sure" and "I need to leave" are secondary paths.
- **A scene per step.** The next instruction sits under a drawing: a phone, an open door, the fridge, the thermometer, a neighbour or a warm car. The scene is attached to the step in the data, so a conditional step cannot shift the art.
- **It uses your live state.** The outage path shows the real fridge and freezer time left, the last room temperature, and extra steps for refrigerated medicine, medical power, pets or mobility needs.
- **One action per screen.** Each step has a short title, one sentence, and a large "I have done this" button. No charts, no nested tabs, no long list.
- **Spoken steps.** "Read aloud" uses the browser speech engine. The steps work offline; the selected voice may need a network connection, depending on the device.
- **Your real numbers.** Utility, check-in, neighbour, warming centre, address and 911 are big tap targets. The outage step can start the same clock the rest of the app uses.
- **Built for the dark.** Big type, warm high-contrast colours, a screen wake lock where the browser allows it, keyboard focus moved to each new step and a focus trap so the background is not reachable.
- **It can end with a record.** The run is not written automatically. At the end, one button adds the run to the incident log; the user decides. Starting the outage clock still records that event, as it does elsewhere in the app.

This is the demo moment: open `/night`, choose "The power is out", and show one instruction at a time on a phone.

## Offline and privacy

- No account, no app server, no analytics. The saved profile, kit checks, log and neighbour list live in `localStorage`. Forecast and reverse-geocode calls send coordinates; place searches send the text you type. The calls go to Open-Meteo and BigDataCloud.
- A service worker precaches the app shell, all guides, the checklist data and the self-hosted fonts.
- The last forecast is cached, so the app still opens in a storm. It shows "Saved weather" when the network is gone.
- Live weather needs a connection. All planning, timers, guides, checklists and the 2 A.M. steps work without one; the selected speech voice may still need a connection.
- The JSON backup is the only way to export the saved profile, and the user starts it.

## How it works

| Piece | Implementation |
| --- | --- |
| Forecast | [Open-Meteo](https://open-meteo.com/) forecast API (no key), hourly, 5 days, timezone-aware |
| Places | Open-Meteo geocoding + browser geolocation + reverse geocoding |
| Wind chill | Environment Canada metric formula (valid below 10 °C and above 4.8 km/h) |
| Storm index | Peak hourly hazard (74%) + duration of hazardous hours (26%); cold 40%, ice 30%, snow 24%, wind 16% |
| Outage risk | Peak of (ice × 0.9 + wind × 0.55 + snow × 0.18) — freezing rain and wind are what take the grid down |
| Household risk | 45% storm exposure + 55% vulnerability points, capped, with each factor shown |
| Cold clock | First-order cooling, 15-minute steps, real hourly outdoor temperature, pipe-cavity blend |
| Kit quantities | 4 L water/person/day, 3 days of food, 7 days of medicine, conditional pet/car/generator items |
| Countdown | Tasks anchored to forecast onset at fixed offsets, with past-due detection |
| Food windows | 4 h fridge, 48 h full freezer, 24 h half freezer; 4 °C / 40 °F threshold |
| Phone tree | Breadth-first two-call tree over the priority ranking |
| Sweep route | Greedy nearest-neighbour loop from your door, 4 km/h walking pace |
| 2 A.M. mode | Step data in `src/data/night.ts`; browser SpeechSynthesis for voice (device-dependent); Wake Lock when available; the same outage, contact and log state as the rest of the app |
| Illustration | Hand-built inline SVG scenes in `src/components/illustrations.tsx`; no image files, no external requests |
| Offline | `vite-plugin-pwa` + Workbox precache, runtime cache for forecast and geocoding |
| Fonts | Self-hosted with Fontsource, Latin subset only |
| Icons | Generated with a small Node/zlib script (`npm run icons`) |
| Storage | `localStorage` only. No accounts, no app server, no tracking. Forecast and place lookups receive coordinates. |

### Model limits (stated in the app)
- The storm index is a planning aid, not an official warning scale.
- The thermal model assumes a closed house, no solar gain and no warm neighbours. Wind, sun and occupancy change real results. It is an estimate to plan with, not a guarantee.
- Pipe timing is a model of a wall cavity, not a prediction about one specific pipe.
- The 12 °C leave line is a planning threshold for vulnerable adults, not an official limit. It is labelled that way in the app.
- Emergency numbers are shown as 911 for the US and Canada. Search accepts other countries, so use the local emergency number there.
- The safety content is general household guidance, not medical advice. Local rules and official instructions come first.
- The demo household ("The Parkers", 14 Aspen Way, Apt 2), its 555 phone numbers and all neighbour names are fictional sample data. Replace them with your own street.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # typecheck + production build
npm run icons    # regenerate the PWA icons (optional)
```

Requires Node 20+. No API keys or environment variables.

Deep links need the host to serve `index.html` for unknown paths. `vercel.json` and `public/_redirects` (Netlify) do this already, so a refresh on `/prepare/kit`, `/during` or `/guides/frozen-pipes` opens the right page instead of a 404. GitHub Pages needs a `404.html` copy of `index.html`.

## What I checked

- `tsc --noEmit` and a production build pass.
- The live Open-Meteo forecast loaded for Minneapolis; the storm chart, hourly table and cold clock updated from it.
- Every new route opened by direct URL, including a guide detail and the fridge card.
- The outage clock started, survived a reload and showed the 4-hour fridge / 24-hour freezer windows.
- The indoor-temperature check changed to a danger notice at 10 °C.
- Kit checkboxes persisted after a reload.
- The household street address, phone, medical notes and neighbour phones persisted and appeared in the brief, fridge card and call tree.
- The printed hand-off brief fit one A4 page in Chromium print emulation.
- `Ctrl/⌘ K` search opened, found "generator", and Enter opened the generator guide.
- A log note was added and appeared in the timeline.
- The production service worker installed, controlled the page, and served a guide after the browser went offline.
- 2 A.M. mode opened from During and Today as a full-screen page with no app shell behind it.
- The illustrated Today screen, six picture module cards, four Prepare door thumbnails, fourteen guide scenes, four 2 A.M. choice scenes, the step scenes and the During banner rendered at 1440 and 390 px. Additional 320 px checks on Today, Prepare and 2 A.M. had no horizontal scroll.
- At 760 px the module grid kept two columns, so the picture cards were not cropped into one wide strip.
- The 2 A.M. fire and medical paths ran to their end screens; the outage path included the extra pet step and showed the live half-full freezer window and a 10 °C room reading. With pets, cold medicine and mobility off, STEP 5 still got the light scene, not the fridge.
- The end screen did not log the run automatically. Pressing "Add this run to the log" wrote "2 A.M. mode: Fire, smoke or CO alarm — steps completed" to the incident log.
- "Read aloud" called the browser speech engine with the visible step text; the toggle showed its pressed state.
- The 2 A.M. layout had no horizontal scroll at 390 px and 320 px; the four picture choices, the 911 button and the exit button stayed reachable.
- The print stylesheet produced a one-page fridge card in print emulation.
- 390 px and 1440 px layouts had no horizontal page scroll.
- No app console errors during the checks above.
- The public preview at https://frostline-1andn5-preview.freebuff.site/ was deployed from this build. The page, deep links (`/night`, `/guides/frozen-pipes`, `/prepare/kit`), `/sw.js`, `/manifest.webmanifest` and the icons return 200, and the Welcome screen renders in a browser. The 403 on the PWA manifest came from the old chat-only preview host and does not happen on the public host.

Not checked or not possible here: a real phone install prompt, a real GPS fix, printing on paper, and an offline reload on the new public host (the offline reload passed earlier on the local build). The one-page hand-off was checked by generating an A4 PDF and parsing its page count, not by printing it. The captioned demo is built and checked. Still manual: upload the demo to YouTube, upload the gallery, paste the fields from [submission/project-page.md](submission/project-page.md), and submit on Devpost.

## What I learned

- **A forecast is not a plan.** The app only became useful when it could say what to buy, what to switch off and when to leave.
- **A model is only useful if the screen shows its assumptions.** The cold clock is one line of maths, but the version people trust is the one that says *why* it says 9 hours, and what would change that number.
- **Risk is per household, not per region.** The same forecast is a quiet night for one house and a medical emergency for the next one. The app only became interesting when the plan changed with the people in it.
- **The boring failure modes are the real ones.** Units, timezones, a half-saved profile from an older build and a stale service worker caused more trouble than any weather logic. A demo that blanks out is worse than one that is slightly wrong.
- **In an emergency, less is more.** The long guides are for preparation. The playbooks are six steps because nobody reads a page when the alarm sounds.
- **The screen at 2 A.M. is not the screen at 2 P.M.** A dashboard is useful when you have time to think. The best emergency screen is one instruction, one button and a voice. That is why 2 A.M. mode is a separate surface, not another tab.

## How it was made

- **Written for this event.** No starter kit, no reused project. Everything in `src/` was created for Hackstead: Winterfest.
- **Stack:** React 19, TypeScript, Vite, hand-written CSS (no UI kit), Lucide icons, Open-Meteo APIs, `vite-plugin-pwa`, Fontsource.
- **Research:** the safety numbers and the product priorities came from CDC, Ready.gov/FEMA, Red Cross, CPSC, FDA/FoodSafety.gov, WHO, NOAA/NWS and the American Heart Association. Links appear in each guide.
- **AI tools:** an AI coding assistant inside Freebuff wrote first drafts of the code and copy, and helped refactor and test. Product direction, data model, scoring choices, scope, safety review and final browser testing were done by the author.
- **Accessibility:** semantic headings, skip link, focus moved to the main region on route change, a focus-trapped keyboard search palette and 2 A.M. dialog, 40 px phone and check-in targets, labelled map buttons, no colour-only status, print styles.
- **No cloud service is added for the emergency mode.** Speech goes through the browser's speech engine. The app's automated network requests are for the forecast and geocoding; links the user taps (maps, phone) leave the app.

## Demo video

The recorded demo is [submission/video/frostline-demo.mp4](submission/video/frostline-demo.mp4). It is 3:06, narrated in a calm voice, captioned for silent viewing, and scored with an original ambient track. It opens on a warm animated title, uses four warm chapter cards, adds soft fades and drifting amber light across the app footage, and closes on an animated end card that holds while the snow drifts. The household and neighbours in the demo are fictional sample data. The length meets the Hackstead rule of 3–5 minutes.

The file is the YouTube upload master: 2560 × 1440 (1440p), 25 fps, H.264 High at CRF 19 (about 3.4 Mbps), AAC stereo 48 kHz, 84.7 MB, −14.4 LUFS, −1.5 dBFS. It is a Lanczos upscale of the 1440 × 810 footage with a light luma sharpen. A 1440p upload gets YouTube's VP9/AV1 stream, which stays sharp in fullscreen and theatre. Built by [submission/video/extend/make_upload_master.sh](submission/video/extend/make_upload_master.sh) from `visual_187.mp4` and `master_audio_187.wav`.

| Time | Scene |
| --- | --- |
| 0:00 | Cold open |
| 0:10 | Today and Storm |
| 0:35 | Prepare and kit |
| 1:02 | Cold clock |
| 1:20 | 2 A.M. mode |
| 2:01 | During, Street and brief |
| 2:28 | Guides, offline and close |

## Submission checklist

- [x] Push this workspace to the repository's `main` branch.
- [x] Public live app: https://frostline-1andn5-preview.freebuff.site/ (Freebuff Sites preview; the clean production URL is https://frostline-1andn5.freebuff.site after a production deploy).
- [ ] Upload [the demo](submission/video/frostline-demo.mp4) to YouTube (public) and paste the YouTube link into the Devpost video field.
- [ ] Paste the project page fields from [submission/project-page.md](submission/project-page.md).
- [ ] Upload the 12 gallery images in `submission/gallery/` in filename order (one zip with all 12: `submission/frostline-gallery.zip`).
- [ ] Claim the free `.xyz` domain after submission (a parent or guardian registers if you are under 18).

## Credits

Weather and geocoding by [Open-Meteo](https://open-meteo.com/). Reverse geocoding by [BigDataCloud](https://www.bigdatacloud.com/). Icons by [Lucide](https://lucide.dev/). Fonts by [Fontsource](https://fontsource.org/). Wind chill formula by Environment Canada. Safety content cites the agencies named in each guide. The demo score was generated for this project. Built for [Hackstead: Winterfest](https://hackstead.devpost.com/).

**Frostline is a planning aid. It does not replace an official weather warning, a utility notice, or a call to 911.**
