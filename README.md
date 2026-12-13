# Breach Runner: SOC Edition (v4.0)

An original side-scrolling platformer for Android about real cyber attacks, now built for security engineers.
You play Patch, a small security robot working the night shift at Blue Harbor SOC (a fictional security team).
Each level is one real, public incident, from easy to expert. The traps match the attack (fake floors for leaked
passwords, phishing hooks, worms that chase you, push-spam bubbles, sleeping backdoor bugs), and terminals along
the way ask questions about what really happened. Answer to open the firewall gate and keep running.

## What the SOC Edition adds
- **Threat intel before each run:** severity, the kill chain stages the attack went through, and MITRE ATT&CK techniques to study for this kind of attack.
- **Kill chain strip** in the HUD that lights up stage by stage as you run through the level.
- **Triage drill** after each case: pick the one real alert out of three, the way an analyst would.
- **Incident report** at the end: severity, your stats, a timeline, the ATT&CK techniques, how to detect it, how to respond and the lessons.
- **Detection and response playbook** for every case in the case files.
- **Adaptive help:** a tip after 3 deaths at the same trap, and an offer of slow motion after 6 deaths.
- **Look:** neon bloom glow and a retro scanline screen, both in Settings.
- Progress from v3 carries over.

## Cases
130 levels: a training level plus 129 real, public incidents in four tiers (33 Easy, 46 Medium, 37 Advanced, 13 Expert). Close 5 cases in a tier to open the next one.

