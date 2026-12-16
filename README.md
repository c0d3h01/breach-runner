# Breach Runner • Night Shift (v5)

Play as Patch, Lynx or Bastion on a security operations shift. Collect evidence, unlock checkpoints with case questions, and triage an alert after each real incident. The campaign keeps the original incident material and reads previous local saves.

## Development

The only build target is an offline Android APK. The Java activity runs the bundled Canvas game in Android WebView. Saves use SharedPreferences.

Install Make, a JDK, and the Android SDK with platform 34 or newer, build tools and platform tools. Set `ANDROID_HOME` to your SDK directory. On macOS the default is `~/Library/Android/sdk`. Tests use Node 26 with no package install.

- `make format` formats source files. `make format-check` checks them without rewriting. Both need shfmt and use npm to install pinned formatting tools under `build/format` on first use.
- `make test` checks all 130 cases, movement, scoring and the records API.
- `make apk` builds and verifies `build/android/BreachRunner.apk`.
- `make run` installs and launches on a connected device or running emulator. Set `ANDROID_SERIAL` when multiple devices are attached.
- `make clean` removes the Android build output. Keep `android/debug.keystore` to install updates over existing debug builds.

## Source

- `src/main/java` contains the Android activity and save bridge.
- `src/main/res` contains Android resources.
- `src/main/assets` contains the interface, game loop, physics in `game/`, drawing in `art/` and incidents in `data/`.
- `api/` holds the existing records service and database schema separately. The Android app makes no network requests.

## Controls and scoring

Hold the direction buttons, tap ▲ to jump and tap Dash to boost. With a keyboard use arrows or WASD to move, Space to jump, Shift to dash and Escape to pause. Loadout includes IJKL and ESDF, handedness, touch size, armor color, rendering quality, shake and sound.

Each closure earns 500 points. Each chip adds 25 and each terminal answered correctly on the first attempt adds 200. Survival starts at 300 and drops by 50 per death to a minimum of zero. Correct alert triage earns 400. Career points sum the best score for each case. Stars reward completion, perfect answers and collecting all evidence.

## Cases

130 levels: a training level plus 129 real, public incidents in four tiers (33 Easy, 46 Medium, 37 Advanced, 13 Expert). Close 5 cases in a tier to open the next one.

