# SPEC: Homepage v2 (website maintenance meeting, notes written 2026-12-15)

**Status: APPROVED by Alex 2026-12-15. Structure only this round; animations follow after the team approves the structure.**
Source: meeting transcript and recording (Jeff, Jon, Ken, Tetsuji, Alex) and Jeff's outline `homepage_mockup_3.odg`, read from the recording. Stills of the outline: `mockups/homepage-v2/`.
Repo: clockchain-design, branch `v2`. `main` and its preview stay as they are.

## Decisions (Alex, 2026-12-15)

- **D1** The third service is called **Time Services** (confirmed by Jeff and Ken, 12-15 feedback). Done on the homepage, the Clockchain for AI page, the FAQ and the Docs overview. Still "Time API": the app (`app/`, to be renamed in the dashboard repo, its home) and the product brief PDF linked from Docs (their file). API names such as "Timestamp API reference" stay; they name the API.
- **D2** **Learn more** opens the service box in place. Closed: description and three bullets. Open: applications, AI agent applications, industry links, animation space.
- **D3** The announcement is a **bar under the header**, in the orange the site already uses, linking to the news feature slot. It has an on/off switch (`NOTICE` in `components.js`) and is on in the review version.
- **D4** Header: About, Services, API, Clockchain for AI, News, Docs. Services jumps to the homepage section. API opens the developer docs.
- **D5** Round one is structure. Animation spaces are marked "Animation coming after approval". No new animation, film or press image in this round.

## Homepage order (first build; superseded by the 12-15 feedback section below)