| # | Case | Organisation | Year | Tier |
|---|------|------|------|------|
| 0 | Training Day | Breach Response Unit | Day 1 | Training |
| 1 | Cracked Hashes | LinkedIn | 2012 | Easy |
| 2 | The Phone Call | Twitter | 2020 | Easy |
| 3 | The HVAC Vendor | Target | 2013 | Easy |
| 4 | The First Worm | The early internet | 1988 | Easy |
| 5 | The Macro Party | Melissa virus | 1999 | Easy |
| 6 | The Love Letter | ILOVEYOU worm | 2000 | Easy |
| 7 | Mail Delivery Failed | Mydoom | 2004 | Easy |
| 8 | The Password List | RockYou | 2009 | Easy |
| 9 | Hints in the Open | Adobe | 2013 | Easy |
| 10 | Network Offline | Sony PlayStation Network | 2011 | Easy |
| 11 | Uninvited Guests | Zoom | 2020 | Easy |
| 12 | The CEO's Phone Number | Twitter (Jack Dorsey) | 2019 | Easy |
| 13 | Someone Has Your Password | Clinton campaign (John Podesta) | 2016 | Easy |
| 14 | Not Really Google Docs | Google Docs phishing | 2017 | Easy |
| 15 | The Fake Supplier | Google and Facebook | 2013–2015 | Easy |
| 16 | The Fake Intranet | Reddit | 2023 | Easy |
| 17 | The Same Text, Two Endings | Twilio and Cloudflare | 2022 | Easy |
| 18 | One Reused Password | Dropbox | 2012 | Easy |
| 19 | Three Billion Accounts | Yahoo | 2013 | Easy |
| 20 | Paid to Forget | Ashley Madison | 2015 | Easy |
| 21 | Open Databases | MongoDB ransom wave | 2017 | Easy |
| 22 | Change One Number | First American Financial | 2019 | Easy |
| 23 | View As | Facebook | 2018 | Easy |
| 24 | The Open Router | T-Mobile | 2021 | Easy |
| 25 | The Open API | Optus | 2022 | Easy |
| 26 | Pay to Heal | Hollywood Presbyterian Medical Center | 2016 | Easy |
| 27 | The Million-Dollar Offer | Tesla | 2020 | Easy |
| 28 | Relatives Revealed | 23andMe | 2023 | Easy |
| 29 | The Support Call | Robinhood | 2021 | Easy |
| 30 | The Big Leak | Twitch | 2021 | Easy |
| 31 | Watching the Watchers | Verkada | 2021 | Easy |
| 32 | The Supplier's Breach | Air India (SITA) | 2021 | Easy |
| 33 | The Server Without a Lock | State Bank of India | 2019 | Easy |
| 34 | The Worm | WannaCry (NHS and 150 countries) | 2017 | Medium |
| 35 | The Unpatched Portal | Equifax | 2017 | Medium |
| 36 | The Old VPN Account | Colonial Pipeline | 2021 | Medium |
| 37 | Push Fatigue | Uber | 2022 | Medium |
| 38 | Hacked By Chinese! | Code Red worm | 2001 | Medium |
| 39 | Ten Minutes | SQL Slammer | 2003 | Medium |
| 40 | Billy Gates | Blaster worm | 2003 | Medium |
| 41 | The Domain Race | Conficker | 2008 | Medium |
| 42 | The Music CD That Hid | Sony BMG | 2005 | Medium |
| 43 | Weak Wi-Fi | TJX | 2007 | Medium |
| 44 | Cards in Transit | Heartland Payment Systems | 2008 | Medium |
| 45 | Self-Checkout | Home Depot | 2014 | Medium |
| 46 | Change Your Password | eBay | 2014 | Medium |
| 47 | The Missing Upgrade | JPMorgan Chase | 2014 | Medium |
| 48 | One Phishing Email | Anthem | 2015 | Medium |
| 49 | Fingerprints Forever | US Office of Personnel Management | 2015 | Medium |
| 50 | 22 Lines of Code | British Airways | 2018 | Medium |
| 51 | Asking the Cloud | Capital One | 2019 | Medium |
| 52 | The Hotel We Bought | Marriott (Starwood) | 2018 | Medium |
| 53 | Guardians of Peace | Sony Pictures | 2014 | Medium |
| 54 | The Burning Flag | Saudi Aramco | 2012 | Medium |
| 55 | The Camera Army | Mirai botnet (Dyn) | 2016 | Medium |
| 56 | The Biggest Flood | GitHub | 2018 | Medium |
| 57 | A Country Offline | Estonia | 2007 | Medium |
| 58 | Remote Control Car | Jeep Cherokee | 2015 | Medium |
| 59 | Not Paying | City of Baltimore | 2019 | Medium |
| 60 | Back to Manual | Norsk Hydro | 2019 | Medium |
| 61 | Eight Weeks Inside | Ireland HSE | 2021 | Medium |
| 62 | Watches Offline | Garmin | 2020 | Medium |
| 63 | The Tool That Manages Everyone | Kaseya VSA | 2021 | Medium |
| 64 | Meat Plants Stop | JBS | 2021 | Medium |
| 65 | The Unpatched VPN | Travelex | 2020 | Medium |
| 66 | The Cover-Up | Uber | 2016 | Medium |
| 67 | Hospital on Paper | AIIMS New Delhi | 2022 | Medium |
| 68 | The ATM Switch | Cosmos Bank, Pune | 2018 | Medium |
| 69 | The Home Computer | LastPass | 2022 | Medium |
| 70 | The Stolen Cookie | CircleCI | 2023 | Medium |
| 71 | Ten-Minute Phone Call | MGM Resorts | 2023 | Medium |
| 72 | No MFA, No Defence | Snowflake customers | 2024 | Medium |
| 73 | Pharmacies Stop | Change Healthcare | 2024 | Medium |
| 74 | Not an Attack | CrowdStrike | 2024 | Medium |
| 75 | The Contractor's Laptop | Okta (Lapsus$) | 2022 | Medium |
| 76 | The Game Leak | Rockstar Games (Lapsus$) | 2022 | Medium |
| 77 | Stolen Signatures | Nvidia (Lapsus$) | 2022 | Medium |
| 78 | Refusing to Pay | Medibank | 2022 | Medium |
| 79 | National Emergency | Government of Costa Rica | 2022 | Medium |
| 80 | The Poisoned Update | NotPetya (Maersk and others) | 2017 | Advanced |
| 81 | The Sleeping Backdoor | SolarWinds | 2020 | Advanced |
| 82 | One Line of Text | Log4Shell (Apache Log4j) | 2021 | Advanced |
| 83 | The File Transfer Heist | MOVEit Transfer | 2023 | Advanced |
| 84 | Operation Aurora | Google and others | 2009 | Advanced |
| 85 | The Centrifuge Worm | Natanz, Iran | 2010 | Advanced |
| 86 | The Excel Spreadsheet | RSA SecurID | 2011 | Advanced |
| 87 | Forged Certificates | DigiNotar | 2011 | Advanced |
| 88 | Heartbleed | OpenSSL | 2014 | Advanced |
| 89 | Shellshock | GNU Bash | 2014 | Advanced |
| 90 | Watching the Tellers | Carbanak | 2013–2015 | Advanced |
| 91 | Lights Out in Winter | Ukraine power grid | 2015 | Advanced |
| 92 | Speaking the Grid | Kyiv substation (Industroyer) | 2016 | Advanced |
| 93 | The Typo That Saved Millions | Bangladesh Bank | 2016 | Advanced |
| 94 | The DAO Drain | The DAO (Ethereum) | 2016 | Advanced |
| 95 | Stolen Cyber Weapons | Shadow Brokers | 2016–2017 | Advanced |
| 96 | The Poisoned Cleaner | CCleaner (Avast) | 2017 | Advanced |
| 97 | Safety Off | Triton (Saudi petrochemical plant) | 2017 | Advanced |
| 98 | False Flags | Olympic Destroyer | 2018 | Advanced |
| 99 | A City Locked | City of Atlanta | 2018 | Advanced |
| 100 | Speculating on Secrets | Meltdown and Spectre | 2018 | Advanced |
| 101 | The Helpful Stranger | event-stream (npm) | 2018 | Advanced |
| 102 | The Trusted Updater | ASUS (ShadowHammer) | 2018–2019 | Advanced |
| 103 | Zero-Click Call | WhatsApp (NSO Pegasus) | 2019 | Advanced |
| 104 | The Power Plant Network | Kudankulam Nuclear Power Plant | 2019 | Advanced |
| 105 | Taking Down the Loader | Emotet takedown | 2021 | Advanced |
| 106 | Mail Server Mayhem | Microsoft Exchange (ProxyLogon) | 2021 | Advanced |
| 107 | The Old File Transfer | Accellion FTA | 2020–2021 | Advanced |
| 108 | Poisoned Uploader | Codecov | 2021 | Advanced |
| 109 | Fake Browser Update | CNA Financial | 2021 | Advanced |
| 110 | The Returned Fortune | Poly Network | 2021 | Advanced |
| 111 | A Hijacked Library | ua-parser-js | 2021 | Advanced |
| 112 | Five of Nine Keys | Ronin Network (Axie Infinity) | 2022 | Advanced |
| 113 | Modems Go Dark | Viasat KA-SAT | 2022 | Advanced |
| 114 | A Supply Chain Inside a Supply Chain | 3CX | 2023 | Advanced |
| 115 | Clop's Second Wave | GoAnywhere MFT | 2023 | Advanced |
| 116 | Session Leak | Citrix Bleed | 2023 | Advanced |
| 117 | The Stolen Signing Key | Microsoft (Storm-0558) | 2023 | Expert |
| 118 | Operation Triangulation | Kaspersky iPhones | 2023 | Expert |
| 119 | Password Spray | Microsoft (Midnight Blizzard) | 2024 | Expert |
| 120 | The Two-Year Con | xz utils | 2024 | Expert |
| 121 | Gateway Under Siege | Ivanti Connect Secure | 2024 | Expert |
| 122 | The Changed Screen | Bybit | 2025 | Expert |
| 123 | The Support File | Okta support system | 2023 | Expert |
| 124 | Leaked Playbook | Conti leaks | 2022 | Expert |
| 125 | Heart Device Patch | St. Jude Medical (Abbott) | 2016–2017 | Expert |
| 126 | The Spy Shop Hacked | Hacking Team | 2015 | Expert |
| 127 | The Vanishing Coins | Mt. Gox | 2011–2014 | Expert |
| 128 | Inside the Telecoms | US telecom carriers (Salt Typhoon) | 2024 | Expert |
| 129 | One Server in Ghana | Maersk (NotPetya recovery) | 2017 | Expert |

