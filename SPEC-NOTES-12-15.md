# SPEC: Homepage v2 (website maintenance meeting, notes written 2026-12-15)

**Status: APPROVED by Alex 2026-12-15. Structure only this round; animations follow after the team approves the structure.**
Source: meeting transcript and recording (Jeff, Jon, Ken, Tetsuji, Alex) and Jeff's outline `homepage_mockup_3.odg`, read from the recording. Stills of the outline: `mockups/homepage-v2/`.
Repo: clockchain-design, branch `v2`. `main` and its preview stay as they are.

## Decisions (Alex, 2026-12-15)

- **D1** The third service is called **Time Services**. Done on the homepage and the Clockchain for AI page only. Not unified elsewhere: the FAQ says "Time API", the Docs page says "Verifiable Time", "Event Logging", "Smart Contract Scheduling" and "Time API", and the app (`app/`) says "Time API" and "Timestamp API". Those stay until the team picks one name.
- **D2** **Learn more** opens the service box in place. Closed: description and three bullets. Open: applications, AI agent applications, industry links, animation space.
- **D3** The announcement is a **bar under the header**, in the orange the site already uses, linking to the news feature slot. It has an on/off switch (`NOTICE` in `components.js`) and is on in the review version.
- **D4** Header: About, Services, API, Clockchain for AI, News, Docs. Services jumps to the homepage section. API opens the developer docs.
- **D5** Round one is structure. Animation spaces are marked "Animation coming after approval". No new animation, film or press image in this round.

## Homepage order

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

- Advantages order: Public is third (outline: last), so the three short points share the top row.
- Application lines are set as a bold label and a sentence where the outline uses brackets. The words are the outline's.
- "Agent Blackbox" in the outline is "Clockchain Blackbox" on the site (press release).
- Headings the outline does not give: "Our partners.", and on the Clockchain for AI page the supporting line under the headline, "Agent tools", "Timer, Stopwatch and Alarm.", "See it work", "Open Shadow", "Built on Logging", "Built on Time Services".
- Closing card: "Use Time Services" replaces "Integrate the Timestamp API".
- The outline's "a version of document" reads "a version of a document" on the site (Alex, 2026-12-15).

## Cleanup (2026-12-15)

- Removed from `site.css`: the Use Cases styles, the styles of the removed Services page and of the old always-open service boxes, and an unused colour setting. Screenshots before and after match.

## Open

- Blockchain hover note text.
- Agent Contract is listed under the suite in the outline and is not in the release. Kept on the Clockchain for AI page as "In development".
- "Flight recorder" describes the whole suite in the release and Shadow alone on the Shadow page.
- The release lists four testnet services; the MCP docs and the Clockchain for AI closing card say five.
- Press images for the release, one to three.
- Animations wait for a discussion of how each will work and approval of the final site.
