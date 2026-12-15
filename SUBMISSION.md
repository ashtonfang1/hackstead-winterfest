# Frostline — Hackstead: Winterfest submission

**Project name:** Frostline
**Elevator pitch:** Most winter apps stop at the forecast. Frostline turns it into a household plan that works when the power goes out.

## Where each Devpost field comes from

The paste-ready text for every Devpost field is in [submission/project-page.md](project-page.md). That file is the single copy: edit the story or the tags there, not here.

| Devpost field | Source |
| --- | --- |
| Project name, Elevator pitch | [submission/project-page.md](project-page.md) |
| About the project (Project Story) | [submission/project-page.md](project-page.md) — Inspiration, What it does, How I built it, Challenges, What I learned, What's next, Tools and what I wrote |
| Built with (20 tags) | [submission/project-page.md](project-page.md) |
| "Try it out" links | [submission/project-page.md](project-page.md) — live app and GitHub |
| Project Media (12 images) | `submission/gallery/01-today.png` to `12-two-am-step.png`; all 12 are in `submission/frostline-gallery.zip` for one download |
| Video demo link | YouTube, Vimeo or Youku link for the demo (see below) |

## Key facts

- **Live app:** https://frostline-1andn5-preview.freebuff.site/ — public preview build on Freebuff Sites, published. The app, deep links (`/night`, `/guides/frozen-pipes`, `/prepare/kit`), the service worker, the manifest and the icons return 200, and the Welcome screen renders in a browser. The clean production URL, `https://frostline-1andn5.freebuff.site`, is not live yet.
- **Code:** https://github.com/ashtonfang1/hackstead-winterfest — public repository, `main` branch.
- **Demo video file (YouTube upload master):** `submission/video/frostline-demo.mp4` — 3:06, 2560 × 1440 (1440p), 25 fps, H.264 High (about 3.4 Mbps), AAC stereo 48 kHz, 84.7 MB, loudness −14.4 LUFS, true peak −1.5 dBFS. It is the 1440 × 810 footage upscaled with Lanczos and light sharpening, so YouTube gives it the VP9/AV1 1440p stream and small text stays sharp in fullscreen and theatre. The Hackstead rule asks for 3–5 minutes; the master was 2:59 and the end card now holds 8 s longer. The build scripts are in `submission/video/extend/`.
- **Gallery:** 12 PNG files, 1536 × 1024 (3:2), each under 1 MB. Upload in filename order; `01-today.png` is the cover. All 12 are bundled in `submission/frostline-gallery.zip` (5.8 MB, rebuilt by `scripts/make-gallery-zip.py`): https://raw.githubusercontent.com/ashtonfang1/hackstead-winterfest/main/submission/frostline-gallery.zip
- **Demo data:** the household, its address, its 555 phone numbers and all neighbour names are fictional.

## Video demo link (the one field that needs you)

Devpost embeds a video from YouTube, Vimeo or Youku only. A GitHub link or a raw MP4 link is rejected.

1. Upload `submission/video/frostline-demo.mp4` to YouTube and set it to **Public**.
2. Wait until YouTube finishes the HD version, then pick **1440p** in the player's quality menu to check it.
3. Paste the YouTube URL into the **Video demo link** field.

The suggested YouTube title and description are in [submission/project-page.md](project-page.md), under "Video demo link".

## Before you submit

- [x] Put the current app on the repository's `main` branch.
- [x] Publish a public live link: https://frostline-1andn5-preview.freebuff.site/
- [x] Build a demo that meets the 3–5 minute rule: 3:06.
- [ ] Upload `submission/video/frostline-demo.mp4` to YouTube as Public and paste the link into the Video demo link field.
- [ ] Upload the 12 gallery images in filename order: download `submission/frostline-gallery.zip`, unzip, select all 12, upload.
- [ ] Paste the fields from `submission/project-page.md` (name, pitch, story, tags, links).
- [ ] Open the Devpost preview on a phone and a desktop. Check that the live link, the video and the first image work.
- [ ] Keep the live link up through judging.