| #   | Case                                 | Organisation                          | Year      | Tier     |
| --- | ------------------------------------ | ------------------------------------- | --------- | -------- |
| 0   | Training Day                         | Breach Response Unit                  | Day 1     | Training |
| 1   | Cracked Hashes                       | LinkedIn                              | 2012      | Easy     |
| 2   | The Phone Call                       | Twitter                               | 2020      | Easy     |
| 3   | The HVAC Vendor                      | Target                                | 2013      | Easy     |
| 4   | The First Worm                       | The early internet                    | 1988      | Easy     |
| 5   | The Macro Party                      | Melissa virus                         | 1999      | Easy     |
| 6   | The Love Letter                      | ILOVEYOU worm                         | 2000      | Easy     |
| 7   | Mail Delivery Failed                 | Mydoom                                | 2004      | Easy     |
| 8   | The Password List                    | RockYou                               | 2009      | Easy     |
| 9   | Hints in the Open                    | Adobe                                 | 2013      | Easy     |
| 10  | Network Offline                      | Sony PlayStation Network              | 2011      | Easy     |
| 11  | Uninvited Guests                     | Zoom                                  | 2020      | Easy     |
| 12  | The CEO's Phone Number               | Twitter (Jack Dorsey)                 | 2019      | Easy     |
| 13  | Someone Has Your Password            | Clinton campaign (John Podesta)       | 2016      | Easy     |
| 14  | Not Really Google Docs               | Google Docs phishing                  | 2017      | Easy     |
| 15  | The Fake Supplier                    | Google and Facebook                   | 2013–2015 | Easy     |
| 16  | The Fake Intranet                    | Reddit                                | 2023      | Easy     |
| 17  | The Same Text, Two Endings           | Twilio and Cloudflare                 | 2022      | Easy     |
| 18  | One Reused Password                  | Dropbox                               | 2012      | Easy     |
| 19  | Three Billion Accounts               | Yahoo                                 | 2013      | Easy     |
| 20  | Paid to Forget                       | Ashley Madison                        | 2015      | Easy     |
| 21  | Open Databases                       | MongoDB ransom wave                   | 2017      | Easy     |
| 22  | Change One Number                    | First American Financial              | 2019      | Easy     |
| 23  | View As                              | Facebook                              | 2018      | Easy     |
| 24  | The Open Router                      | T-Mobile                              | 2021      | Easy     |
| 25  | The Open API                         | Optus                                 | 2022      | Easy     |
| 26  | Pay to Heal                          | Hollywood Presbyterian Medical Center | 2016      | Easy     |
| 27  | The Million-Dollar Offer             | Tesla                                 | 2020      | Easy     |
| 28  | Relatives Revealed                   | 23andMe                               | 2023      | Easy     |
| 29  | The Support Call                     | Robinhood                             | 2021      | Easy     |
| 30  | The Big Leak                         | Twitch                                | 2021      | Easy     |
| 31  | Watching the Watchers                | Verkada                               | 2021      | Easy     |
| 32  | The Supplier's Breach                | Air India (SITA)                      | 2021      | Easy     |
| 33  | The Server Without a Lock            | State Bank of India                   | 2019      | Easy     |
| 34  | The Worm                             | WannaCry (NHS and 150 countries)      | 2017      | Medium   |
| 35  | The Unpatched Portal                 | Equifax                               | 2017      | Medium   |
| 36  | The Old VPN Account                  | Colonial Pipeline                     | 2021      | Medium   |
| 37  | Push Fatigue                         | Uber                                  | 2022      | Medium   |
| 38  | Hacked By Chinese!                   | Code Red worm                         | 2001      | Medium   |
| 39  | Ten Minutes                          | SQL Slammer                           | 2003      | Medium   |
| 40  | Billy Gates                          | Blaster worm                          | 2003      | Medium   |
| 41  | The Domain Race                      | Conficker                             | 2008      | Medium   |
| 42  | The Music CD That Hid                | Sony BMG                              | 2005      | Medium   |
| 43  | Weak Wi-Fi                           | TJX                                   | 2007      | Medium   |
| 44  | Cards in Transit                     | Heartland Payment Systems             | 2008      | Medium   |
| 45  | Self-Checkout                        | Home Depot                            | 2014      | Medium   |
| 46  | Change Your Password                 | eBay                                  | 2014      | Medium   |
| 47  | The Missing Upgrade                  | JPMorgan Chase                        | 2014      | Medium   |
| 48  | One Phishing Email                   | Anthem                                | 2015      | Medium   |
| 49  | Fingerprints Forever                 | US Office of Personnel Management     | 2015      | Medium   |
| 50  | 22 Lines of Code                     | British Airways                       | 2018      | Medium   |
| 51  | Asking the Cloud                     | Capital One                           | 2019      | Medium   |
| 52  | The Hotel We Bought                  | Marriott (Starwood)                   | 2018      | Medium   |
| 53  | Guardians of Peace                   | Sony Pictures                         | 2014      | Medium   |
| 54  | The Burning Flag                     | Saudi Aramco                          | 2012      | Medium   |
| 55  | The Camera Army                      | Mirai botnet (Dyn)                    | 2016      | Medium   |
| 56  | The Biggest Flood                    | GitHub                                | 2018      | Medium   |
| 57  | A Country Offline                    | Estonia                               | 2007      | Medium   |
| 58  | Remote Control Car                   | Jeep Cherokee                         | 2015      | Medium   |
| 59  | Not Paying                           | City of Baltimore                     | 2019      | Medium   |
| 60  | Back to Manual                       | Norsk Hydro                           | 2019      | Medium   |
| 61  | Eight Weeks Inside                   | Ireland HSE                           | 2021      | Medium   |
| 62  | Watches Offline                      | Garmin                                | 2020      | Medium   |
| 63  | The Tool That Manages Everyone       | Kaseya VSA                            | 2021      | Medium   |
| 64  | Meat Plants Stop                     | JBS                                   | 2021      | Medium   |
| 65  | The Unpatched VPN                    | Travelex                              | 2020      | Medium   |
| 66  | The Cover-Up                         | Uber                                  | 2016      | Medium   |
| 67  | Hospital on Paper                    | AIIMS New Delhi                       | 2022      | Medium   |
| 68  | The ATM Switch                       | Cosmos Bank, Pune                     | 2018      | Medium   |
| 69  | The Home Computer                    | LastPass                              | 2022      | Medium   |
| 70  | The Stolen Cookie                    | CircleCI                              | 2023      | Medium   |
| 71  | Ten-Minute Phone Call                | MGM Resorts                           | 2023      | Medium   |
| 72  | No MFA, No Defence                   | Snowflake customers                   | 2024      | Medium   |
| 73  | Pharmacies Stop                      | Change Healthcare                     | 2024      | Medium   |
| 74  | Not an Attack                        | CrowdStrike                           | 2024      | Medium   |
| 75  | The Contractor's Laptop              | Okta (Lapsus$)                        | 2022      | Medium   |
| 76  | The Game Leak                        | Rockstar Games (Lapsus$)              | 2022      | Medium   |
| 77  | Stolen Signatures                    | Nvidia (Lapsus$)                      | 2022      | Medium   |
| 78  | Refusing to Pay                      | Medibank                              | 2022      | Medium   |
| 79  | National Emergency                   | Government of Costa Rica              | 2022      | Medium   |
| 80  | The Poisoned Update                  | NotPetya (Maersk and others)          | 2017      | Advanced |
| 81  | The Sleeping Backdoor                | SolarWinds                            | 2020      | Advanced |
| 82  | One Line of Text                     | Log4Shell (Apache Log4j)              | 2021      | Advanced |
| 83  | The File Transfer Heist              | MOVEit Transfer                       | 2023      | Advanced |
| 84  | Operation Aurora                     | Google and others                     | 2009      | Advanced |
| 85  | The Centrifuge Worm                  | Natanz, Iran                          | 2010      | Advanced |
| 86  | The Excel Spreadsheet                | RSA SecurID                           | 2011      | Advanced |
| 87  | Forged Certificates                  | DigiNotar                             | 2011      | Advanced |
| 88  | Heartbleed                           | OpenSSL                               | 2014      | Advanced |
| 89  | Shellshock                           | GNU Bash                              | 2014      | Advanced |
| 90  | Watching the Tellers                 | Carbanak                              | 2013–2015 | Advanced |
| 91  | Lights Out in Winter                 | Ukraine power grid                    | 2015      | Advanced |
| 92  | Speaking the Grid                    | Kyiv substation (Industroyer)         | 2016      | Advanced |
| 93  | The Typo That Saved Millions         | Bangladesh Bank                       | 2016      | Advanced |
| 94  | The DAO Drain                        | The DAO (Ethereum)                    | 2016      | Advanced |
| 95  | Stolen Cyber Weapons                 | Shadow Brokers                        | 2016–2017 | Advanced |
| 96  | The Poisoned Cleaner                 | CCleaner (Avast)                      | 2017      | Advanced |
| 97  | Safety Off                           | Triton (Saudi petrochemical plant)    | 2017      | Advanced |
| 98  | False Flags                          | Olympic Destroyer                     | 2018      | Advanced |
| 99  | A City Locked                        | City of Atlanta                       | 2018      | Advanced |
| 100 | Speculating on Secrets               | Meltdown and Spectre                  | 2018      | Advanced |
| 101 | The Helpful Stranger                 | event-stream (npm)                    | 2018      | Advanced |
| 102 | The Trusted Updater                  | ASUS (ShadowHammer)                   | 2018–2019 | Advanced |
| 103 | Zero-Click Call                      | WhatsApp (NSO Pegasus)                | 2019      | Advanced |
| 104 | The Power Plant Network              | Kudankulam Nuclear Power Plant        | 2019      | Advanced |
| 105 | Taking Down the Loader               | Emotet takedown                       | 2021      | Advanced |
| 106 | Mail Server Mayhem                   | Microsoft Exchange (ProxyLogon)       | 2021      | Advanced |
| 107 | The Old File Transfer                | Accellion FTA                         | 2020–2021 | Advanced |
| 108 | Poisoned Uploader                    | Codecov                               | 2021      | Advanced |
| 109 | Fake Browser Update                  | CNA Financial                         | 2021      | Advanced |
| 110 | The Returned Fortune                 | Poly Network                          | 2021      | Advanced |
| 111 | A Hijacked Library                   | ua-parser-js                          | 2021      | Advanced |
| 112 | Five of Nine Keys                    | Ronin Network (Axie Infinity)         | 2022      | Advanced |
| 113 | Modems Go Dark                       | Viasat KA-SAT                         | 2022      | Advanced |
| 114 | A Supply Chain Inside a Supply Chain | 3CX                                   | 2023      | Advanced |
| 115 | Clop's Second Wave                   | GoAnywhere MFT                        | 2023      | Advanced |
| 116 | Session Leak                         | Citrix Bleed                          | 2023      | Advanced |
| 117 | The Stolen Signing Key               | Microsoft (Storm-0558)                | 2023      | Expert   |
| 118 | Operation Triangulation              | Kaspersky iPhones                     | 2023      | Expert   |
| 119 | Password Spray                       | Microsoft (Midnight Blizzard)         | 2024      | Expert   |
| 120 | The Two-Year Con                     | xz utils                              | 2024      | Expert   |
| 121 | Gateway Under Siege                  | Ivanti Connect Secure                 | 2024      | Expert   |
| 122 | The Changed Screen                   | Bybit                                 | 2025      | Expert   |
| 123 | The Support File                     | Okta support system                   | 2023      | Expert   |
| 124 | Leaked Playbook                      | Conti leaks                           | 2022      | Expert   |
| 125 | Heart Device Patch                   | St. Jude Medical (Abbott)             | 2016–2017 | Expert   |
| 126 | The Spy Shop Hacked                  | Hacking Team                          | 2015      | Expert   |
| 127 | The Vanishing Coins                  | Mt. Gox                               | 2011–2014 | Expert   |
| 128 | Inside the Telecoms                  | US telecom carriers (Salt Typhoon)    | 2024      | Expert   |
| 129 | One Server in Ghana                  | Maersk (NotPetya recovery)            | 2017      | Expert   |

## Licence

MIT, see `LICENSE`.