1. Announcement bar (when on)
2. Top: problem statement, live time widget, timeline animation space
3. What Clockchain is: the current headline and text, "blockchain" added with a hover note (note text to come from Jeff and Ken)
4. Advantages: five points
5. Services: Logging, Smart Contract Scheduling & Execution, Time Services
6. What time is it? Prove it. (unchanged, moved after Services per Jeff's outline)
7. Partners: eight linked logos
8. Newsroom: one feature slot, four cards
9. Build with time you can prove (unchanged)

Removed from the homepage: Use Cases (folded into Services), AI & Agents (moved to `clockchain-for-ai.html`).

## Other pages

- `clockchain-for-ai.html` (new): the Agent Handshake and Agent Contract animation, the Agent Blackbox suite, the three clock tools.
- `services.html`: now redirects to `index.html#services`. The page repeated the homepage (Jon, agreed by all).
- `app/app.js`: the app top bar uses the same site links as the header.

## Animation spaces (round two)

- Homepage top: systems logging onto one Clockchain timeline. Ken asked for company names; use system types or partners, not unrelated famous brands, which would read as customers.
- One per service box: Logging, Smart Contracts, Time Services.
- News feature slot: one per announcement. First: Agent Blackbox.

## Jeff's outline, as shown in the meeting

Problem statement: "Clockchain was created to solve a fundamental problem: the lack of a universal, independently-verifiable way to establish the chronological order of events across disparate systems"

Statement of what Clockchain is, with a hover note on "blockchain": "The verifiable time layer for the digital world. The world's first verifiable global time network. Every financial transaction, legal agreement, AI interaction, and autonomous decision depends on time, yet the internet runs on clocks nobody can verify. Clockchain is a decentralized, cryptographically verifiable time standard, anchored to an immutable blockchain ledger every second."

Advantages: "Clockchain has multiple advantages over traditional (timestamping systems, per Jon) including:"

- Accurate and Precise: multiple time sources (e.g. UTC atomic clocks, GPS, NTP) are polled to determine the precise time
- Verifiable: Clockchain's entire history is visible to anyone, anywhere
- Cryptographically secure: while anyone can view the hash (cryptographic fingerprint) associated with the Clockchain, the original content remains cryptographically secure and is never stored in Clockchain systems. Clockchain encryption and digital signatures take advantage of the latest advances in quantum-resistant cryptography
- Decentralized and Immutable: when information is associated with Clockchain, it cannot be modified by anyone. There are copies stored across multiple servers (decentralized), and because of how blockchains are designed, it is not possible to change content in any previous block
- Public: visible by anyone, anytime

Services: "Clockchain Services. Three services. One Clock. Time you can independently verify"

**Logging** (learn more)

- Timestamp and log data every second onto Clockchain in a simple, decentralized and cost-effective way. Instantly verify logged information from any device, anywhere.
- Industry-standard hashing for any asset / Advanced timestamp verification / Search and audit your full log history
- Applications: Provenance (prove when something was documented); Audit & Compliance (establish an audit trail independent of your own internal systems); Document Authentication (cryptographically prove that a version of document matches a logged version, an edited or deepfake version won't match); Establish a common chronological timeline of events across disparate systems
- AI Agent applications: Agent Blackbox suite of tools (learn more). AI agents can identify and authenticate one another with Agent Handshake; Agent Shadow captures specific actions of an AI agent at the precise time they occur; Agent Contract enables two agents to execute a contract between them
- Industry Use Cases: AI Agents, Finance, Regulation, Healthcare, Cybersecurity, Transport, Media, Legal, Supply Chain, Pharma, Commerce

**Smart Contract Scheduling & Execution**, "so much more than a cron job" (learn more)

- Schedule and execute critical services with the first verifiable blockchain time, a scheduling and execution system you can trust. Never miss a deadline again
- Time triggers with cryptographic proof of execution / Webhook notifications / Full deployment monitoring
- Applications: Scheduling and coordination (Proof of contract execution at a precise time)
- Industry Use Cases: AI Agents, Robotics, Infrastructure, Manufacturing, Government

**Time Services** (learn more)

- Access accurate and verifiable time every second, on any device. An audit-ready, traceable, and highly-secure timing solution that easily integrates with existing systems, no new hardware required.
- Synchronize autonomous systems at scale across Traditional Finance, DeFi, AI and Robotics / Allows retroactive reconciliation and reporting, including end-to-end traceability for AI decision chains / Suitable for both enterprise and individual users.
- General applications: Timestamps; Time standardization
- AI Agent Applications: Stopwatch, Alarm and Timer: accurate and precise time services for AI agents
- Industry Use Cases: AI Agents, Finance, Regulation, Healthcare, Cybersecurity, Transport, Media, Robotics, Infrastructure, Manufacturing, Government

Rest of the page:

- What time is it? Prove it.: keep (currently exists)
- Use Cases: merged into services, remove
- AI/Agent section: content migrates to the AI/Agent page (some of it is merged into the services section)
- Partners: new section with hyperlinked logos. Anchorage (https://www.anchorage.com/), Porto (https://www.portoengine.com/), Hedgey (https://hedgey.finance/), Invest Neuchatel, written "Neco" (https://invest-neuchatel.ch/en/), Norbu (https://norbu.ai/), InfoObjects (https://www.infoobjects.com/), Ontario Tech University (https://ontariotechu.ca/), Platinn (https://platinn.ch/)
- Newsroom Section: keep (currently exists)
- "Build with time you can prove": keep (currently exists)

## From the meeting, not in the outline

- Jon: people will come for the testnet and the AI services once the Agent Blackbox press release is out; wants a visible, temporary note near the top. Jeff: a message bar under the header that goes away when not needed. Alex: the news section gets a feature slot that changes with the topic of the moment, so new topics stop adding sections.
- Ken: no extra AI section on the homepage; the AI lines inside the service boxes are enough.
- Jon: delete the Services page. Rename API/MCP: settled on Services and API as two separate items (Jeff: a CEO must not read "Services" as technical).
- Jon: "AI & Agents" becomes "Clockchain for AI" (Jeff's wording, agreed).
- Jeff: the merged service boxes are wordy; use graphics where they help.
- Rakesh and Satish are adding Shadow, Contract and Handshake to the AI menu on the dev build.

## Review round (Alex, 2026-12-15)

- **One page width.** Every homepage section, the Clockchain for AI page and the footer share the 1200 width of the top section (`--page-w` in `site.css`).
- **Clockchain for AI page.** Headline "Clockchain makes AI agents verifiable." Order: headline, the Handshake and Contract animation ("Trust the agent on the other side"), Clockchain Blackbox, clock tools, get started.
- **Announcement bar.** Equal space around the word in the "New" pill.

## Outline version 4 and the Blackbox press release (received 2026-12-15)

- Outline v4 adds a "Special Message Bar" under the header that disappears when not needed. Already built (D3).
- Outline v4: "advantages over traditional timestamping". Heading changed to match.
- The release names the suite **Clockchain Blackbox** ("Blackbox"), not Agent Blackbox. The site follows the release: bar, Logging box, news feature, Clockchain for AI page.
- The release presents Agent Handshake and Agent Shadow as the new products and does not mention Agent Contract. The news feature uses the release headline and opening line. The Clockchain for AI page keeps the Agent Contract card, marked "In development", because outline v4 still lists it under the suite.
- Handshake and Shadow card text on the Clockchain for AI page is the release wording.
- No date on the news feature until Jon confirms the release date.

## Where the homepage differs from the outline

- Advantages: text and order now follow the 12-15 feedback (Public, Cryptographically Secure, Decentralized and Immutable, Verifiable, Accurate and Precise).
- Application lines are set as a bold label and a sentence where the outline uses brackets. The words are the outline's.
- "Agent Blackbox" in the outline is "Clockchain Blackbox" on the site (press release).
- Headings the outline does not give: "Our partners.", and on the Clockchain for AI page the supporting line under the headline, "Agent tools", "Timer, Stopwatch and Alarm.", "See it work", "Open Shadow", "Built on Logging", "Built on Time Services".
- Closing card: "Use Time Services" replaces "Integrate the Timestamp API".
- The outline's "a version of document" reads "a version of a document" on the site (Alex, 2026-12-15).

## Cleanup (2026-12-15)

- Removed from `site.css`: the Use Cases styles, the styles of the removed Services page and of the old always-open service boxes, and an unused colour setting. Screenshots before and after match.

## Feedback from Jeff and Ken (12-15, built 12-16)

Liked: the message bar, the globe as a persistent background, "Learn more" on each service.

Built:

- Problem statement: "Clockchain solves a fundamental problem: the lack of a universal, independently-verifiable way to establish the chronological order of events across disparate systems." It is now the page heading (h1), with Log Now under it.
- The "verifiable time layer" section is removed. The top animation will open with "Every financial transaction ... anchored to an immutable ledger every second." and end with "Clockchain: The verifiable time layer for the digital world." Until the animation is built, both lines show in its space.
- Advantages: the five new texts, in the order of the feedback.
- The blockchain hover note moved to "blockchain" in the Public advantage, the first place the word now appears. Text still to come.
- Services heading: "Three services. One blockchain."
- Logging: a fourth bullet before Learn more, "A suite of applications to support AI agents".
- "What time is it? Prove it." is now "Finally, a trustless, verifiable time source", with "Every second is cryptographically signed, permanent and independently-verifiable by anyone." The comparison tables under it stay.
- Time Services on the FAQ (three lines) and in the Docs overview ("Verifiable Time" under Three core services).

Homepage order now: message bar, top (problem statement, live clock, animation space), advantages, services, verifiable time source with the comparison tables, partners, newsroom, closing card.

For later:

- Message bar on a CMS: colour configurable (red for an emergency, palette colours for routine messages), text editable by a business user.
- Voiceover: browsers do not play sound until the visitor acts, so the two lines must work as on-screen text; the voice is an extra. For the animation discussion.
- More content may move in front of Learn more (Jeff: "shuffle some of the content").
- Docs still says "Event Logging" where the homepage says "Logging". Not covered by the feedback.

## Wording changes from Jeff and Ken (Slack, built 12-18)

Jeff: "It looks good and I agree with all your choices."

- Top green line: "Live: anchoring time on-chain every second" ("Network" removed).
- Advantages heading: "The accuracy of legacy time sources with the benefits of blockchain." The full stop is added to match the other headings; "the benefits of blockchain" is the green part.
- Blockchain hover note: their text, word for word.
- Label above "Finally, a trustless, verifiable time source": "What time is it really?"

Next: the animations, as a separate round.

## Homepage timeline animation (built 12-22, rebuilt 12-23)

Alex's brief: at a glance, make it easy to understand what Clockchain does. Concept agreed with Alex: the problem, then the fix.

Rebuilt from scratch on 12-23 after Alex's review. The first build had grown piece by piece: the question was put with only two of the four systems on screen, and when Clockchain arrived the eye was pulled away from it. The rebuild keeps the look and the ending, and starts again from what the picture has to say: things happen on many systems, each with its own clock, so nobody can prove which came first. Clockchain is one clock that everyone shares and anyone can check, so the order is proven. The first build is commit a65fd0f.

What it shows, 37.6 seconds, looping:

1. Four systems arrive, one on each of the four things Jeff's first sentence names: bank, law firm, AI agent, drone. Each runs its own way (the four lines drift apart) by its own clock. Each does its one thing as its words light up: payment, agreement, AI interaction, decision. You watch them happen, in that order. The law firm's clock is badly out and turns red on "clocks nobody can verify". The camera stands still for this whole part, so every event stays where it happened.
2. "Which came first?" Then "Their clocks say: the contract", and a number appears on each event: the order by their own clocks. 1 Contract, 2 Decision, 3 Payment, 4 AI interaction. Scrambled.
3. The Clockchain line comes through the middle of the four, from the left edge to the present, and says what it is right where it lands: "Clockchain: one clock everyone can verify". One pulse goes out from it. Every line straightens up and runs parallel to it, every clock winds to the right time, and the red is wiped off the law firm's line.
4. The same four events cross onto the green line one after another, in the order they happened. Each number turns green and becomes the true one, in a row on the line: 1 Payment, 2 Contract, 3 AI interaction, 4 Decision. Each takes its time from the line. When the next block closes they are sealed: the ring fills in and a check appears. Then the answer, on the line beside them: "Payment came first".
5. Only now the camera lets go. It follows the green line forward to the present and rises; the cards shrink to name tags. The four systems log onto the line, a steady run.
6. The camera swings in low behind the line: a road through time. Eight more systems join, each with a name tag: Healthcare, Energy, Supply chain, Telecom, Government, Media, Aerospace, Identity (the Industry Solutions list on the site). All twelve log, about twice as often as in the first build: green arcs hopping onto the line from both sides.
7. The whole record from above, still running, with the closing line. A pulse of light runs along the line and reaches the clock as "The verifiable time layer" appears.
8. The ending: the camera pushes on along the lines until the present has left the picture ahead. What is left is the lines, all running the same way, with the arcs over them. The Clockchain logo fades in over them, on the same soft shadow as the system cards. The green line runs through the middle of the picture, behind the logo (Alex, 12-23: keep it in the middle; the shadow keeps the two apart). No tagline: the closing sentence under the picture is the message.
9. The loop: while the logo is still up, the lines leave one at a time. Each runs off after the present, the way time runs, and takes its rings and arcs with it: the faint outer ones first, then the four systems, the green line last. The logo fades with the green line, and the opening begins straight after. There is no fade to nothing at the end.

What the rebuild holds to:

- One thing at a time: the line arrives, it says what it is, the pulse, everything straightens, the four land, they are sealed, the answer. Nothing else moves while the eye has something to read.
- Words appear where the eye already is: the question in the middle of the four events, Clockchain's line of words on its own line where it lands, the answer beside the four on the line.
- The question that is asked is answered, by the same four events.
- The four events never drift. The camera holds on them until they have their answer, and only then takes off along the green line.
- The order is read from large numbers, not from small timestamps. Dark numbers: by their own clocks. Green numbers: on the line.

Notes:

- Red marks the one clock that is badly out. It is the only place the animation uses red.
- Captions are Jeff's lines from the 12-15 feedback, word for word. Each part lights up as the picture reaches it.
- Words on screen: the four system names; Payment, Contract, AI interaction, Decision; "Which came first?"; "Their clocks say: the contract"; "Clockchain: one clock everyone can verify" (new 12-23, Alex agreed the wording; for the team to see); "Payment came first"; and the eight industry names on the systems that join (new 12-23). Gone: "12 s apart".
- To check with Jeff: the four events happen a few seconds before the Clockchain line arrives, and are then shown on the line with Clockchain times. It is meant as a picture of the true order, not a claim that Clockchain can stamp records after the fact.
- No company names (see Animation spaces above: unrelated brands would read as customers). The eight added names are industries, not customers.
- It runs on the time of the live clock above it. The events are examples.
- Captions only, no sound.
- Phone: same story. The cards sit over and under each system instead of beside it, the event names carry no time until they are on the line, the answer sits under the four instead of beside them, and only the two nearest of the added systems (Healthcare, Energy) have room for a name. From the logging on, time runs up the screen and the four systems are columns.
- Narrow tablets: the answer sits under the four, as on a phone.
- Near the right edge the four name tags get a little smaller, all four alike, rather than sliding over their own markers. On a phone the Clockchain name and time step aside while the four events are given their times, and come back above the name tags.
- Motion off: one still picture (the four events in order on the line, sealed, with "Payment came first") and the three sentences. If the picture cannot load: the sentences alone.

Tried and dropped:

- 12-23, from the first build: the close-up on two of the four for the question (the other two were off screen, and the answer was drawn while the camera was moving); the events sliding along their lines; "12 s apart"; the bigger labelled logs 3 and 4 after the answer (the four are now all part of the question).
- 12-22, endings: the dot sweeping round the ring like a second hand with "Time, verified." under the name (Alex: tried too hard); the timelines closing onto the green line, which turned faint and ran into the logo (Alex: looked like an error); a soft clear patch and a dimmed picture behind the logo (Alex: the blur looked bad); all the lines wiped off at once after the logo had gone (Alex: clanky); the green line passing beside the name instead of through the middle (Alex, 12-23: it looks good in the middle). "Time, verified." is easy to bring back.
- 12-22, earlier versions: flat lines (plain), and timelines scattered in every direction that then went flat (time only runs one way, and going from depth to flat broke the shot).

Files: `agents/story-home.js` (words and timing), `agents/scene-home.js` (picture), `agents/home.css`, on the shared player and kit in `anim/` (see "One design for every animation" below; the plain mode this first used is gone). Checked on 12-23 on desktop, tablet and phone widths, light and dark, with motion off, across the loop, and after a pause and a tab switch.

## Feedback from Jeff and Ken on the rebuilt hero (dated 12-22, built 12-23)

Six notes. They like the hero animation.

1. **"Be remembered" beside the problem statement, with equal weight.** Ken's text: "Be remembered / Your ideas. Your creations. Your data… / Log a timestamped digital fingerprint of whatever you create on Clockchain's public blockchain. Give others and yourself an anonymous record that anyone can independently verify. / [here →] / Leave your mark". Their idea: a slide show in that space, 10 to 15 seconds each, that can be paused and switched. Built that way (`hero-slides.js`, styles at the end of `site.css`): the two messages share the space left of the clock and take turns, 12 seconds each. Under them one short line per message (it fills as its time runs; a press shows that message) and a round button that holds it. It also holds while the pointer is on it. A sideways swipe switches on a phone. Both sit in the same cell, so nothing below moves and the two buttons are at the same height. Motion off: no turn-taking. No script: both show, one after the other.
   - Chosen: "Leave your mark" is the label of the button (the text had "here" on the button and "Leave your mark" as a line of its own). It goes where Log Now goes.
   - Chosen: no arrows. With two messages the two lines do the switching.
   - To watch: while "Be remembered" is up, the animation under it is still explaining the other message. If that reads wrong, the other way is a band of its own for "Be remembered" directly under the top.
2. **A progress bar on the hero animation**, to slide forward and back, start again, or pause. First built as a bar that showed on hover. Alex rejected that the same day: the agent animations already have a progress ruler, and the hero is to use it. Now (see the next section): the agent ruler under the card, always there, with a handle to drag, step marks to jump to, arrow keys, and a start-again button beside pause. The Clockchain for AI and Shadow rulers have the same handle and start-again button (start again restarts the animation that is playing, of the two).
3. **Hyphen:** "cryptographically-verifiable" in the animation's sentence (and its no-script copy).
4. **Press release date:** the Blackbox feature in the newsroom block showed no date. Done 12-23: it shows the date of the press release's entry in the CMS, Dec 17, 2026 (see "News feature" below).
5. **Date format in the live clock:** no change. 2026-12-22 is year-month-day, the international standard (ISO 8601); it is the same for every visitor and does not follow the locale, and no country writes year-day-month. If they still want it spelled out: "22 Dec 2026".
6. **"Agreement" read as clocks agreeing.** The law firm's event is now "Contract": "Their clocks say: the contract". Jeff's sentence under the picture still says "legal agreement", as written.

## One design for every animation (Alex, 12-23)

Alex, on seeing the rebuilt hero beside the Clockchain for AI page: the Agent Handshake and Agent Contract animations are the established design. Everything is to be based on them, the same across the whole site. The hero animation had drifted: its own labels, type and controls, and a hover bar where the agent animations already had a progress ruler. There was no shared file to draw from, which is how it drifted. His order: first a shared resource for all the animations, then the hero remade on it.

Built:

- **The shared resource, `anim/`.** `anim/kit.js` is the drawing kit and the look, taken from the agent animation: the colours, the lines and marks, the fade into the distance, and the labels (name tags, chips, cards, number circles, a name over a time, the marker for the present). `anim/player.js` and `anim/player.css` are the one player: the card the picture sits in, pause and start again, and under the card, on the page, the time scale, the ruler with its step marks and handle, the step label and the line of words. All three animations (Clockchain for AI, Shadow, homepage) are built from these. A scene file keeps its own story and the few styles nothing else uses.
- **The agent animation moved onto the kit unchanged.** 39 pictures before and after (desktop light, desktop dark and phone, twelve moments each and one of the whole page): no pixel differs.
- **The Shadow animation moved onto the kit.** The same look. Sizes and gaps that were a pixel or so off the agent ones now match them. Its top-right screen cards moved left: one was covering the start-again button.
- **The homepage animation remade on it.** The story, the timing and the ending are as described above. What changed:
  1. The fade into the distance, as in the agent animations: lines that run off into the distance go into the background before the edge of the card cuts them.
  2. The hover bar is gone. Under the card: the agent time scale, ruler, step marks and handle.
  3. Under the ruler: the step label on the left ("01 / Their own clocks") and Jeff's sentence beside it. Five steps: Their own clocks, Which came first?, One clock, Every second, Every system. The closing part is labelled Clockchain. Jeff's three sentences are word for word as before; each stays up across the steps it covers.
  4. Ruler and words sit outside the card, on the page. The earth drawing of the hero is dimmed softly behind them so they stay easy to read.
  5. Start again sits beside pause.
  6. Every name, number and time is in the agent type: mono capitals for names, mono figures for times, milliseconds in green.
  7. A system is an agent name tag, with its own clock in the tag while clocks are the subject. An event is the agent name over its time, with the agent number circle (dark: the order by their own clocks; green: the order on the line). The words on screen are agent chips. The present on the Clockchain line is the agent marker: "Clockchain" over the running time.
  8. The card is the agent card: border, corners, surface.
  9. One red everywhere: the Shadow page's.

Small things settled while fitting it:

- A quiet name tag (the eight that join later) gives way where one of the four main tags stands over it, and any label goes before the edge of the card cuts it.
- Phone: once the camera is behind the line, the Clockchain name and time stand above the name tags, and the two outer tags stand higher than the inner two.
- Motion off: one still picture and the three sentences, with the space held from the start. If the picture cannot load: the sentences alone.

Checked 12-23: from 1920 wide down to a phone, light and dark; a full run at 60 pictures a second, and the loop; pause, start again, a press on the ruler, a drag, the step marks and the arrow keys on all three pages; motion off; a failed load; a hidden tab; the graphics lost and back; the page does not move as the words change.

Files: `anim/kit.js`, `anim/player.js`, `anim/player.css` (shared); `agents/scene-a.js` (Clockchain for AI); `shadow-page/scene.js` and `shadow-page/story.js` (Shadow); `agents/scene-home.js`, `agents/story-home.js`, `agents/home.css` (homepage). Gone: `agents/section.css`, `agents/r2.css`, `agents/player.js`, `shadow-page/player.js`, `shadow-page/player.css` (their content is in `anim/`).

## News feature: the press image from the CMS (Alex, 12-23)

The feature slot of the newsroom block on the homepage still said "Animation: Clockchain Blackbox, animation coming after approval". Alex: it should just show the image of that news item from the CMS.

- The slot now shows the cover image of the press release, with the words the CMS gives for it ("The flight recorder for autonomous AI."), and the date beside "Press Release": Dec 17, 2026.
- All three are read from the release's entry in the CMS when the page loads (`.../api/admin/cms/pages/f963c605-e269-4ac6-8af6-f0b8cbb6de63`, the `publication` fields: `coverImage`, `coverAlt`, `publishedOn`). A new image or date in the CMS shows on the site with no change to the page.
- The CMS refuses requests from the preview address (as the time API does), so the page also carries a copy: `assets/press/blackbox-cover.jpg` and the date written in the page. The preview shows the copy; so does any visitor the CMS cannot answer.
- The image in the CMS is small, 180 by 101 pixels, so it is soft at this size. Alex: fine for now.
- The headline and the opening line are as before (they match the CMS entry). "Read more" still goes to the Clockchain for AI page.

Files: `index.html` (the slot, and a short script at the foot of the page), `site.css` (`.nt-feature-img`), `assets/press/blackbox-cover.jpg`.

## Open

- Agent Contract is listed under the suite in the outline and is not in the release. Kept on the Clockchain for AI page as "In development".
- "Flight recorder" describes the whole suite in the release and Shadow alone on the Shadow page.
- The release lists four testnet services; the MCP docs and the Clockchain for AI closing card say five.
- Press images for the release, one to three. The cover image in the CMS is 180 pixels wide; a larger one would be sharper in the news feature (Alex, 12-23: low resolution is fine for now).
- Animations still to make: one per service.
