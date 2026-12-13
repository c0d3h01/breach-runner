// Breach Runner: more real-world case studies (part 2: Advanced and Expert).
(function () {
  const X = (window.MORE_CASES = window.MORE_CASES || []);
  const C = (id, title, org, year, tier, theme, attack, mech, brief, qs, lessons) => X.push({ id, title, org, year, tier, theme, attack, mech, brief, qs, lessons });

  // ---------------- ADVANCED ----------------
  C('aurora', 'Operation Aurora', 'Google and others', '2009', 'A', 'cloud', 'Targeted zero-day attack', ['hooks', 'dormant', 'lasers', 'saw'],
    ["In December 2009 attackers targeted Google and more than 20 other companies, using a zero-day flaw in Internet Explorer.",
     "Employees were sent links that triggered the flaw and installed a backdoor. The attackers went after source code and Gmail accounts of Chinese human rights activists.",
     "In January 2010 Google made the attack public, an unusual step then, and later pulled its search service out of mainland China."],
    [["How did the attackers get in?", "A zero-day flaw in Internet Explorer, triggered by links sent to staff", "A stolen server", "A weak Wi-Fi password", "A USB stick", "A zero-day is a flaw with no fix yet, so patching couldn't help."],
     ["What did Google do that was unusual at the time?", "It announced the attack publicly", "It hid it", "It paid a ransom", "It bought the attackers' company", "Going public pushed the whole industry to talk about state-backed attacks."]],
    ['Targeted attacks often start with one link to one person.', 'Sharing information about attacks helps other victims.']);

  C('stuxnet', 'The Centrifuge Worm', 'Natanz, Iran', '2010', 'A', 'ics', 'Industrial sabotage', ['dormant', 'crush', 'lasers', 'chase:AIRGAP'],
    ["Stuxnet was discovered in 2010. It targeted Siemens controllers running uranium enrichment centrifuges at Natanz in Iran.",
     "It likely crossed the air gap on USB drives and used four Windows zero-day flaws to spread.",
     "It changed centrifuge speeds to damage them while showing operators normal readings. It is widely reported to have been built by the US and Israel."],
    [["How did Stuxnet hide its sabotage?", "It showed operators normal readings while it changed centrifuge speeds", "It turned off the lights", "It deleted the factory", "It sent emails", "Operators trusted screens that the malware controlled."],
     ["How did it likely reach machines with no internet connection?", "On USB drives", "By satellite", "By radio", "Through the power cable", "An air gap only protects you if nothing crosses it."]],
    ['Air gaps can be crossed by people and USB drives.', 'Monitor physical processes, not just screens.']);

  C('rsa', 'The Excel Spreadsheet', 'RSA SecurID', '2011', 'A', 'bank', 'Supply chain intrusion', ['hooks', 'dormant', 'fall', 'lasers'],
    ["In March 2011 security company RSA said attackers had stolen information about its SecurID tokens, the small devices that show a changing sign-in code.",
     "It began with an email titled '2011 Recruitment plan' carrying an Excel file with a hidden Flash exploit.",
     "Attackers later tried to use the stolen data against defence contractor Lockheed Martin, and RSA offered to replace about 40 million tokens."],
    [["How did the attack begin?", "An email with an Excel file titled '2011 Recruitment plan'", "A stolen token", "A fake website", "A break-in at night", "A tempting file name got one person to open it."],
     ["Why did a breach at RSA matter to other companies?", "Its tokens protected sign-ins at many other organisations", "RSA sold computers", "RSA ran the internet", "It didn't matter", "Attacking a security vendor can open doors to its customers."]],
    ['Security vendors are targets too.', 'Attachments can carry hidden exploits.']);

  C('diginotar', 'Forged Certificates', 'DigiNotar', '2011', 'A', 'gov', 'Certificate authority compromise', ['fake', 'lasers', 'hidden', 'bugs'],
    ["In 2011 an attacker broke into DigiNotar, a Dutch certificate authority, the kind of company that vouches for websites being genuine.",
     "More than 500 fake certificates were issued, including one for google.com that was used to spy on about 300,000 users in Iran.",
     "Browsers stopped trusting DigiNotar, and the company went bankrupt within weeks."],
    [["What could the fake google.com certificate do?", "Let attackers pose as Google and read users' traffic", "Speed up Google", "Delete Gmail", "Nothing", "A certificate tells the browser a site is real, so a fake one hides a fake site."],
     ["What happened to DigiNotar?", "Browsers stopped trusting it and it went bankrupt", "It got bigger", "It moved to Iran", "It was never found out", "Trust is the whole business of a certificate authority."]],
    ['Certificate authorities must be protected at the highest level.', 'Lost trust can end a company.']);

  C('heartbleed', 'Heartbleed', 'OpenSSL', '2014', 'A', 'code', 'Memory leak bug', ['bugs', 'hidden', 'lasers', 'spring'],
    ["In April 2014 researchers revealed Heartbleed, a bug in OpenSSL, the code that secures a large share of websites.",
     "A 'heartbeat' message could ask the server to echo back more bytes than it was sent, leaking up to 64 KB of memory each time, which could hold passwords or private keys.",
     "The bug had been in the code since 2012. OpenSSL was maintained by a handful of mostly volunteer developers."],
    [["What did a Heartbleed request steal?", "Up to 64 KB of server memory per request", "The whole hard drive", "Nothing", "Only the website's logo", "Memory can hold passwords, cookies and private keys."],
     ["What did Heartbleed reveal about open source?", "Critical code was maintained by very few, mostly unpaid people", "Open source is always unsafe", "Nobody used OpenSSL", "Big companies wrote it", "Funding for core open source projects grew after Heartbleed."]],
    ['Check every length a user sends you.', 'Support the open source code you depend on.']);

  C('shellshock', 'Shellshock', 'GNU Bash', '2014', 'A', 'code', 'Command injection bug', ['bugs', 'chase:PATCH', 'saw'],
    ["In September 2014 a flaw was found in Bash, the command shell used on most Linux and Mac systems.",
     "Text placed after a function definition in an environment variable was run as a command. Web servers that passed request headers into such variables could be taken over remotely.",
     "Attackers scanned the internet for vulnerable servers within hours of the announcement."],
    [["Why could web servers be attacked through Bash?", "Some passed request data into environment variables that Bash ran", "Bash controlled the screen", "Servers had no passwords", "Bash is a virus", "Data a visitor controls should never become code."],
     ["How fast did attacks start?", "Within hours of the announcement", "After ten years", "Never", "Only after a month", "Once a flaw is public, the race to patch begins."]],
    ['Never let input turn into commands.', 'Patch within hours, not weeks, after a big disclosure.']);

  C('carbanak', 'Watching the Tellers', 'Carbanak', '2013–2015', 'A', 'bank', 'Bank heist malware', ['hooks', 'dormant', 'drops', 'lasers'],
    ["The Carbanak group broke into banks with phishing emails, then quietly watched staff for months, even recording their screens.",
     "Once they understood each bank's systems, they made fraudulent transfers and made ATMs spit out cash at set times for gang members to collect.",
     "Security firm Kaspersky estimated losses up to $1 billion across about 100 banks. A suspected leader was arrested in Spain in 2018."],
    [["Why did the gang spend months inside before stealing?", "To learn how staff used the bank's systems so the theft looked normal", "They were lost", "They were waiting for a holiday", "To fix bugs", "Copying normal behaviour helped them avoid alarms."],
     ["How was cash collected?", "ATMs were made to dispense cash at set times", "Staff mailed it", "It was flown out", "Customers handed it over", "Gang members simply waited at the right machine."]],
    ['Watch for unusual admin activity.', 'Phishing can lead to the biggest thefts.']);

  C('ukgrid', 'Lights Out in Winter', 'Ukraine power grid', '2015', 'A', 'ics', 'Grid attack', ['hooks', 'dormant', 'crush', 'drops'],
    ["On 23 December 2015 attackers took control of systems at three Ukrainian power companies and switched off substations.",
     "About 225,000 people lost power for several hours. The attackers also flooded the call centres so customers couldn't report outages.",
     "It began with phishing emails months earlier. It was the first confirmed cyber attack to cause a power blackout."],
    [["Why did attackers flood the call centres?", "So customers couldn't report the outage", "To sell electricity", "By accident", "To ask for money", "Slowing the response made the attack last longer."],
     ["How did engineers restore power?", "By switching substations back on manually", "By paying the attackers", "By rebooting the internet", "It came back by itself", "Manual control was the fallback when screens couldn't be trusted."]],
    ['Critical infrastructure needs manual fallbacks.', 'Attacks on power can start with an email.']);

  C('industroyer', 'Speaking the Grid', 'Kyiv substation (Industroyer)', '2016', 'A', 'ics', 'Grid malware', ['dormant', 'crush', 'lasers', 'saw'],
    ["On 17 December 2016 part of Kyiv lost power for about an hour.",
     "Researchers later found the malware, called Industroyer or CrashOverride. It spoke industrial control protocols directly, so it could open circuit breakers itself.",
     "It was the first known malware built specifically to attack electric grids."],
    [["What made Industroyer special?", "It spoke power grid protocols to control breakers directly", "It was the first email virus", "It mined bitcoin", "It only stole passwords", "Malware that understands industrial protocols can act without a human operator."],
     ["How long was part of Kyiv without power?", "About an hour", "Six months", "One second", "A year", "Short, but it proved what such malware could do."]],
    ['Industrial protocols need protection too.', 'Grid operators must watch control traffic.']);

  C('bangladesh', 'The Typo That Saved Millions', 'Bangladesh Bank', '2016', 'A', 'bank', 'SWIFT fraud', ['dormant', 'fake', 'lasers', 'drops'],
    ["In February 2016 attackers used Bangladesh Bank's SWIFT access to send 35 transfer orders worth nearly $1 billion from its account at the New York Fed.",
     "Most were blocked. $81 million went to accounts in the Philippines and vanished through casinos.",
     "One $20 million transfer was stopped when a bank spotted 'fandation' instead of 'foundation'. The US later charged a North Korean programmer."],
    [["What stopped one $20 million transfer?", "A spelling mistake, 'fandation' instead of 'foundation'", "A power cut", "A guard", "A firewall", "Careful staff noticed something odd and asked questions."],
     ["Why were the transfers sent over a weekend?", "Bangladesh was closed on Friday and New York on Saturday and Sunday", "Transfers are free then", "Banks are faster then", "By chance", "The attackers chose a time when nobody would notice quickly."]],
    ['Unusual payments need human checks.', 'Attackers plan around holidays and time zones.']);

  C('dao', 'The DAO Drain', 'The DAO (Ethereum)', '2016', 'A', 'crypto', 'Smart contract reentrancy', ['steps', 'spring', 'saw', 'fake'],
    ["In June 2016 an attacker drained about 3.6 million Ether, then worth about $50 million, from The DAO, an investment fund run by a smart contract.",
     "The contract sent money before updating its records, so the attacker's contract kept asking for withdrawals again and again before the balance changed.",
     "Ethereum's community chose to rewrite the blockchain to return the funds, which split the network into Ethereum and Ethereum Classic."],
    [["What was the bug?", "The contract sent money before updating the balance, so withdrawals repeated", "The password was weak", "Someone stole a laptop", "The server crashed", "This is called reentrancy: always update state before sending funds."],
     ["What happened to Ethereum afterwards?", "It split into Ethereum and Ethereum Classic", "It closed", "Nothing", "It moved to a bank", "Rewriting history was controversial, and some users refused."]],
    ['Update records before you send money.', "Smart contract bugs can't easily be undone."]);

  C('shadowbrokers', 'Stolen Cyber Weapons', 'Shadow Brokers', '2016–2017', 'A', 'gov', 'Leak of hacking tools', ['dormant', 'hidden', 'lasers', 'fall'],
    ["From August 2016 a group called the Shadow Brokers leaked hacking tools they said came from the NSA's Equation Group.",
     "In April 2017 they released EternalBlue, an exploit for a Windows file sharing flaw. Microsoft had patched it a month earlier.",
     "Within weeks EternalBlue powered WannaCry and later NotPetya."],
    [["Why was the EternalBlue leak so dangerous?", "It gave anyone a powerful way into unpatched Windows computers", "It was a game", "It only worked on phones", "It was fake", "Leaked government tools became criminal tools almost at once."],
     ["What had Microsoft done before the leak?", "Released a patch a month earlier", "Nothing", "Banned the NSA", "Removed file sharing", "Those who patched quickly were safe from WannaCry."]],
    ['Stockpiled exploits can leak.', 'Patch fast when a fix appears.']);

  C('ccleaner', 'The Poisoned Cleaner', 'CCleaner (Avast)', '2017', 'A', 'supply', 'Supply chain malware', ['dormant', 'hidden', 'fake', 'bugs'],
    ["In 2017 attackers broke into the build systems of Piriform, maker of the popular CCleaner tool, which Avast had just bought.",
     "An official, signed update carried a backdoor to about 2.27 million computers.",
     "A second-stage attack was aimed at only a few dozen tech companies, including Cisco, Intel and Samsung."],
    [["Why did users trust the infected update?", "It was an official, signed update from the real vendor", "It came by email", "It was a free game", "It had a nice icon", "Supply chain attacks abuse the trust in real updates."],
     ["Who was the real target?", "A few dozen big tech companies", "Every user equally", "Banks only", "Nobody", "Millions were infected to reach a few chosen targets."]],
    ['Protect your build systems like production.', 'A signature only proves who built it.']);

  C('triton', 'Safety Off', 'Triton (Saudi petrochemical plant)', '2017', 'A', 'ics', 'Safety system attack', ['dormant', 'crush', 'saw', 'lasers'],
    ["In 2017 attackers went after the safety instrumented system at a petrochemical plant in Saudi Arabia, the controllers meant to shut it down safely in an emergency.",
     "Their malware, called Triton or Trisis, targeted Schneider Electric Triconex controllers.",
     "A mistake in the code made the plant shut down, which led to its discovery. Safety systems exist to protect human lives."],
    [["Why is attacking a safety system so serious?", "Safety systems are there to prevent explosions and save lives", "They control the lights", "They keep the plant tidy", "They only send emails", "Disabling safety could turn an accident into a disaster."],
     ["How was the malware found?", "A bug in it shut the plant down", "A guard saw it", "The attackers admitted it", "It sent a message", "Its own error triggered a safe shutdown."]],
    ['Keep safety systems isolated.', 'Unexpected shutdowns deserve investigation.']);

  C('olympic', 'False Flags', 'Olympic Destroyer', '2018', 'A', 'gov', 'Wiper with false flags', ['dormant', 'fake', 'fall', 'drops'],
    ["During the opening ceremony of the 2018 Winter Olympics in PyeongChang, malware hit the organisers' network.",
     "Wi-Fi, the official website and ticket printing stopped, so some visitors couldn't print tickets.",
     "The malware contained planted clues pointing to other countries' hackers. The US later charged Russian military officers."],
    [["What made the attack hard to blame on anyone?", "It contained planted clues pointing to other hackers", "It had no code", "It was invisible", "Nobody looked", "False flags are meant to confuse investigators."],
     ["When did the attack hit?", "During the opening ceremony", "A year later", "At night after the games", "Before the venue was built", "Timing for the biggest possible impact."]],
    ['Be careful about blaming attacks too quickly.', 'Big events need backup plans.']);

  C('atlanta', 'A City Locked', 'City of Atlanta', '2018', 'A', 'gov', 'Ransomware (SamSam)', ['drops', 'lasers', 'fall', 'chase:ISOLATE'],
    ["In March 2018 SamSam ransomware locked many City of Atlanta systems.",
     "Courts, bill payments and police reporting were disrupted. The ransom was about $51,000 in bitcoin, and the city didn't pay.",
     "SamSam's operators broke in through weak remote desktop passwords and picked victims by hand. Two Iranian men were charged."],
    [["How did SamSam operators usually get in?", "By guessing weak remote desktop passwords", "With email attachments", "Through printers", "By phone", "Remote desktop exposed to the internet invites guessing."],
     ["What made SamSam different from worms like WannaCry?", "Attackers chose victims and launched it by hand", "It spread automatically", "It only hit phones", "It deleted itself", "Hands-on attackers can wait for the worst moment."]],
    ["Don't expose remote desktop to the internet.", 'Strong, unique passwords stop guessing.']);

  C('meltdown', 'Speculating on Secrets', 'Meltdown and Spectre', '2018', 'A', 'code', 'CPU side-channel flaw', ['hidden', 'lasers', 'steps', 'spring'],
    ["In January 2018 researchers disclosed Meltdown and Spectre, flaws in how most modern processors guess ahead to work faster.",
     "Guessed work leaves traces in the cache, and by timing memory access a program could read data it should never see, such as another program's passwords.",
     "Fixes came as updates to operating systems, browsers and chip microcode, some slowing computers down."],
    [["What feature did these flaws abuse?", "Processors guessing ahead to run faster", "Screen brightness", "Keyboard lights", "Fan speed", "Speed tricks in hardware can leak secrets."],
     ["How did attackers read the leaked data?", "By measuring how long memory access took", "By looking at the screen", "By opening the case", "By guessing", "Timing differences can reveal what's in the cache."]],
    ['Hardware can have security bugs too.', 'Performance and security sometimes trade off.']);

  C('eventstream', 'The Helpful Stranger', 'event-stream (npm)', '2018', 'A', 'supply', 'Malicious package takeover', ['dormant', 'fake', 'hidden', 'hooks'],
    ["event-stream was a popular JavaScript package downloaded about 2 million times a week. Its tired maintainer handed it to a stranger who offered to help.",
     "The new maintainer added a dependency that hid code targeting one bitcoin wallet app, Copay, to steal its users' funds.",
     "A developer noticed in November 2018, and the malicious version was removed."],
    [["How did the attacker get control of the package?", "The original maintainer handed it over to a stranger who offered help", "By hacking npm", "By guessing a password", "By buying the company", "Trust in a helpful volunteer was the way in."],
     ["Who was the hidden code aimed at?", "Users of the Copay bitcoin wallet", "Every website", "Banks only", "Game players", "Targeting one app helped it stay hidden."]],
    ['Watch for ownership changes in dependencies.', 'Pin and review package versions.']);

  C('shadowhammer', 'The Trusted Updater', 'ASUS (ShadowHammer)', '2018–2019', 'A', 'supply', 'Signed update attack', ['dormant', 'hidden', 'lasers', 'saw'],
    ["In 2018 attackers compromised ASUS Live Update, the tool that updates software on ASUS computers.",
     "Malicious updates signed with ASUS certificates reached hundreds of thousands of machines.",
     "The malware activated only on about 600 computers whose network addresses were on a hidden target list. Kaspersky revealed it in March 2019."],
    [["How did the malware choose its targets?", "It checked each computer's network address against a hidden list", "It picked randomly", "It targeted gamers", "It asked users", "Only listed machines got the next stage."],
     ["Why was it so hard to spot?", "It came through the official, signed updater", "It had no code", "It was in a game", "It looked like a cat picture", "Trusted channels are the best disguise."]],
    ['Monitor what your update systems push.', 'Signed does not mean safe.']);

  C('pegasus', 'Zero-Click Call', 'WhatsApp (NSO Pegasus)', '2019', 'A', 'mobile', 'Zero-click spyware', ['hidden', 'dormant', 'lasers', 'hooks'],
    ["In May 2019 WhatsApp found that a flaw in its voice calling let attackers install spyware just by calling a phone. The call didn't need to be answered.",
     "WhatsApp said about 1,400 users were targeted, including journalists and human rights activists.",
     "WhatsApp linked the spyware, Pegasus, to the Israeli company NSO Group and sued it. A US court later ruled against NSO."],
    [["What made this attack 'zero-click'?", "The target didn't need to answer or tap anything", "It needed many clicks", "It needed a password", "It used a mouse", "A flaw in call handling was enough."],
     ["Who did WhatsApp say was targeted?", "Journalists, activists and others, about 1,400 users", "Every user", "Only bots", "Nobody", "Spyware is often aimed at people who hold powerful people to account."]],
    ['Keep phone apps and systems updated.', 'Spyware vendors are a real threat to civil society.']);

  C('kudankulam', 'The Power Plant Network', 'Kudankulam Nuclear Power Plant', '2019', 'A', 'ics', 'Malware on admin network', ['dormant', 'lasers', 'fake', 'bugs'],
    ["In 2019 malware known as DTrack was found on a computer at the Kudankulam Nuclear Power Plant in Tamil Nadu.",
     "The Nuclear Power Corporation of India confirmed the infection was on the administrative network, which is separate from the plant's critical control network.",
     "Security researchers linked DTrack to the North Korea-associated Lazarus Group."],
    [["Which network was infected?", "The administrative network, separate from the plant controls", "The reactor control system", "Nothing was infected", "The national grid", "Separation stopped the malware reaching critical systems."],
     ["What does this case show about separation?", "Keeping office and control networks apart limits damage", "Separation doesn't matter", "Plants should have no computers", "All networks should be joined", "Segmentation is a key defence for critical infrastructure."]],
    ['Keep critical control networks separate.', 'Even admin networks of sensitive sites are targets.']);

  C('emotet', 'Taking Down the Loader', 'Emotet takedown', '2021', 'A', 'bank', 'Botnet takedown', ['hooks', 'dormant', 'drops', 'chase:TAKEDOWN'],
    ["Emotet began as banking malware and grew into a service that infected computers through email attachments and rented that access to ransomware gangs.",
     "In January 2021 police from eight countries, coordinated by Europol, took over its servers.",
     "They pushed an update that uninstalled Emotet from infected computers on 25 April 2021. Emotet later came back."],
    [["What did Emotet sell to other criminals?", "Access to infected computers", "Fake shoes", "Stolen phones", "Bitcoin mining", "Its operators were a doorway for ransomware gangs."],
     ["How did police remove it from computers?", "They took over its servers and pushed an uninstall update", "They visited every house", "They asked users nicely", "They switched off the internet", "Controlling the botnet let them reverse it."]],
    ['One infection can be sold on to others.', 'International cooperation can dismantle botnets.']);

  C('proxylogon', 'Mail Server Mayhem', 'Microsoft Exchange (ProxyLogon)', '2021', 'A', 'cloud', 'Mass exploitation of zero-days', ['chase:PATCH', 'bugs', 'lasers', 'hidden'],
    ["In March 2021 Microsoft released emergency patches for four flaws in on-premises Exchange email servers, being used by a group it called Hafnium.",
     "Once the flaws were public, other groups began scanning and attacking too. Tens of thousands of organisations were hit, many left with web shells, hidden backdoors.",
     "The FBI got a court order to remove web shells from hundreds of servers in the US."],
    [["What happened after the patches were released?", "Many other groups rushed to attack unpatched servers", "Attacks stopped", "Exchange was deleted", "Nothing", "Public patches show attackers exactly where to look."],
     ["Why did patching alone not fix compromised servers?", "Attackers had left web shells that kept working", "Patches were fake", "Servers were offline", "It did fix them", "Check for backdoors after patching, not just before."]],
    ['Patch fast, then hunt for backdoors.', 'On-premises servers need constant care.']);

  C('accellion', 'The Old File Transfer', 'Accellion FTA', '2020–2021', 'A', 'supply', 'Legacy software exploitation', ['dormant', 'bugs', 'fall', 'lasers'],
    ["Accellion File Transfer Appliance was a 20-year-old product near the end of its life, still used to send large files.",
     "From December 2020 criminals linked to the Clop gang used its zero-day flaws to steal data from about 100 organisations, including universities, law firms and the Reserve Bank of New Zealand.",
     "Victims got extortion emails threatening to publish their data."],
    [["Why was this product risky?", "It was a 20-year-old system near the end of its life", "It was brand new", "It was a game", "It had no users", "Old software gets less attention but still holds valuable data."],
     ["What did the attackers do with the data?", "Threatened to publish it unless paid", "Returned it", "Deleted it quietly", "Printed it", "Data theft extortion works even without encryption."]],
    ['Retire old systems that hold sensitive data.', 'File transfer tools are prime targets.']);

  C('codecov', 'Poisoned Uploader', 'Codecov', '2021', 'A', 'supply', 'CI script tampering', ['dormant', 'hidden', 'drops', 'fake'],
    ["Codecov provides a tool that software teams run in their build pipelines to report test coverage.",
     "From January 2021 attackers changed Codecov's Bash uploader script, using a key taken from a Docker image.",
     "For about two months the changed script sent customers' environment variables, often containing secret keys, to the attackers."],
    [["What did the modified script steal?", "Environment variables in build systems, often with secret keys", "Source code comments", "Nothing", "Logos", "Build systems hold powerful secrets."],
     ["What check could have caught the change?", "Verifying the script's checksum before running it", "Running it faster", "Running it twice", "Renaming it", "Comparing a hash shows if a downloaded file was altered."]],
    ['Verify scripts before running them in builds.', 'Keep secrets out of build environments where possible.']);

  C('cna', 'Fake Browser Update', 'CNA Financial', '2021', 'A', 'bank', 'Ransomware', ['hooks', 'drops', 'fall', 'crush'],
    ["In March 2021 ransomware hit CNA Financial, one of the largest US insurance companies.",
     "Attackers got in when an employee downloaded a fake browser update from a real website.",
     "CNA reportedly paid $40 million, one of the largest ransoms known at the time."],
    [["How did the attack begin?", "An employee downloaded a fake browser update", "A stolen car", "A phone call", "A USB stick", "Fake updates are a common way to trick users."],
     ["What did CNA reportedly pay?", "About $40 million", "Nothing", "$40", "One bitcoin", "Big ransoms fuel more attacks."]],
    ['Get updates only from official sources.', 'Insurers are targets too.']);

  C('polynetwork', 'The Returned Fortune', 'Poly Network', '2021', 'A', 'crypto', 'Cross-chain bridge exploit', ['spring', 'saw', 'fake', 'steps'],
    ["In August 2021 an attacker exploited a flaw in Poly Network, which moves crypto between blockchains, and took about $610 million.",
     "The flaw let them change which key was allowed to approve transfers.",
     "The attacker, calling themselves 'Mr. White Hat', returned almost all the funds within about two weeks."],
    [["What did the attacker change?", "Which key was allowed to approve transfers", "The website colour", "The price of bitcoin", "Nothing", "Control over who approves is control over the money."],
     ["What surprised everyone?", "The attacker gave almost all the money back", "The attacker was a robot", "The money doubled", "Nobody noticed", "Blockchain tracking made the funds hard to cash out."]],
    ['Protect who can approve transfers.', 'Bridges between blockchains are frequent targets.']);

  C('uaparser', 'A Hijacked Library', 'ua-parser-js', '2021', 'A', 'supply', 'Package hijack', ['dormant', 'fake', 'hidden', 'drops'],
    ["ua-parser-js is a JavaScript library downloaded millions of times a week.",
     "In October 2021 the maintainer's npm account was taken over and three malicious versions were published.",
     "They installed a cryptocurrency miner and, on Windows, a password stealer. The versions were removed within hours."],
    [["How was the library hijacked?", "The maintainer's npm account was taken over", "The code was fine", "A company bought it", "A bug in Node.js", "One account controlled what millions installed."],
     ["What protects maintainer accounts?", "Two-factor sign-in on package registries", "Longer package names", "More downloads", "A logo", "npm later required 2FA for popular packages."]],
    ['Use lockfiles and review updates.', 'Maintainer accounts need 2FA.']);

  C('ronin', 'Five of Nine Keys', 'Ronin Network (Axie Infinity)', '2022', 'A', 'crypto', 'Validator key theft', ['hooks', 'dormant', 'fake', 'saw'],
    ["In March 2022 attackers stole about $620 million from the Ronin Network, the bridge behind the game Axie Infinity.",
     "Transfers needed approval from 5 of 9 validator keys. Attackers got 5, reportedly helped by a fake job offer sent to an engineer.",
     "The theft went unnoticed for six days. The FBI linked it to North Korea's Lazarus Group."],
    [["How many keys were needed to approve transfers?", "5 of 9", "1 of 1", "9 of 9", "None", "Attackers needed to control a majority of keys."],
     ["How was an engineer reportedly tricked?", "A fake job offer with a malicious document", "A phone call from the CEO", "A parcel", "A game cheat", "Fake recruiters are a favourite lure."]],
    ['Spread signing keys across truly independent parties.', 'Monitor for large withdrawals quickly.']);

  C('viasat', 'Modems Go Dark', 'Viasat KA-SAT', '2022', 'A', 'gov', 'Wiper on satellite modems', ['dormant', 'fall', 'drops', 'crush'],
    ["On 24 February 2022, the day Russia invaded Ukraine, attackers hit Viasat's KA-SAT satellite internet network.",
     "They got in through a misconfigured VPN and pushed a wiper called AcidRain to tens of thousands of modems, which stopped working.",
     "The outage also cut remote monitoring for about 5,800 wind turbines in Germany. The EU, UK and US blamed Russia."],
    [["How did attackers reach the modems?", "Through a misconfigured VPN and the management system", "By sending a rocket", "By hacking each house", "By email", "A management channel can reach every device at once."],
     ["Which unexpected system was affected?", "Remote monitoring of about 5,800 wind turbines in Germany", "Football scores", "Coffee machines", "Nothing", "Shared infrastructure spreads impact across borders."]],
    ['Secure management channels to devices.', 'Wars now include cyber attacks.']);

  C('xiaomi3cx', 'A Supply Chain Inside a Supply Chain', '3CX', '2023', 'A', 'supply', 'Cascading supply chain attack', ['dormant', 'hidden', 'fake', 'lasers'],
    ["In March 2023 the 3CX phone app for business, used by hundreds of thousands of companies, shipped with malware in a signed update.",
     "Investigators found 3CX had been infected because an employee installed trading software, X_Trader, that had itself been compromised.",
     "It was the first known supply chain attack caused by another supply chain attack. It was linked to North Korean hackers."],
    [["How did 3CX itself get infected?", "An employee installed trading software that had already been compromised", "A guessed password", "A stolen phone", "A broken firewall", "One poisoned program led to another."],
     ["What made this case a first?", "A supply chain attack caused by another one", "The first virus ever", "The first email", "The first cloud", "Attackers chained trust across two vendors."]],
    ['Watch software that staff install.', 'Supply chain risks can cascade.']);

  C('moveitcl', "Clop's Second Wave", 'GoAnywhere MFT', '2023', 'A', 'supply', 'File transfer zero-day', ['bugs', 'dormant', 'lasers', 'fall'],
    ["In early 2023, before its MOVEit campaign, the Clop gang exploited a zero-day flaw in GoAnywhere MFT, another file transfer product, made by Fortra.",
     "The flaw was in the admin console, and Fortra advised customers to keep that console off the internet.",
     "Clop claimed data theft from about 130 organisations, including hospitals and city governments."],
    [["What part of GoAnywhere was vulnerable?", "Its admin console", "The login page logo", "Its manual", "The printer driver", "Admin consoles should never be exposed to the internet."],
     ["What pattern did Clop follow?", "Mass data theft through file transfer products", "Ransoming individual gamers", "Stealing phones", "Defacing websites", "Clop repeatedly targeted file transfer tools."]],
    ['Keep admin consoles off the internet.', 'Attackers repeat what works.']);

  C('citrixbleed', 'Session Leak', 'Citrix Bleed', '2023', 'A', 'cloud', 'Session token leak', ['bugs', 'hidden', 'chase:PATCH', 'lasers'],
    ["In October 2023 Citrix patched a flaw in its NetScaler remote access devices, later nicknamed Citrix Bleed.",
     "It leaked memory containing session tokens, so attackers could take over signed-in sessions and skip passwords and MFA.",
     "Ransomware gangs used it against Boeing, the bank ICBC's US arm and others. Patching wasn't enough: stolen sessions had to be ended too."],
    [["Why could attackers skip MFA?", "They stole session tokens that had already passed sign-in", "MFA was off everywhere", "They guessed codes", "They called the help desk", "A stolen session acts like you after sign-in."],
     ["What had to be done after patching?", "End all existing sessions", "Nothing", "Change the logo", "Buy new hardware", "Old stolen sessions would keep working until killed."]],
    ['After patching, end active sessions.', 'Remote access devices are prime targets.']);

  // ---------------- EXPERT ----------------
  C('storm0558', 'The Stolen Signing Key', 'Microsoft (Storm-0558)', '2023', 'X', 'cloud', 'Forged authentication tokens', ['hidden', 'fake', 'dormant', 'lasers', 'saw'],
    ["In June 2023 the US State Department noticed unusual access to email, thanks to a premium logging feature it paid for.",
     "A China-based group Microsoft calls Storm-0558 had used a stolen Microsoft consumer signing key to forge tokens for government email accounts.",
     "A US review board called the incident preventable and criticised Microsoft's security culture."],
    [["How was the attack found?", "The State Department spotted unusual access in its logs", "Microsoft announced it first", "A hacker confessed", "Users noticed missing emails", "Good logging gives defenders a chance to notice."],
     ["What did the stolen key let attackers do?", "Forge sign-in tokens for email accounts", "Unlock doors", "Mine bitcoin", "Delete Windows", "A signing key is the root of trust for tokens."]],
    ['Protect signing keys above everything.', 'Detailed logs should be available to every customer.']);

  C('triangulation', 'Operation Triangulation', 'Kaspersky iPhones', '2023', 'X', 'mobile', 'Zero-click iMessage chain', ['hidden', 'dormant', 'lasers', 'spring', 'saw'],
    ["In 2023 Kaspersky found that iPhones of its own staff had been infected through an invisible iMessage attachment.",
     "The chain used four zero-day flaws, including a hidden hardware feature in Apple chips that let attackers get around memory protections.",
     "Kaspersky only noticed because it watched its phones' network traffic. Apple fixed the flaws."],
    [["How did the infection arrive?", "An invisible iMessage attachment, no tap needed", "A fake app store", "A USB cable", "A text with a link", "Zero-click exploits need no action from the victim."],
     ["How did Kaspersky notice?", "It monitored its phones' network traffic", "The phones exploded", "Apple told them", "A user complained", "Watching the network reveals what devices hide."]],
    ['Monitor network traffic from mobile devices.', 'Even phones can be silently compromised.']);

  C('midnight', 'Password Spray', 'Microsoft (Midnight Blizzard)', '2024', 'X', 'cloud', 'Password spraying to email', ['fake', 'dormant', 'hooks', 'lasers'],
    ["In January 2024 Microsoft said a Russian state group it calls Midnight Blizzard had read email of some senior leaders and security staff.",
     "They got in by password spraying, trying common passwords on many accounts, against an old test account that had no MFA.",
     "From that test account they abused an old OAuth app with high permissions to reach corporate mailboxes."],
    [["What was the first account they broke into?", "An old test account without MFA", "The CEO's phone", "A printer", "A customer's account", "Forgotten accounts are easy targets."],
     ["What is password spraying?", "Trying a few common passwords on many accounts", "Guessing one account many times", "Spraying paint", "Stealing keyboards", "It avoids lockouts by spreading attempts."]],
    ['Remove old test accounts.', 'Review apps that have broad permissions.']);

  C('xz', 'The Two-Year Con', 'xz utils', '2024', 'X', 'code', 'Backdoored open source', ['dormant', 'hidden', 'fake', 'lasers', 'crush'],
    ["For about two years a contributor called 'Jia Tan' helped maintain xz utils, a compression library in most Linux systems, earning the overworked maintainer's trust.",
     "Hidden test files planted a backdoor in versions 5.6.0 and 5.6.1 that could have let the attacker log into servers via SSH.",
     "On 29 March 2024 Microsoft engineer Andres Freund noticed SSH logins taking about half a second longer, investigated, and exposed it before it reached most stable systems."],
    [["What gave the backdoor away?", "SSH logins were about half a second slower", "A virus scanner", "The attacker confessed", "A news report", "Curiosity about a small slowdown caught it."],
     ["How did the attacker get into the project?", "By helping for two years and building trust", "By hacking GitHub", "By buying it", "By stealing a password", "Social engineering can take years in open source."]],
    ['Small anomalies can hide big attacks.', "Support maintainers so they aren't alone."]);

  C('ivanti', 'Gateway Under Siege', 'Ivanti Connect Secure', '2024', 'X', 'gov', 'Chained VPN zero-days', ['bugs', 'chase:PATCH', 'hidden', 'lasers', 'saw'],
    ["In January 2024 Ivanti disclosed two chained zero-day flaws in its Connect Secure VPN appliances, already being exploited.",
     "Attackers could run commands without logging in. Some even changed the built-in integrity checker so it would not detect them.",
     "US agency CISA ordered federal agencies to disconnect the devices and later revealed that CISA's own Ivanti systems had been breached."],
    [["What did some attackers do to the integrity checker?", "Changed it so it wouldn't detect them", "Fixed it", "Deleted the VPN", "Nothing", "Attackers who own a device can lie through its own tools."],
     ["What did CISA order federal agencies to do?", "Disconnect the Ivanti devices", "Buy more of them", "Ignore the warning", "Turn off email", "When a device can't be trusted, take it offline."]],
    ["Don't rely only on a device's own checks.", 'Edge devices are top targets.']);

  C('bybit', 'The Changed Screen', 'Bybit', '2025', 'X', 'crypto', 'Wallet interface tampering', ['fake', 'hidden', 'dormant', 'saw', 'spring'],
    ["On 21 February 2025 attackers stole about $1.5 billion in Ether from crypto exchange Bybit, the biggest crypto theft known.",
     "They had compromised a developer machine at Safe, the multi-signature wallet provider, and changed the web interface Bybit staff used to approve a routine transfer.",
     "Signers saw a normal transaction, but actually approved a change giving attackers control. The FBI attributed it to North Korea."],
    [["Why did the signers approve the theft?", "The interface showed a normal transfer but sent something else", "They were bribed", "They made a typo", "They were asleep", "If the screen lies, approval means nothing."],
     ["What check helps against this?", "Verifying the transaction details on a separate trusted device", "Signing faster", "Using more signers on the same screen", "Turning off alerts", "Independent verification breaks the single point of lies."]],
    ['Verify what you sign on an independent device.', 'Multi-signature fails if every signer sees the same lie.']);

  C('oktahar', 'The Support File', 'Okta support system', '2023', 'X', 'cloud', 'Session token theft from HAR files', ['hooks', 'hidden', 'fake', 'dormant'],
    ["In October 2023 Okta revealed that an attacker had accessed its customer support system using a stolen service account.",
     "Customers often upload HAR files, browser recordings that help debug problems, which can contain session tokens.",
     "BeyondTrust and Cloudflare spotted attackers using tokens from these files. Okta later said data on all support customers' users was taken."],
    [["What sensitive thing can a HAR file contain?", "Session tokens that let someone act as you", "Only pictures", "Nothing", "Your printer settings", "Clean HAR files before sharing them."],
     ["Who spotted the attack early?", "Okta customers BeyondTrust and Cloudflare", "A teenager", "Okta's CEO on TV", "Nobody", "Customers' own monitoring raised the alarm."]],
    ['Remove tokens from files before you share them.', 'Customers should monitor their own systems too.']);

  C('conti', 'Leaked Playbook', 'Conti leaks', '2022', 'X', 'gov', 'Ransomware group exposed', ['dormant', 'hooks', 'drops', 'chase:ISOLATE', 'crush'],
    ["After Conti declared support for Russia's invasion of Ukraine in February 2022, a Ukrainian researcher leaked tens of thousands of the gang's internal chats.",
     "They showed a business with salaries, HR, performance reviews and training guides for attacking networks.",
     "The US offered rewards up to $10 million for information on its leaders. The group soon broke apart and rebranded into smaller groups."],
    [["What did the leaked chats reveal?", "The gang ran like a company with HR and salaries", "They were hobbyists", "They had no money", "They were police", "Ransomware is organised crime run as a business."],
     ["Why did the leak happen?", "Conti publicly backed Russia's invasion of Ukraine", "A computer crashed", "They sold it", "By accident", "Taking sides turned an insider against them."]],
    ['Ransomware gangs are businesses with weak points.', 'Insider leaks hurt criminals too.']);

  C('stjude', 'Heart Device Patch', 'St. Jude Medical (Abbott)', '2016–2017', 'X', 'health', 'Medical device flaws', ['dormant', 'lasers', 'saw', 'crush'],
    ["In 2016 researchers reported that St. Jude Medical's implanted heart devices and their home monitors had security flaws.",
     "In theory, attackers nearby could drain batteries or send wrong commands. In 2017 the US FDA confirmed flaws and a firmware update.",
     "About 465,000 patients in the US were advised to get a firmware update at a doctor's visit. No attacks on patients were reported."],
    [["How were patients' devices fixed?", "A firmware update applied during a doctor's visit", "Surgery to replace all of them", "Nothing", "A phone app", "Updating a device inside a body needs medical care."],
     ["Were patients attacked?", "No attacks on patients were reported", "Thousands were", "Yes, everyone", "Only in films", "Fixing flaws before they are used is the goal."]],
    ['Medical devices need security updates too.', 'Coordinated disclosure protects patients.']);

  C('hackingteam', 'The Spy Shop Hacked', 'Hacking Team', '2015', 'X', 'gov', 'Breach of a surveillance vendor', ['hidden', 'dormant', 'fake', 'lasers'],
    ["Hacking Team was an Italian company that sold surveillance software to governments.",
     "In July 2015 a hacker leaked about 400 GB of its emails, code and client lists.",
     "The leak included unknown Flash and Windows zero-day exploits, which criminals used within days, forcing emergency patches."],
    [["What happened after its exploits leaked?", "Criminals used them within days", "Nothing", "They were deleted", "Hacking Team got richer", "Leaked exploits spread fast."],
     ["What did the leak expose about the company?", "Its clients and the tools it sold to governments", "Its lunch menu", "Nothing new", "Its holiday photos", "Surveillance vendors hold dangerous secrets."]],
    ['Exploit stockpiles are risky to everyone.', 'Even security companies get breached.']);

  C('mtgox', 'The Vanishing Coins', 'Mt. Gox', '2011–2014', 'X', 'crypto', 'Long-running exchange theft', ['dormant', 'fake', 'fall', 'saw'],
    ["Mt. Gox in Tokyo once handled most of the world's bitcoin trading.",
     "In February 2014 it stopped withdrawals and filed for bankruptcy, saying about 850,000 bitcoin were missing.",
     "Investigators later found coins had been stolen gradually over years from its hot wallet without anyone noticing. A Russian man, Alexander Vinnik, was charged in connection with laundering."],
    [["How were the coins lost?", "Stolen gradually over years without being noticed", "One big robbery", "A fire", "They melted", "Without reconciliation, small leaks add up."],
     ["What check would have caught it?", "Regularly matching wallet balances to customer records", "A faster website", "A new logo", "More marketing", "Reconciliation finds missing funds early."]],
    ['Reconcile balances often.', "Don't keep most funds in hot wallets."]);

  C('salttyphoon', 'Inside the Telecoms', 'US telecom carriers (Salt Typhoon)', '2024', 'X', 'mobile', 'Telecom espionage', ['dormant', 'hidden', 'lasers', 'crush', 'saw'],
    ["In 2024 US officials said a China-linked group called Salt Typhoon had broken into several major US telecom companies, including AT&T and Verizon.",
     "The attackers reached systems used for court-ordered wiretaps and gathered call records, and some communications, of senior political figures.",
     "Officials urged Americans to use end-to-end encrypted messaging apps."],
    [["What sensitive system did the attackers reach?", "Systems used for lawful wiretaps", "Phone shop tills", "Billboards", "Nothing", "Backdoors built for law enforcement can be used by others."],
     ["What did officials recommend?", "Using end-to-end encrypted messaging", "Turning phones off forever", "Using text messages only", "Nothing", "End-to-end encryption protects content even if the network is breached."]],
    ['Any backdoor can be found by the wrong people.', 'Use end-to-end encryption for sensitive talks.']);

  C('notpetyamaersk', 'One Server in Ghana', 'Maersk (NotPetya recovery)', '2017', 'X', 'supply', 'Recovery after a wiper', ['chase:UNPLUG', 'fall', 'drops', 'crush', 'saw'],
    ["When NotPetya hit shipping giant Maersk in June 2017, it wiped about 49,000 laptops and thousands of servers in hours.",
     "Every copy of its domain controllers, which manage logins, was wiped except one in Ghana that happened to be offline because of a power cut.",
     "Staff flew the drive to the UK, and Maersk rebuilt its IT in about ten days, at a cost of up to $300 million."],
    [["What saved Maersk's recovery?", "One domain controller in Ghana that was offline during the attack", "A ransom payment", "A backup in the cloud", "Nothing", "An accidental offline copy was the key."],
     ["What does this teach about backups?", "Keep offline copies of critical systems", "Backups are pointless", "Keep backups on the same network", "Only back up email", "Wipers destroy everything they can reach."]],
    ['Keep offline backups of identity systems.', 'Practise rebuilding from scratch.']);
})();
