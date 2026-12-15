# Clockchain: UX and Information Hierarchy

Approved final version (Alex, 2026-06-29). Until 2026-12-15 it existed only inside the session handoff note; saved here unchanged.

Part 1: Current state

Structure:
- Home: the homepage, diagnosed below
- Newsroom: news, press, and media
- Playground: a standalone "Clockchain MCP" microsite.
- Services: services.clockchain.network.

Home:
Navbar: (Logo, About, Services, Media, Testnet, Connect dropdown, Try it Live button)

Sections:
- Hero (rotating headline, flavour graphic, problem intro)
- Metrics bar (block height, UTC, block rate, daily blocks, log capacity, accuracy)
- Value prop ("Time you can prove") with world-clock globe and live block preview card
- Sectors row ("Built for sectors where the moment matters")
- Problem and Solution ("Existing protocols weren't built for trust": problem card, solution card)
- How it works ("Three primitives. One clock.": DePIN, AI reconciliation, Proof-of-Time)
- Services ("Three services. One clock.": logging/auth, smart contract scheduling, Timestamp API)
- Interactive demo CTA ("Try time stamping for yourself")
- Newsroom ("News, press & media": 3 cards)
- Final CTA ("Build with time you can prove": Try it Live, Talk to the team)

Footer: (D4D address, Protocol / Resources / Network columns, socials, patent)

Issues:
- Two external links, to testnet (services.clockchain.network) and to Try It Live (playground.html), which is confusing
- MCP and dev docs buried in the "Try It Live" button
- Two round green graphics doing the same job (hero graphic, globe)
- Proof that Clockchain is live is scattered across multiple elements in different sections (metrics bar, globe, live block preview, interactive demo output)
- Problem stated twice (hero "Until now", and "Existing protocols weren't built for trust")
- About links to the Problem section; no About content exists
- Connect is a social menu, but in a web3 product "Connect" reads as Connect Wallet and sits where a wallet button would

Part 2: Future State

Solution:
- Streamline the page info (see info weighting)
- Present the proof of Clockchain live in a single dedicated clock widget
- Roll App and Testnet into one site, APP SITE, which also includes dev docs
- Add an About page for the company

Home:
Navbar: (Logo, About, Services, News, CTA to APP, socials)

Sections:
- Hero / Problem: one problem statement incorporated into a hero graphic anchors it
- What is Clockchain: one-line definition, verifiable global time, anchored on-chain every second
- Proof it is live: one consolidated widget to prove the blockchain is live (ticker, Clockchain time, etc)
- Services: the 3 services, with expandable sections for more info
- How it works: the 3 primitives, one line each; evidence after the sell, with a link out for depth
- Newsroom: links to the media page
- CTA to APP SITE: open the live app

Footer: (D4D address, About (company profile), Protocol / Resources / Network columns, socials, patent)

About: its own page
- about.html, linked from the nav, not a section in the main scroll
- Holds company D4D, patent US 12,022,015, team, location
- Secondary to the page's argument, so kept off main sections

Info Weighting:
1. Services
2. Proof it is live
3. How it works

Part 2a: Solution (app site)

For reference: "services" (services.clockchain.network) and "playground" (playground.html).
A single app using "services" as the template and "playground" as the template for dev docs.

Minor design changes:
- Minor updates to the graphics and layout of services, as a fix and to allow for doc integration
- Remove the service selector at landing, it's friction
- Login lands straight in the dashboard
- A Docs section is added which follows the current playground layout but within the design parameters of the current left-nav dashboard design
- The Docs section is designed so it can be used as a template for further dev documentation

Login: public docs, private dashboard:
- Public: docs, concepts, status, at docs.clockchain.network, same design as the app
- Private: keys, billing, usage, the live tester
- Try before signup: a "try it" in the docs on a demo key. Cleaner than a stripped dashboard.

Solution Summary:
1. Streamline the main site sections to focus on info hierarchy and introduce a dedicated "Clockchain is live" widget to demonstrate activity.
2. Update the services page to become "Clockchain App" and add a public documentation section, which lets us roll in the current MCP docs and introduce a template for future docs.