## Controls
Left/right pad and a jump button (touch), or arrow keys / A-D and Space on a keyboard.
Settings: sound, music, left-handed layout, bigger buttons, glow, retro screen.

## Layout
- `www/` the whole game (HTML5 canvas, works offline)
  - `js/sim.js` level builder and physics (deterministic, 60 steps a second)
  - `js/cases.js` the first 12 hand-built cases; `js/cases_more1.js`, `js/cases_more2.js` the other 118 cases
  - `js/soc.js` the SOC layer: kill chain stages, ATT&CK techniques, playbooks and triage alerts for each kind of attack
  - `js/levelgen.js` builds a level for each case from trap pieces that match its attack (seeded, so the same every time)
  - `js/fx.js` visual physics with Matter.js: the robot breaking apart, tumbling crates, falling gate bars, rubble, the scarf
  - `js/render.js` pixel-art drawing, `js/audio.js` chiptune sound, `js/main.js` screens and input
- `android/` WebView wrapper (package `com.c0d3h01.breachrunner`, landscape)
- `tools/build-apk.sh` builds the APK with aapt, javac, dx, zipalign and apksigner (no Gradle)
- `test/bot.js` a search bot that plays every level to prove it can be finished: `node test/bot.js`

## Credits
Matter.js 0.20.0 by Liam Brummitt and contributors, MIT licence (`www/js/matter.min.js`). Everything else is original.

The APK is signed with a debug key, so Android will ask you to allow installs from this source.

## Building the APK
Needs the Android SDK (build-tools, platform android-23), a JDK, `aapt`, `zipalign` and `apksigner`.
Run `tools/build-apk.sh`. It makes a debug signing key on first run and writes `build/BreachRunner.apk`.
To play in a browser instead, open `www/index.html`.

## Web samples
`web-samples/` holds four small playable prototypes of other ways to play the same cases
(Incident Room, SOC Night Shift, Kill Chain Tactics and Firewall Frontier). Open `web-samples/index.html`.

## Licence
MIT, see `LICENSE`.
