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

## Homepage timeline animation (built 12-22)

Alex's brief: at a glance, make it easy to understand what Clockchain does. Concept agreed with Alex: the problem, then the fix.

What it shows, 38 seconds, looping:

1. Four systems (bank, law firm, AI agent, drone), each on its own timeline with its own clock and events. All timelines head the same way, left to right, but they are skewed, some cross, and they do not agree on the present. Each marker beats when its own clock turns over a second, so they beat out of step. The law firm's clock is badly out, and turns red. No green yet.
2. The camera moves in on two of them. A payment and an agreement slide past each other. "Which came first?" Then they settle the way their own clocks have it, the agreement first: "Their clocks say: the agreement". That is the wrong answer; the two clocks are 12 seconds apart.
3. The Clockchain line shoots in between those two with a bright tip, and everything holds for a breath. Then one round pulse goes out from it. The same two timelines straighten and draw in beside it, their clocks wind to the right time (the "12 s apart" counts down), and the red is wiped off along the law firm's line; its card flashes green once it is right. The same two events fall into their true order and cross onto the green line, each stamp winding to its time on the line: 1 Payment, 2 Agreement. The question turns into its answer on the line: "Payment came first". Nothing fades out here. The AI agent, the drone, the faint timelines in the background and the dust fall into line the same way. From here on every marker beats together, once a second. Only then the camera rises, and the cards shrink into name tags. A block closes on the line every second, with a quick flash round its edges.
4. Each system logs onto the line: green ring, timestamp, a check when the next block closes. 3 AI interaction and 4 Decision carry on the count, so 1 to 4 follow the first sentence in order; then a steady run of smaller ones.
5. The camera swings in low behind the line: a road through time. Six of the faint timelines light up as systems that join. The name tags glide across; they no longer fade out for the swing.
6. The whole record from above, still running, with the closing line. A pulse of light runs along the line and reaches the clock as "The verifiable time layer" appears.
7. The ending: nothing closes up and nothing fades away. The camera pushes on along the lines until the present, with its markers, name tags and clock, has left the picture ahead. What is left is the lines, all running the same way, the green one among them, still moving. The Clockchain logo fades in over them. Nothing behind it is dimmed or blurred: the logo has the same soft shadow as the system cards, and the camera is set so the green line passes beside the name, not through it. No tagline: the closing sentence under the picture is the message. In dark mode the shadow hardly shows, as with the cards.
8. The loop: while the logo is still up, the lines leave one at a time. Each runs off after the present, the way time runs, and takes its rings and arcs with it: the faint outer ones first, then the drone, the AI agent, the bank and the law firm, the green line last. The logo fades with the green line, and the first timeline of the opening draws in straight after. There is no fade to nothing at the end.

Endings tried and dropped on 12-22: the dot sweeping round the ring like a second hand with "Time, verified." under the name (Alex: tried too hard); the timelines closing onto the green line, which turned faint and ran into the logo (Alex: looked like an error); a soft clear patch and a dimmed picture behind the logo (Alex: the blur looked bad); all the lines wiped off at once after the logo had gone (Alex: clanky). "Time, verified." is easy to bring back.

- It is one unbroken camera move, in depth from the first second to the last. When Clockchain arrives, no system fades out and comes back as something else: each keeps its card, its line and its place in the order (drone, bank, Clockchain, law firm, AI agent) all the way through. Two earlier versions were dropped on 12-22: flat lines (plain), and timelines scattered in every direction that then went flat (time only runs one way, and going from depth to flat broke the shot).
- Red marks the one clock that is badly out. It is the only place the animation uses red.
- Captions are the two lines from the 12-15 feedback, word for word. Each part lights up as the picture reaches it.
- Words added on screen: the four system names, Payment, Agreement, AI interaction, Decision, "Which came first?", "Their clocks say: the agreement" (new 12-22, for the team to see), "12 s apart" (the gap between the two clocks, counting down as they come right) and "Payment came first".
- To check with Jeff: the payment and the agreement happen a few seconds before the Clockchain line arrives, and are then shown on the line with Clockchain times. It is meant as a picture of the true order, not a claim that Clockchain can stamp records after the fact.
- No company names (see Animation spaces above: unrelated brands would read as customers).
- It runs on the time of the live clock above it. The events are examples.
- Captions only, no sound.
- Phone: same shot. From the logging on, time runs up the screen and the four systems are columns. For the logo the camera turns so the lines run across under it.
- Motion off: one still picture (the two events in order on the line, with "Payment came first") and the three sentences. If the picture cannot load: the sentences alone.

Files: `agents/story-home.js` (words and timing), `agents/scene-home.js` (picture), `agents/home.css`, and a plain mode in `agents/player.js` (no chapter buttons, ruler or step titles). The Clockchain for AI page does not use plain mode. Also fixed in the player, for both pages: the animation now carries on after a visitor switches tabs and comes back.

## Open

- Agent Contract is listed under the suite in the outline and is not in the release. Kept on the Clockchain for AI page as "In development".
- "Flight recorder" describes the whole suite in the release and Shadow alone on the Shadow page.
- The release lists four testnet services; the MCP docs and the Clockchain for AI closing card say five.
- Press images for the release, one to three.
- Animations still to make: one per service, and the Blackbox news feature.
