# Clockchain Shadow page: handoff

The page is `shadow.html`, in the repo root. Everything that belongs only to this page is in this folder. The animation player and drawing kit are shared with the other animations of the site and live in `anim/`.

## Files to upload

| File | What it is |
|---|---|
| `shadow.html` (repo root) | The page |
| `shadow-page/shadow.css` | Page styles. Uses the site tokens only. |
| `shadow-page/story.js` | Animation storyboard: steps, timings, captions |
| `shadow-page/scene.js` | Animation scene: "the record and its shadow" (Three.js). Its action icons come from the icon sprite at the top of `shadow.html`, the same ones the hero card uses. |
| `anim/player.js` | Shared animation player: chapters, captions, pause, start again, the progress ruler, reduced-motion still list |
| `anim/player.css` | Player styles |
| `anim/kit.js` | Shared drawing kit and look (lines, marks, labels), from the Agent Handshake animation |

The page also uses these site files, which the live site already has at the root:
- `styles.css`, `site.css`, `app.js`, `components.js`, `contact.js`, `consent.js`
- `assets/favicon-32.png`, `assets/clockchain-logo-full.png`

Compared against koan-shdw/clockchain-preview-r2 `main` (the live site) on 2026-11-24:
- `styles.css`, `app.js`, `contact.js` and `consent.js` are identical.
- `site.css` and `components.js` differ only in parts this page doesn't use: the `.cmp-card` padding and the nav/footer link targets.

External resources the page loads:
- Three.js 0.160.0 from cdn.jsdelivr.net, via the import map in `shadow.html`
- Google Fonts


## Before it goes live

1. **Booking link.** Set (2026-12-03): `window.SHADOW_BOOKING_URL` near the top of `shadow.html` is `https://calendly.com/clockchain`.
   - Set (today): the buttons read "Book a demo" (opens the link in a new tab) and "Start free on testnet" (Quickstart).
   - Empty: the buttons read "Start free on testnet" (Quickstart) and "Talk to the team" (the site's contact form).
2. **Review-only piece.** Remove `<meta name="robots" content="noindex">`.
3. **Cache tags.** Bump the `?v=` numbers if the files change after upload.

## Changed 2026-12-23 (one design for every animation)

- The player and its styles moved from this folder to `anim/` (`anim/player.js`, `anim/player.css`), and the scene now draws with the shared kit, `anim/kit.js`. Upload the `anim/` folder with the page.
- The look is unchanged; a few sizes and gaps now match the agent animations to the pixel. The top-right screen cards moved left so they no longer cover the start-again button.
- `scene.js` is now `?v=5`.

## Changed 2026-12-03 (team notes)

- The "Something to check, instead of a screenshot." section (six cards) is removed.
- The "What a pass does and doesn't tell you." section is removed, with its "What a pass means" link in the product bar.
- "How it works" now runs straight into "Shape Shadow with us".
- The booking link is set, so "Book a demo" is the first button in the product bar, the hero, under the animation and in the closing card.
- `shadow.css` is now `?v=5`. Its rules for the two removed sections are gone.

## Changed 2026-12-02 (team notes)

- Hero card: the mandate on top (You → Codex, the task), then what Codex did, each action with its icon, with the Shadow record beside each step.
- The "Built on Clockchain" section is removed. The hero runs straight into "How it works".
- Animation: Clockchain is no longer a light above the record. It is the dial around the ledger, named at its rim, and brightens only at a checkpoint or a check. Codex walks its own path past the record without stopping; each step leaves the path on a thin line and lands in the ring. The step labels carry the action icons.
- `shadow.css` is now `?v=4` and `scene.js` is `?v=4`.

## Review material (not uploaded)

Kept in `mockups/shadow/`:
- `BRIEF.md`: the audit of the old kit page, storyboard, fixed facts and banned words
- `concept/`: concept key frames
