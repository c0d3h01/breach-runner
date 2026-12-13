// Breach Runner: more real-world case studies (part 1: Easy and Medium).
// Each entry: id, title, org, year, tier (E/M/A/X), theme, attack, mechanics, brief, questions [q, right, wrong x3, why], lessons.
// Level layouts are generated from the mechanics list in levelgen.js.
(function () {
  const X = (window.MORE_CASES = window.MORE_CASES || []);
  const C = (id, title, org, year, tier, theme, attack, mech, brief, qs, lessons) => X.push({ id, title, org, year, tier, theme, attack, mech, brief, qs, lessons });

  // ---------------- EASY ----------------
  C('morris', 'The First Worm', 'The early internet', '1988', 'E', 'retro', 'Self-copying worm', ['bugs', 'gap', 'steps'],
    ["On 2 November 1988, Cornell student Robert Tappan Morris released a program that copied itself between computers on the early internet.",
     "A bug made it reinfect machines that already had it, so about 6,000 computers, roughly a tenth of the internet then, slowed to a crawl.",
     "Morris became the first person convicted under the US Computer Fraud and Abuse Act, and the attack led to the first computer emergency response team, CERT/CC."],
    [["Why did the Morris worm do so much damage?", "A bug made it copy itself onto the same machines again and again", "It deleted everyone's files on purpose", "It stole bank passwords", "It locked disks for a ransom", "It wasn't built to destroy anything, but the copying flooded machines until they stopped working."],
     ["What lasting change came out of the Morris worm?", "The first computer emergency response team, CERT/CC", "The first antivirus product", "The invention of passwords", "A ban on email", "CERT/CC was set up so defenders could share warnings and coordinate the response to attacks."]],
    ['Code that copies itself can spread far beyond what its author expected.', 'Shared response teams help everyone recover faster.']);

  C('melissa', 'The Macro Party', 'Melissa virus', '1999', 'E', 'retro', 'Email macro virus', ['hooks', 'gap', 'spikes'],
    ["In March 1999 a Word document called list.doc spread by email with the subject 'Important Message From' a friend's name.",
     "When opened, a hidden macro mailed the file to the first 50 people in the victim's Outlook address book.",
     "Mail servers at large companies jammed and had to shut down. Damage was put at about $80 million, and its author, David L. Smith, went to prison."],
    [["How did Melissa spread so fast?", "A macro in a Word file mailed itself to 50 contacts", "It guessed people's email passwords", "It spread through Wi-Fi networks", "It hid inside music downloads", "Every infected person unknowingly sent it to 50 more people, many of whom trusted the sender."],
     ["Which setting blocks this kind of attack?", "Turning off macros in documents from the internet", "Using a bigger mailbox", "Changing your email address", "Turning off spell check", "Office now blocks macros in files from the internet by default because of attacks like this."]],
    ['A message from a friend can still be dangerous.', 'Block macros in documents you did not expect.']);

  C('iloveyou', 'The Love Letter', 'ILOVEYOU worm', '2000', 'E', 'retro', 'Email worm', ['hooks', 'fake', 'gap'],
    ["On 4 May 2000 emails titled ILOVEYOU arrived with an attachment called LOVE-LETTER-FOR-YOU.TXT.vbs.",
     "Windows hid the real .vbs ending, so the file looked like harmless text. Opening it overwrote files and mailed the worm to every contact.",
     "Tens of millions of computers were hit within days. The authors in the Philippines were not charged because no law there covered it yet, so the country passed one."],
    [["Why did people think the attachment was safe?", "Windows hid the real .vbs ending, so it looked like a .txt file", "It came from an antivirus company", "It was a picture", "It asked for a password first", "Hidden file extensions let a script pass as a text file. Showing file extensions helps spot this."],
     ["Why weren't the authors punished?", "The Philippines had no law against writing malware yet", "Nobody found out who they were", "They paid everyone back", "The worm did no damage", "Laws often lag behind technology. The Philippines passed its E-Commerce Act shortly after."]],
    ['Turn on file extensions so you can see what a file really is.', 'Unexpected attachments are suspicious, even sweet ones.']);

  C('mydoom', 'Mail Delivery Failed', 'Mydoom', '2004', 'E', 'retro', 'Email worm', ['hooks', 'drops', 'gap'],
    ["In January 2004 Mydoom became the fastest-spreading email worm seen up to that time.",
     "It arrived looking like a bounced-mail error message, with the 'original message' in an attachment.",
     "Infected computers opened a backdoor and were used to flood the website of the SCO Group with traffic."],
    [["How did Mydoom trick people?", "It looked like a mail delivery error message", "It pretended to be a bank statement", "It came as a text message", "It was hidden in a game", "People opened the attachment to see which of their emails had failed."],
     ["What did infected computers attack?", "The SCO Group's website, with a flood of traffic", "Hospital computers", "Online games", "Traffic lights", "Thousands of infected computers together made a distributed denial of service attack."]],
    ['System-looking messages can be fakes too.', 'Infected home computers can be used to attack others.']);

  C('rockyou', 'The Password List', 'RockYou', '2009', 'E', 'linkedin', 'Plain-text passwords', ['fake', 'spikes', 'steps'],
    ["In December 2009 an attacker used an old SQL injection flaw to get into RockYou, a maker of social media apps.",
     "RockYou had stored about 32 million passwords in plain text, so all of them were readable at once.",
     "The most common password was 123456, used by about 290,000 people. The list is still used today to crack passwords."],
    [["What was RockYou's biggest mistake?", "Storing passwords in plain text", "Using too many servers", "Letting people pick usernames", "Having a mobile app", "Passwords should be stored as slow, salted hashes so a stolen database doesn't reveal them."],
     ["Why do attackers still use the RockYou list?", "It shows the real passwords people choose, so they're tried first", "It contains bank card numbers", "It has a master key", "It is a list of open servers", "People pick similar passwords, so a list of real ones is a powerful guessing tool."]],
    ['Never store passwords in plain text.', 'Avoid common passwords like 123456.']);

  C('adobe', 'Hints in the Open', 'Adobe', '2013', 'E', 'linkedin', 'Weakly protected passwords', ['fake', 'gap', 'steps'],
    ["In 2013 attackers took a database of about 153 million Adobe user records, plus source code for some Adobe products.",
     "Passwords were encrypted the same way every time instead of being hashed with a salt, so identical passwords looked identical.",
     "Users' password hints were stored right beside them, which made many passwords easy to guess."],
    [["Why were the Adobe passwords easy to work out?", "Same passwords looked the same, and hints were stored beside them", "They were written on a website", "They were all 123456", "Adobe emailed them out", "If thousands of users share one encrypted value and one hint says 'one to six', everyone with that value is exposed."],
     ["How should passwords be stored?", "With a slow, salted hash like bcrypt", "In a spreadsheet", "Encrypted the same way every time", "Next to the username in plain text", "A salt makes every stored value unique, and a slow hash makes guessing expensive."]],
    ['Hash passwords with a salt.', 'Password hints help attackers too.']);

  C('psn', 'Network Offline', 'Sony PlayStation Network', '2011', 'E', 'gov', 'Network intrusion', ['bugs', 'lasers', 'gap'],
    ["In April 2011 intruders got into Sony's PlayStation Network and reached details of about 77 million accounts.",
     "Sony took the whole network offline for about 23 days while it rebuilt its security.",
     "The UK's data regulator later fined Sony, saying the attack could have been prevented if its software had been kept up to date."],
    [["What did Sony do once it found the intrusion?", "Took the whole network offline for about three weeks", "Ignored it", "Paid the hackers", "Deleted all accounts", "Shutting down stopped the attack but cost millions of players their service."],
     ["Why did the UK regulator fine Sony?", "Its servers ran software it should have updated", "It had too many users", "It sold games too cheaply", "It used British servers", "Out-of-date software is one of the most common ways in."]],
    ['Keep software up to date.', 'A breach can take a whole service offline.']);

  C('zoombomb', 'Uninvited Guests', 'Zoom', '2020', 'E', 'cloud', 'Meeting hijacking', ['hooks', 'drops', 'gap'],
    ["When lockdowns began in March 2020, millions of classes and meetings moved to Zoom.",
     "Strangers joined meetings by finding links posted publicly or by guessing meeting IDs, then shouted, shared offensive images or disrupted classes.",
     "In April 2020 Zoom turned on meeting passcodes and waiting rooms by default."],
    [["How did intruders get into meetings?", "Meeting links and IDs were posted publicly or guessed", "They hacked Zoom's servers", "They broke the encryption", "They stole laptops", "A meeting with no passcode is open to anyone who finds the link."],
     ["What fix did Zoom turn on by default?", "Meeting passcodes and waiting rooms", "Longer meeting names", "Video filters", "Shorter meetings", "Secure defaults protect people who never change their settings."]],
    ["Don't post meeting links in public.", 'Secure settings should be the default.']);

  C('dorsey', "The CEO's Phone Number", 'Twitter (Jack Dorsey)', '2019', 'E', 'twitter', 'SIM swap', ['hooks', 'fake', 'ledge'],
    ["On 30 August 2019 Twitter's own CEO, Jack Dorsey, had his account post offensive tweets.",
     "Attackers had his phone number moved onto their own SIM card through his mobile carrier.",
     "They used Twitter's old 'tweet by text message' feature, which trusted the phone number. Twitter switched that feature off."],
    [["How did attackers post from his account?", "They moved his phone number to their SIM and tweeted by text", "They guessed his password", "They broke into Twitter's office", "They used a virus on his laptop", "Whoever controls a phone number can receive its texts and codes."],
     ["Which second factor is safer than text messages?", "An authenticator app or a security key", "A second password", "Your birthday", "A security question", "Codes sent by text can be stolen with a SIM swap. Apps and keys are tied to your device."]],
    ['A phone number is not a strong identity.', 'Use an app or a security key for two-factor sign-in.']);

  C('podesta', 'Someone Has Your Password', 'Clinton campaign (John Podesta)', '2016', 'E', 'gov', 'Phishing', ['hooks', 'gap', 'ledge'],
    ["In March 2016 John Podesta, chair of Hillary Clinton's campaign, got an email warning that someone had his Gmail password.",
     "An aide asked IT, who replied that it was 'a legitimate email'. He later said he meant to write 'illegitimate'.",
     "The link led to a fake sign-in page, and years of his emails were later published."],
    [["What went wrong?", "A reply called the phishing email legitimate", "Gmail was hacked", "His laptop was stolen", "He posted his password online", "One wrong word in a hurried reply sent him to the fake page."],
     ["What's the safest way to act on a 'change your password' email?", "Go to the site yourself, not through the email's link", "Click the link quickly", "Reply with your password", "Forward it to friends", "Typing the address yourself means a fake link can't send you to a fake page."]],
    ['Check warnings by going to the site yourself.', 'Security advice needs to be clear and exact.']);

  C('gdocsworm', 'Not Really Google Docs', 'Google Docs phishing', '2017', 'E', 'cloud', 'Fake app permissions', ['hooks', 'drops', 'steps'],
    ["On 3 May 2017 people received emails inviting them to open a shared Google Doc.",
     "Clicking took them to Google's real sign-in screen, where an app named 'Google Docs' asked to read and send their email. It was a fake app.",
     "Once allowed, it mailed itself to all their contacts. Google shut it down within about an hour."],
    [["What did victims hand over?", "Permission for a fake app to read and send their email", "Their credit card", "Their phone", "Their password, typed into a fake page", "No password was stolen: the app was simply allowed access."],
     ["What should you check before clicking Allow?", "Which app is asking and what it wants to do", "The colour of the button", "The time of day", "Your internet speed", "An app's name can be faked. Check the developer and the permissions it asks for."]],
    ['Read permission screens carefully.', 'An app name proves nothing.']);

  C('becquanta', 'The Fake Supplier', 'Google and Facebook', '2013–2015', 'E', 'bank', 'Invoice fraud', ['fake', 'fall', 'gap'],
    ["A Lithuanian man, Evaldas Rimasauskas, pretended to be Quanta Computer, a real supplier to Google and Facebook.",
     "He sent fake invoices and forged documents to their finance staff, with payment details for bank accounts he controlled.",
     "Over two years the companies wired him about $121 million. He was caught and sentenced to five years in prison."],
    [["What made the trick work?", "Fake invoices from a supplier the companies really used", "A virus on their computers", "A stolen bank card", "A hacked website", "The supplier was real, so the invoices didn't look strange."],
     ["What's the best defence?", "Confirm new payment details by calling a known contact", "Pay invoices faster", "Use bigger bank accounts", "Email the sender back", "A call to a number you already have checks the request without trusting the email."]],
    ['Check changes to payment details by phone.', 'Even giant companies can be tricked by paperwork.']);

  C('reddit', 'The Fake Intranet', 'Reddit', '2023', 'E', 'cloud', 'Credential phishing', ['hooks', 'lasers', 'gap'],
    ["In February 2023 attackers sent Reddit staff messages pointing to a website that copied Reddit's internal sign-in page.",
     "One employee entered their password and two-factor code, and the attackers used them to reach internal documents and code.",
     "The employee reported it themselves right away, so Reddit cut off the access quickly."],
    [["What limited the damage?", "The employee reported it right away", "The attackers gave up", "Reddit had no data", "A judge stopped it", "Fast, blame-free reporting lets security teams act within minutes."],
     ["Which kind of sign-in resists this attack?", "Security keys that check the website's real address", "Text message codes", "Longer passwords", "Security questions", "A security key won't work on a look-alike site, so a fake page gets nothing."]],
    ['Make it easy and safe to report mistakes.', 'Phishing-resistant keys beat codes.']);

  C('twilio', 'The Same Text, Two Endings', 'Twilio and Cloudflare', '2022', 'E', 'cloud', 'SMS phishing', ['hooks', 'drops', 'fake'],
    ["In August 2022 staff at many companies got text messages saying their password had expired, with a link to a fake sign-in page.",
     "At Twilio some staff entered their details, and attackers reached customer data.",
     "Cloudflare staff got the same texts and three typed in their passwords, but Cloudflare used hardware security keys, so the attack failed."],
    [["Why did Cloudflare stay safe?", "Its staff used hardware security keys", "Nobody clicked the link", "It has no employees", "It blocked all texts", "Even with the passwords, the attackers couldn't pass the key check."],
     ["What lure did the texts use?", "A password that had 'expired' or a changed schedule", "A prize", "A parcel delivery", "A job offer", "Urgent work-related messages push people to act without thinking."]],
    ['Security keys stop stolen passwords from being enough.', 'Texts can phish too.']);

  C('dropbox', 'One Reused Password', 'Dropbox', '2012', 'E', 'cloud', 'Password reuse', ['fake', 'steps', 'gap'],
    ["In 2012 an attacker signed in to a Dropbox employee's account with a password the employee had also used on another website that was breached.",
     "Inside was a project document with user email addresses.",
     "In 2016 it came out that about 68 million Dropbox user credentials had been taken in the same incident."],
    [["How did the attacker get in?", "An employee reused a password leaked from another site", "They broke Dropbox's encryption", "They bribed a guard", "They used a virus", "A password leaked anywhere can unlock every account where it was reused."],
     ["What prevents this?", "A unique password for every account, kept in a password manager", "Changing your username", "Using the same strong password everywhere", "Writing passwords on paper at work", "Unique passwords keep one breach from spreading to other accounts."]],
    ['Never reuse passwords.', 'Staff accounts need two-factor sign-in.']);

  C('yahoo', 'Three Billion Accounts', 'Yahoo', '2013', 'E', 'cloud', 'Mass account theft', ['bugs', 'fake', 'gap'],
    ["In 2016 and 2017 Yahoo revealed that a 2013 attack had reached all 3 billion of its user accounts, including security questions.",
     "It also reported a separate 2014 breach of 500 million accounts that it blamed on a state-sponsored attacker.",
     "Verizon, which was buying Yahoo, cut $350 million from the price."],
    [["How did the breach affect Yahoo's sale?", "Verizon paid $350 million less", "The sale got bigger", "Nothing changed", "Yahoo bought Verizon", "Security failures have a real price, even years later."],
     ["Why were stolen security questions a problem?", "People reuse the same answers, and you can't easily change your mother's name", "They are too long", "They contain credit cards", "They expire", "Answers to security questions are facts about you, so they can be reused against other accounts."]],
    ['Breaches should be found and reported quickly.', 'Security questions are weak protection.']);

  C('ashley', 'Paid to Forget', 'Ashley Madison', '2015', 'E', 'mobile', 'Data leak and extortion', ['fake', 'hidden', 'gap'],
    ["In July 2015 a group calling itself the Impact Team stole data about roughly 32 million users of the dating site Ashley Madison and later leaked it.",
     "The site had charged users a fee to fully delete their profiles, but the data was not completely removed.",
     "Most passwords used strong bcrypt hashing, but a weaker MD5 copy of login data let researchers crack about 11 million of them."],
    [["Which promise turned out to be false?", "The paid 'full delete' didn't remove everything", "Free membership", "Faster servers", "Ad-free pages", "Deleted data that still exists can still leak."],
     ["How were millions of passwords cracked despite bcrypt?", "A weaker MD5 copy of login data was stored too", "bcrypt is easy to break", "Passwords were in the hints", "Users posted them online", "One weak copy undoes a strong one."]],
    ['Deleting data must really delete it.', 'Your weakest copy of a secret decides its safety.']);

  C('mongodb', 'Open Databases', 'MongoDB ransom wave', '2017', 'E', 'cloud', 'Exposed databases', ['drops', 'gap', 'spikes'],
    ["In January 2017 attackers scanned the internet for MongoDB databases that had no password set.",
     "They copied or deleted the data and left a ransom note asking for bitcoin. Around 27,000 databases were hit.",
     "Many owners who paid got nothing back, because the attackers had never kept copies."],
    [["What made these databases easy targets?", "They were on the internet with no password", "They were too big", "They used old hardware", "They were in the cloud", "A database facing the internet without authentication is open to anyone."],
     ["Why didn't paying help many victims?", "The attackers had deleted the data without keeping copies", "Bitcoin was too slow", "The banks refused", "The data was encrypted twice", "Backups you control are the only reliable way back."]],
    ['Never expose a database without a password.', 'Keep your own backups.']);

  C('firstam', 'Change One Number', 'First American Financial', '2019', 'E', 'bank', 'Broken access control', ['fake', 'steps', 'ledge'],
    ["In May 2019 a journalist revealed that First American, a large US title insurance company, exposed about 885 million documents going back to 2003.",
     "Anyone with a link to one document could change a number in the web address and see other customers' files, with no sign-in.",
     "The files included bank account details and social security numbers. Regulators later fined the company."],
    [["What was the flaw?", "Changing a number in the link showed other people's files", "A stolen laptop", "A virus", "A weak Wi-Fi password", "The site never checked whether the visitor was allowed to see each file."],
     ["What is this kind of bug called?", "Broken access control", "A denial of service", "Phishing", "A zero-day", "Every request for private data must check who is asking."]],
    ['Check permission on every request.', 'Hard-to-guess links are not protection.']);

  C('fbtoken', 'View As', 'Facebook', '2018', 'E', 'mobile', 'Token theft', ['lasers', 'hooks', 'gap'],
    ["In September 2018 Facebook found that attackers had chained three bugs in its 'View As' feature.",
     "The bugs let them steal access tokens, the digital keys that keep people signed in, for other users.",
     "Facebook signed about 90 million people out to reset their tokens, and said data of about 29 million accounts was taken."],
    [["What did the attackers steal?", "Access tokens that keep people signed in", "Credit cards", "Passwords in plain text", "Photos from phones", "A token works like a password while it is valid."],
     ["What did Facebook do to cut off access?", "Signed about 90 million people out to reset tokens", "Shut down for a year", "Deleted all photos", "Changed its name", "Resetting tokens makes stolen ones useless."]],
    ['Session tokens are as valuable as passwords.', 'Features that act as someone else need extra care.']);

  C('tmobile', 'The Open Router', 'T-Mobile', '2021', 'E', 'mobile', 'Exposed device', ['bugs', 'lasers', 'steps'],
    ["In August 2021 a young attacker said he found an unprotected T-Mobile router exposed to the internet.",
     "From there he reached systems holding data on more than 76 million people, including names, birth dates and social security numbers.",
     "T-Mobile later agreed to pay $350 million to settle customer lawsuits."],
    [["How did the attacker say he got in?", "Through a router left open to the internet", "By phishing the CEO", "Through a store", "By hacking a satellite", "Forgotten internet-facing devices are an easy door."],
     ["What helps find exposures like this first?", "Regularly scanning your own internet-facing systems", "Turning off email", "Hiring more lawyers", "Adding more routers", "If you look at yourself the way attackers do, you can close doors first."]],
    ['Know everything you expose to the internet.', 'Old test systems still need security.']);

  C('optus', 'The Open API', 'Optus', '2022', 'E', 'mobile', 'Unauthenticated API', ['hooks', 'fake', 'gap'],
    ["In September 2022 Australian telecom Optus revealed that data on about 9.8 million customers had been taken.",
     "Reports said an internet-facing API answered requests for customer records without asking for any login.",
     "The attacker briefly demanded a ransom and leaked some records, then withdrew. Many customers had to replace passports and licences."],
    [["What was reported as the weak point?", "An API that returned data without a login", "A stolen password", "A fake website", "A broken firewall", "Every API that serves private data needs authentication."],
     ["Why did customers have to replace documents?", "Passport and licence numbers were in the stolen data", "Their phones broke", "The cards expired", "Optus asked for new photos", "Stolen ID numbers can be used for fraud, so they had to be replaced."]],
    ['Every API needs authentication.', 'Keep only the ID data you really need.']);

  C('hollywood', 'Pay to Heal', 'Hollywood Presbyterian Medical Center', '2016', 'E', 'health', 'Ransomware', ['drops', 'fall', 'gap'],
    ["In February 2016 ransomware locked computer systems at Hollywood Presbyterian Medical Center in Los Angeles.",
     "Staff went back to paper and fax machines for about ten days.",
     "The hospital paid 40 bitcoin, about $17,000, to get a key to unlock its files."],
    [["What did the hospital decide?", "To pay about $17,000 in bitcoin", "To close forever", "To ignore it", "To buy new computers", "It said paying was the quickest way to restore care."],
     ["Why are hospitals targeted so often?", "They can't wait, so they're more likely to pay", "They have no computers", "They store gold", "They never use passwords", "When lives depend on systems, pressure to pay is high."]],
    ['Have a paper fallback for critical work.', 'Offline backups reduce pressure to pay.']);

  C('teslainsider', 'The Million-Dollar Offer', 'Tesla', '2020', 'E', 'ics', 'Insider bribe', ['hooks', 'dormant', 'gap'],
    ["In 2020 a Russian man, Egor Kriuchkov, offered a Tesla employee at the Nevada Gigafactory $1 million to install malware on the company network.",
     "The plan was to steal data and demand a ransom.",
     "The employee told Tesla, which worked with the FBI. Kriuchkov was arrested and later sentenced."],
    [["What stopped the attack?", "The employee reported the bribe", "Antivirus caught it", "The factory was closed", "The malware didn't work", "People who report suspicious approaches are a strong defence."],
     ["What is this kind of threat called?", "An insider threat", "A DDoS", "A worm", "A zero-day", "Attackers sometimes recruit people who already have access."]],
    ['Make it easy to report bribes and strange offers.', 'Insiders can be targets for attackers.']);

  C('dna23', 'Relatives Revealed', '23andMe', '2023', 'E', 'health', 'Credential stuffing', ['fake', 'drops', 'gap'],
    ["In 2023 attackers logged in to about 14,000 23andMe accounts using passwords leaked from other websites.",
     "Through the 'DNA Relatives' sharing feature, those accounts could see information about millions of relatives, about 6.9 million people in all.",
     "The data was offered for sale online. The company filed for bankruptcy in 2025."],
    [["How did 14,000 accounts expose 6.9 million people?", "A sharing feature showed data about linked relatives", "The attackers hacked the labs", "Everyone used one password", "The website was offline", "A feature that connects users multiplies the damage of each account break-in."],
     ["What is credential stuffing?", "Trying passwords leaked from one site on another", "Guessing birthdays", "Stuffing envelopes", "Breaking encryption", "It works because people reuse passwords."]],
    ['Unique passwords stop credential stuffing.', 'Sharing features widen the blast radius.']);

  C('robinhood', 'The Support Call', 'Robinhood', '2021', 'E', 'bank', 'Phone social engineering', ['hooks', 'ledge', 'gap'],
    ["In November 2021 an attacker phoned a Robinhood customer support employee and talked them into giving access to support systems.",
     "The attacker got about 5 million email addresses and about 2 million full names, plus more detail on a few thousand people.",
     "They then demanded payment. Robinhood reported the incident."],
    [["How did the attacker get in?", "By talking a support employee into giving access over the phone", "Through a broken firewall", "By hacking the stock market", "By stealing a server", "Voice calls can be as dangerous as phishing emails."],
     ["What reduces this risk?", "Verification steps for staff that callers can't talk their way around", "Fewer phone lines", "Longer hold music", "More support staff", "Clear procedures protect staff from pressure."]],
    ['Support staff are a target.', 'Give staff only the access they need.']);

  C('twitch', 'The Big Leak', 'Twitch', '2021', 'E', 'mobile', 'Misconfiguration', ['fake', 'lasers', 'gap'],
    ["In October 2021 someone posted about 125 GB of Twitch data online.",
     "It included the site's source code and details of how much creators had been paid.",
     "Twitch said the cause was an error in a server configuration change that let an outsider reach the data."],
    [["What did Twitch say caused the leak?", "An error in a server configuration change", "A stolen phone", "A broken cable", "A bad password from a streamer", "One wrong setting can expose a huge amount of data."],
     ["What kind of data was leaked?", "Source code and creator payout details", "Only usernames", "Nothing important", "Credit card numbers only", "Both code and business data were exposed."]],
    ['Review configuration changes carefully.', 'Leaked code helps future attackers.']);

  C('verkada', 'Watching the Watchers', 'Verkada', '2021', 'E', 'ics', 'Exposed admin account', ['lasers', 'hooks', 'dormant'],
    ["In March 2021 a hacking group found a 'super admin' username and password for security camera company Verkada exposed on the internet.",
     "With it they could view about 150,000 cameras in places like hospitals, schools, prisons and factories.",
     "The account had access to every customer's cameras at once."],
    [["How did the hackers get in?", "Admin login details were exposed on the internet", "They broke into a factory", "They bribed a guard", "They hacked a satellite", "Credentials left in public places are found quickly."],
     ["What made the damage so large?", "One account could see every customer's cameras", "The cameras were cheap", "The videos were short", "The hackers were fast typists", "Powerful accounts should be rare and tightly guarded."]],
    ['Limit how much one account can reach.', 'Never leave credentials where anyone can find them.']);

  C('airindia', "The Supplier's Breach", 'Air India (SITA)', '2021', 'E', 'cloud', 'Third-party breach', ['fall', 'gap', 'bugs'],
    ["In 2021 Air India said data on about 4.5 million passengers had leaked.",
     "The attack hit SITA, the company that ran the passenger service system for Air India and other airlines.",
     "The data covered about ten years and included passport details and some card data."],
    [["Where did the breach happen?", "At SITA, Air India's IT supplier", "At an airport counter", "On a plane", "At a travel agent", "Your data is only as safe as the companies that handle it for you."],
     ["How long a period did the leaked data cover?", "About ten years", "One day", "One week", "Only the future", "Keeping data for years means a breach exposes years of customers."]],
    ['Check how suppliers protect your data.', 'Old data still leaks.']);

  C('sbiquick', 'The Server Without a Lock', 'State Bank of India', '2019', 'E', 'bank', 'Exposed server', ['fake', 'gap', 'spikes'],
    ["In January 2019 a security researcher found an SBI server with no password protection.",
     "It stored text messages from the bank's SBI Quick service, which sends balances and transaction alerts.",
     "Anyone who found it could read messages with phone numbers and balances. SBI secured it after it was reported."],
    [["What was wrong with the server?", "It had no password protection", "It was too old", "It was on fire", "It was too slow", "An open server can be found by anyone scanning the internet."],
     ["Why does leaked SMS data matter?", "Phone numbers plus balances help scammers make convincing calls", "It doesn't matter at all", "It makes phones slower", "It changes your PIN", "Real details make a fake call from 'the bank' believable."]],
    ['Every server needs access control.', "Be wary of callers who know your details: they could still be scammers."]);

  // ---------------- MEDIUM ----------------
  C('codered', 'Hacked By Chinese!', 'Code Red worm', '2001', 'M', 'retro', 'Web server worm', ['chase:PATCH', 'gap', 'spikes'],
    ["In July 2001 the Code Red worm attacked Microsoft IIS web servers through a buffer overflow flaw.",
     "Microsoft had released a patch a month earlier. On 19 July about 359,000 servers were infected in under 14 hours, many showing 'Hacked By Chinese!'.",
     "The worm was set to flood whitehouse.gov with traffic, so the White House moved its website to a new address."],
    [["What would have stopped Code Red?", "Installing the patch Microsoft released a month earlier", "Turning off the monitor", "Using a longer domain name", "Blocking email", "Most worms use flaws that already have fixes."],
     ["How did the White House avoid the flood?", "It moved the website to a different IP address", "It paid the attackers", "It unplugged the internet", "It blocked China", "The worm aimed at a fixed address, so moving made the attack miss."]],
    ['Patch internet-facing servers fast.', 'Worms spread in hours, not days.']);

  C('slammer', 'Ten Minutes', 'SQL Slammer', '2003', 'M', 'retro', 'Network worm', ['chase:PATCH', 'drops', 'gap'],
    ["On 25 January 2003 SQL Slammer infected Microsoft SQL Server systems with a single network packet just 376 bytes long.",
     "It doubled about every 8.5 seconds and infected about 75,000 machines within ten minutes, slowing large parts of the internet. Some bank ATMs stopped working.",
     "A patch had been available for six months."],
    [["What made Slammer spread so fast?", "Its whole attack fit in one small network packet", "It used email", "It waited for users to click", "It was very large", "No connection setup was needed, so it sprayed packets at random addresses."],
     ["How long had the fix been available?", "About six months", "One day", "There was no fix", "Ten years", "Unpatched servers turned an old bug into a global incident."]],
    ['Patch even systems you rarely think about.', "Don't expose database ports to the internet."]);

  C('blaster', 'Billy Gates', 'Blaster worm', '2003', 'M', 'retro', 'Network worm', ['chase:PATCH', 'bugs', 'steps'],
    ["In August 2003 the Blaster worm spread through a flaw in Windows' RPC service, causing computers to show a countdown and restart.",
     "It carried a message to Bill Gates asking why he made this possible and telling him to fix his software.",
     "It was set to flood windowsupdate.com, so Microsoft took that web address offline and avoided the attack."],
    [["How did Microsoft avoid the planned flood?", "It shut down the web address the worm targeted", "It paid the author", "It turned off Windows", "It blocked all users", "The worm aimed at one name, so removing it made the attack pointless."],
     ["How did Blaster reach computers?", "Through a flaw in a Windows network service", "Through a USB stick only", "By phone call", "By fax", "It needed no clicks, just a reachable unpatched computer."]],
    ['Firewalls block worms from unused services.', 'Turn on automatic updates.']);

  C('conficker', 'The Domain Race', 'Conficker', '2008', 'M', 'retro', 'Botnet worm', ['dormant', 'hooks', 'drops'],
    ["Conficker appeared in late 2008, spreading through a Windows flaw, weak passwords and USB drives, and infected millions of computers.",
     "Each day it generated a long list of web domains it would contact for orders, later up to 50,000 a day.",
     "A group of companies and researchers, the Conficker Working Group, registered or blocked those domains before the attackers could."],
    [["How did defenders fight Conficker?", "By registering the domains it would call before the attackers could", "By paying the authors", "By deleting the internet", "By banning USB sticks worldwide", "If the bots can't reach their orders, they can't be used."],
     ["Which ways did Conficker use to spread?", "A Windows flaw, weak passwords and USB drives", "Only email", "Only phone calls", "Only printers", "Using several ways in made it hard to stop."]],
    ['Patch, use strong passwords and limit USB autorun.', 'Defenders working together can beat a botnet.']);

  C('sonyrootkit', 'The Music CD That Hid', 'Sony BMG', '2005', 'M', 'retro', 'Rootkit in copy protection', ['dormant', 'fake', 'gap'],
    ["In 2005 researcher Mark Russinovich found that some Sony BMG music CDs quietly installed copy-protection software on Windows computers.",
     "The software hid itself like a rootkit, and other malware could use its hiding trick.",
     "Sony recalled the CDs and faced lawsuits."],
    [["Why was the hidden software dangerous?", "Other malware could hide using the same trick", "It played music too loud", "It used too much ink", "It changed the language", "Hiding software opens a hiding place for attackers too."],
     ["What did Sony have to do?", "Recall the CDs and face lawsuits", "Nothing", "Sell more CDs", "Buy Microsoft", "Secretly installing software damaged trust."]],
    ['Software should never hide itself from its owner.', 'Copy protection can create security holes.']);

  C('tjx', 'Weak Wi-Fi', 'TJX', '2007', 'M', 'target', 'Wireless break-in', ['lasers', 'fall', 'bugs'],
    ["A gang led by Albert Gonzalez broke into TJX, owner of TJ Maxx and Marshalls, starting from a store's wireless network in Minnesota.",
     "The store's Wi-Fi used old WEP encryption, which could be broken quickly.",
     "They stole data on at least 45.7 million payment cards. Gonzalez was later sentenced to 20 years."],
    [["How did the gang first get in?", "Through a store's Wi-Fi with weak WEP encryption", "By robbing a store", "By phishing customers", "Through the CEO's email", "Old wireless security can be cracked from the car park."],
     ["What happened to the gang leader?", "He was sentenced to 20 years in prison", "He became a CEO", "He was never found", "He was paid a reward", "Gonzalez was also behind other big card breaches."]],
    ['Retire old encryption.', 'A single store can be the way into a whole company.']);

  C('heartland', 'Cards in Transit', 'Heartland Payment Systems', '2008', 'M', 'bank', 'SQL injection and sniffers', ['bugs', 'lasers', 'steps'],
    ["Attackers used SQL injection on a web form to get into Heartland, a large US card payment processor.",
     "They installed sniffer software that captured card data while it moved through the network.",
     "About 130 million cards were affected, one of the largest card breaches ever."],
    [["How did attackers first get in?", "With SQL injection on a web form", "Through a store's Wi-Fi", "By stealing a laptop", "By guessing a PIN", "Unchecked input let them run their own database commands."],
     ["What would have made the sniffers useless?", "Encrypting card data end to end", "Faster networks", "Bigger screens", "Fewer customers", "Data that's encrypted the whole way can't be read in transit."]],
    ['Check all web input.', 'Encrypt sensitive data the whole way.']);

  C('homedepot', 'Self-Checkout', 'Home Depot', '2014', 'M', 'target', 'Vendor credentials', ['bugs', 'fall', 'gap'],
    ["In 2014 attackers used a third-party vendor's username and password to get into Home Depot's network.",
     "They put custom malware on self-checkout terminals in stores.",
     "About 56 million payment cards and 53 million email addresses were taken."],
    [["What was the way in?", "A vendor's stolen login details", "A customer's phone", "A store robbery", "A fake website", "Like Target a year earlier, the door was a supplier."],
     ["Where was the malware placed?", "On self-checkout terminals", "On TVs for sale", "On delivery trucks", "On customers' laptops", "Card readers are a prime target because cards pass through them."]],
    ['Protect and limit vendor access.', 'Card terminals need monitoring.']);

  C('ebay', 'Change Your Password', 'eBay', '2014', 'M', 'mobile', 'Employee credential theft', ['hooks', 'steps', 'gap'],
    ["In early 2014 attackers got the login details of a small number of eBay employees.",
     "They used them to reach a database of about 145 million users, with names, addresses and encrypted passwords.",
     "eBay asked every user to change their password."],
    [["How did attackers reach the database?", "With a few employees' login details", "By breaking into a warehouse", "Through PayPal's satellite", "By guessing user passwords one by one", "Staff accounts can open the door to all customer data."],
     ["What did eBay ask users to do?", "Change their passwords", "Close their accounts", "Buy more items", "Nothing", "A reset protects users even if encrypted passwords are later cracked."]],
    ['Staff accounts need strong protection.', 'Reset passwords after a breach.']);

  C('jpmorgan', 'The Missing Upgrade', 'JPMorgan Chase', '2014', 'M', 'bank', 'Unprotected server', ['lasers', 'gap', 'ledge'],
    ["In 2014 attackers got into JPMorgan Chase, the largest bank in the US.",
     "Contact details for about 76 million households and 7 million small businesses were taken.",
     "Reports said one server had never been upgraded to require two-factor sign-in, which let the attackers in with stolen credentials."],
    [["What was reported as the weak point?", "One server that missed the two-factor upgrade", "A bank robbery", "A broken ATM", "A fake website", "Security is only as strong as the one system you forgot."],
     ["What kind of data was taken?", "Contact details like names, addresses and phone numbers", "Gold bars", "Nothing", "Only passwords", "Contact data is useful for phishing customers later."]],
    ['Apply security upgrades to every system.', 'Keep an inventory so nothing is missed.']);

  C('anthem', 'One Phishing Email', 'Anthem', '2015', 'M', 'health', 'Phishing to data theft', ['hooks', 'drops', 'dormant'],
    ["In 2015 US health insurer Anthem revealed that attackers had taken records on about 78.8 million people.",
     "It began with phishing emails that tricked at least one employee at a subsidiary into opening a malicious file.",
     "Anthem later paid a $115 million settlement to people affected."],
    [["How did the attack begin?", "A phishing email to an employee", "A broken door", "A fake doctor", "A stolen ambulance", "One opened email can lead to millions of records."],
     ["What did the stolen records include?", "Names, birth dates and social security numbers", "Only usernames", "Only emails", "Nothing personal", "Identity data like this can't simply be changed."]],
    ['Train staff and filter email.', 'Separate systems so one click cannot reach everything.']);

  C('opm', 'Fingerprints Forever', 'US Office of Personnel Management', '2015', 'M', 'gov', 'Government data theft', ['dormant', 'lasers', 'gap'],
    ["In 2015 the US Office of Personnel Management found attackers had stolen background-check records on about 21.5 million people.",
     "About 5.6 million sets of fingerprints were among the data.",
     "Investigators found the attackers had used stolen contractor login details to get in."],
    [["Why are stolen fingerprints especially bad?", "You can't change your fingerprints like a password", "They expire quickly", "They are not personal", "They are easy to replace", "Biometrics are permanent, so a leak lasts a lifetime."],
     ["How did attackers get in?", "With a contractor's stolen login details", "Through a printer", "Through the front door", "By fax", "Contractors with access need the same protection as staff."]],
    ['Protect permanent data most carefully.', 'Contractor accounts need two-factor sign-in.']);

  C('ba2018', '22 Lines of Code', 'British Airways', '2018', 'M', 'cloud', 'Card skimming script', ['hooks', 'lasers', 'fake'],
    ["In summer 2018 attackers added a small script, reported to be about 22 lines of code, to British Airways' payment page.",
     "It quietly copied card details as customers typed them and sent them to a look-alike website.",
     "About 429,000 customers were affected, and the UK regulator fined BA £20 million."],
    [["How were cards stolen?", "A few lines of code added to the payment page", "A fake airport desk", "A stolen plane", "A virus on customers' phones", "Changing one script on a page can skim every customer."],
     ["Which defence helps stop injected scripts?", "Rules that only allow approved scripts on the page", "Bigger buttons", "Slower payments", "Fewer flights", "Content Security Policy and integrity checks block unknown code."]],
    ['Watch for changes to your payment pages.', 'Only allow approved scripts.']);

  C('capitalone', 'Asking the Cloud', 'Capital One', '2019', 'M', 'cloud', 'Cloud misconfiguration (SSRF)', ['lasers', 'ledge', 'steps'],
    ["In 2019 a former cloud engineer, Paige Thompson, found a misconfigured web firewall protecting Capital One's systems on Amazon's cloud.",
     "She tricked it into asking the cloud for its own access keys, then used them to copy data from storage buckets.",
     "Data on about 100 million people in the US and 6 million in Canada was taken. Regulators fined Capital One $80 million."],
    [["What was the key mistake?", "A misconfigured firewall let her request the cloud's own access keys", "A weak Wi-Fi password", "A lost laptop", "A phishing email", "Server-side request forgery turned the firewall into her messenger."],
     ["What limits damage when keys are stolen?", "Giving each role only the access it needs", "Giving every role full access", "Using longer bucket names", "Turning off logging", "Least privilege means stolen keys open fewer doors."]],
    ['Review cloud settings often.', 'Give each system the least access it needs.']);

  C('marriott', 'The Hotel We Bought', 'Marriott (Starwood)', '2018', 'M', 'target', 'Long-hidden intrusion', ['dormant', 'gap', 'fall'],
    ["Marriott bought the Starwood hotel group in 2016. In 2018 it found attackers inside Starwood's guest reservation system.",
     "The intrusion had begun in 2014, before the purchase, and went unnoticed for about four years.",
     "Hundreds of millions of guest records were affected, including some passport numbers. The UK regulator fined Marriott £18.4 million."],
    [["Where had the attackers been hiding?", "In the Starwood system Marriott bought, since 2014", "In the hotel kitchens", "In Marriott's app only", "Nowhere, it was a mistake", "Buying a company means buying its security problems too."],
     ["What lesson does this teach about buying companies?", "Check the security of a company before and after you buy it", "Buy more companies", "Never keep guest records", "Close all hotels", "Due diligence should include a security review."]],
    ['Check security when you buy a company.', 'Look for attackers who are already inside.']);

  C('sonypictures', 'Guardians of Peace', 'Sony Pictures', '2014', 'M', 'gov', 'Wiper attack and leaks', ['fall', 'lasers', 'drops'],
    ["In November 2014 a group calling itself Guardians of Peace attacked Sony Pictures.",
     "They wiped computers, leaked unreleased films, emails and staff data, and threatened over the film The Interview.",
     "The FBI said North Korea was responsible."],
    [["What did the wiper malware do?", "Destroyed data on Sony's computers", "Cleaned the screens", "Sped them up", "Installed games", "Wipers erase data to cause damage rather than make money."],
     ["Who did the FBI say was responsible?", "North Korea", "A rival studio", "A teenager", "Nobody", "The FBI linked the attack to North Korea in December 2014."]],
    ['Offline backups help survive wipers.', 'Leaked emails can hurt as much as lost data.']);

  C('aramco', 'The Burning Flag', 'Saudi Aramco', '2012', 'M', 'ics', 'Wiper (Shamoon)', ['chase:UNPLUG', 'fall', 'fake'],
    ["On 15 August 2012 malware called Shamoon spread through the computers of Saudi Aramco, the world's largest oil company.",
     "It wiped about 30,000 computers and replaced files with an image of a burning American flag.",
     "Oil production kept running on separate systems, but office work went back to paper, fax and typewriters for weeks."],
    [["How many Aramco computers were wiped?", "About 30,000", "About 30", "None", "Only one", "A wiper can disable a giant company's office work in hours."],
     ["Why did oil keep flowing?", "Production systems were separate from the office network", "The malware loved oil", "It happened at night", "Aramco paid the attackers", "Separating critical systems limited the damage."]],
    ['Separate critical systems from office networks.', 'Keep offline backups.']);

  C('mirai', 'The Camera Army', 'Mirai botnet (Dyn)', '2016', 'M', 'ics', 'IoT botnet DDoS', ['chase:BLOCK', 'drops', 'bugs'],
    ["The Mirai malware scanned the internet for cameras and routers still using default usernames and passwords.",
     "On 21 October 2016 it flooded Dyn, a company that runs DNS, the internet's address book, knocking sites like Twitter, Netflix and Reddit offline for many US users.",
     "Its creators were young men who first built it to attack Minecraft servers."],
    [["How did Mirai take over devices?", "It logged in with default usernames and passwords", "It used zero-day exploits in phones", "It hacked satellites", "It phished their owners", "Changing a device's default password would have kept it out."],
     ["Why did attacking Dyn take down big websites?", "Dyn provides DNS, which turns website names into addresses", "Dyn owns those websites", "Dyn makes all routers", "Dyn is a cloud of cameras", "Without DNS, browsers couldn't find the sites."]],
    ['Change default passwords on every device.', 'Shared services can be single points of failure.']);

  C('githubddos', 'The Biggest Flood', 'GitHub', '2018', 'M', 'cloud', 'Amplification DDoS', ['drops', 'lasers', 'gap'],
    ["On 28 February 2018 GitHub was hit by a record attack of about 1.35 terabits per second.",
     "Attackers sent small requests with GitHub's address forged as the sender to memcached servers left open on the internet, which replied with huge answers to GitHub.",
     "GitHub moved its traffic to a DDoS protection service and was back within about ten minutes."],
    [["How did small requests become a huge flood?", "Open memcached servers sent huge replies to GitHub's forged address", "GitHub attacked itself", "Users clicked too fast", "A cable was cut", "This is called amplification: a tiny question gets a giant answer."],
     ["What stops this kind of amplification?", "Not exposing services like memcached to the internet", "Bigger hard drives", "More passwords", "Faster screens", "Open servers can be borrowed as weapons by anyone."]],
    ['Close internet-facing services you do not need.', 'Plan for DDoS before it happens.']);

  C('estonia', 'A Country Offline', 'Estonia', '2007', 'M', 'gov', 'National DDoS', ['drops', 'gap', 'steps'],
    ["In April 2007 Estonia moved a Soviet war memorial, the Bronze Soldier, in its capital Tallinn.",
     "For about three weeks waves of traffic hit websites of the government, banks, newspapers and parliament.",
     "The attacks led NATO to set up its cyber defence centre in Tallinn in 2008."],
    [["What did the attacks target?", "Government, bank and media websites", "Only one blog", "Electricity meters", "Satellites", "A whole country's online services were hit."],
     ["What lasting result came from the attacks?", "NATO's cyber defence centre was set up in Tallinn", "Estonia banned the internet", "Nothing", "Banks closed forever", "Estonia became a leader in cyber defence."]],
    ['Digital countries need DDoS defence.', 'Political events can trigger cyber attacks.']);

  C('jeep', 'Remote Control Car', 'Jeep Cherokee', '2015', 'M', 'ics', 'Vehicle hacking', ['saw', 'gap', 'plat'],
    ["In 2015 researchers Charlie Miller and Chris Valasek showed they could control a Jeep Cherokee remotely while a journalist drove it.",
     "They got in through the car's internet-connected entertainment system over the mobile network, then reached systems that affect steering and brakes.",
     "Fiat Chrysler recalled about 1.4 million vehicles to fix it."],
    [["How did researchers reach the car?", "Through its internet-connected entertainment system", "By breaking a window", "Through the fuel tank", "By radio from space", "Connected features can open paths to critical systems."],
     ["What did the carmaker do?", "Recalled about 1.4 million vehicles", "Nothing", "Sued the journalist", "Stopped selling radios", "A software flaw needed a physical recall."]],
    ['Separate entertainment from driving systems.', 'Researchers who report flaws make everyone safer.']);

  C('baltimore', 'Not Paying', 'City of Baltimore', '2019', 'M', 'gov', 'Ransomware', ['drops', 'fall', 'bugs'],
    ["In May 2019 ransomware called RobbinHood locked thousands of Baltimore city government computers.",
     "The attackers asked for about $76,000 in bitcoin. The city refused to pay.",
     "Recovery and lost revenue cost the city about $18 million, and services like property sales were delayed for weeks."],
    [["What did Baltimore decide about the ransom?", "It refused to pay", "It paid twice", "It paid in cash", "It never knew", "Paying funds criminals and doesn't guarantee recovery."],
     ["What does the $18 million show?", "Recovery can cost far more than the ransom", "Ransomware is cheap", "Bitcoin is worthless", "Cities are rich", "Preparation is cheaper than recovery."]],
    ['Prepare backups and recovery plans in advance.', 'The ransom is only part of the cost.']);

  C('norskhydro', 'Back to Manual', 'Norsk Hydro', '2019', 'M', 'ics', 'Ransomware (LockerGoga)', ['crush', 'fall', 'drops'],
    ["In March 2019 LockerGoga ransomware hit Norsk Hydro, one of the world's biggest aluminium makers.",
     "Some plants switched to manual operation, and staff worked with paper and pens.",
     "The company refused to pay, rebuilt from backups and gave open, regular updates that were widely praised."],
    [["How did Norsk Hydro keep working?", "Running plants manually and refusing to pay", "Paying straight away", "Closing for a year", "Moving to the moon", "Manual fallbacks bought time to rebuild."],
     ["What did Norsk Hydro do that others praised?", "It shared open, regular updates about the attack", "It hid the attack", "It blamed customers", "It sued the internet", "Transparency kept the trust of customers and investors."]],
    ['Have manual fallbacks.', 'Honest updates build trust.']);

  C('hse', 'Eight Weeks Inside', 'Ireland HSE', '2021', 'M', 'health', 'Ransomware (Conti)', ['dormant', 'drops', 'gap'],
    ["On 14 May 2021 Conti ransomware hit Ireland's Health Service Executive, which runs public healthcare.",
     "The HSE switched off its IT systems nationwide, and hospitals went back to paper.",
     "An independent review found it began with a phishing email carrying a malicious Excel file, opened about eight weeks earlier."],
    [["How long were attackers inside before the ransomware?", "About eight weeks", "Ten seconds", "Five years", "They were never inside", "Warning signs were missed for weeks."],
     ["How did it begin?", "A phishing email with a malicious Excel file", "A stolen ambulance", "A USB stick in the car park", "A hacked pacemaker", "Many ransomware attacks start with one email."]],
    ['Watch for attackers who are already inside.', 'Act on alerts quickly.']);

  C('garmin', 'Watches Offline', 'Garmin', '2020', 'M', 'cloud', 'Ransomware (WastedLocker)', ['drops', 'lasers', 'fall'],
    ["In July 2020 WastedLocker ransomware hit Garmin, the maker of fitness watches and aviation navigation tools.",
     "Its fitness app, call centres and some aviation services were down for several days.",
     "WastedLocker is linked to Evil Corp, a group under US sanctions, which makes paying a legal risk."],
    [["Why was paying this group a legal problem?", "Evil Corp is under US sanctions", "Bitcoin is illegal everywhere", "Garmin had no money", "The ransom was in gold", "Paying a sanctioned group can break the law."],
     ["What did customers notice?", "Fitness syncing and other services stopped for days", "Their watches exploded", "Prices dropped", "Nothing", "Cloud outages are felt by millions of users."]],
    ['Know the legal rules before any ransom talks.', 'Plan for cloud services to fail.']);

  C('kaseya', 'The Tool That Manages Everyone', 'Kaseya VSA', '2021', 'M', 'supply', 'Supply chain ransomware', ['chase:PATCH', 'drops', 'bugs'],
    ["On 2 July 2021 the REvil gang used flaws in Kaseya VSA, software that IT providers use to manage their customers' computers.",
     "Through about 60 IT providers they pushed ransomware to up to 1,500 businesses at once, and asked $70 million for a universal key.",
     "In Sweden the Coop supermarket chain closed about 800 stores because its tills stopped working."],
    [["Why did one flaw hit so many businesses?", "The tool managed computers for many companies at once", "Every company used the same password", "It spread by email", "It was a virus in tills", "Tools with wide access multiply an attack's reach."],
     ["What did Coop in Sweden have to do?", "Close about 800 stores", "Nothing", "Give food away online", "Move to another country", "A supplier's supplier stopped the tills."]],
    ['Protect tools that manage many systems.', 'Know your suppliers and their suppliers.']);

  C('jbs', 'Meat Plants Stop', 'JBS', '2021', 'M', 'ics', 'Ransomware', ['crush', 'drops', 'gap'],
    ["In May 2021 ransomware hit JBS, the world's largest meat processing company.",
     "Plants in the US, Canada and Australia paused work.",
     "JBS paid a ransom of $11 million in bitcoin to the REvil gang."],
    [["How much did JBS pay?", "$11 million in bitcoin", "Nothing", "$11", "A truck of meat", "The company said it paid to protect customers from further disruption."],
     ["Why do factories get hit by ransomware?", "Stopped production costs so much that companies may pay", "They have no computers", "They use paper only", "They are easy to visit", "Downtime pressure makes them attractive targets."]],
    ['Separate factory systems from office IT.', 'Practise recovering without paying.']);

  C('travelex', 'The Unpatched VPN', 'Travelex', '2020', 'M', 'bank', 'Ransomware via VPN', ['lasers', 'fall', 'gap'],
    ["On New Year's Eve 2019 ransomware hit Travelex, a foreign currency exchange company.",
     "Reports said attackers got in through a Pulse Secure VPN server that hadn't been patched for months after a fix was released.",
     "Services were down for weeks, a ransom of about $2.3 million was reported paid, and the company later went into administration, also hit by the pandemic."],
    [["How did attackers reportedly get in?", "Through a VPN server left unpatched for months", "A stolen bus", "A fake currency note", "An email to customers", "Remote access devices are prime targets and need fast patching."],
     ["Why are VPN servers attractive to attackers?", "They face the internet and lead into the network", "They are cheap", "They are slow", "They store cash", "A VPN is a front door by design."]],
    ['Patch remote access devices first.', 'Ransomware can threaten a company\'s survival.']);

  C('uber2016', 'The Cover-Up', 'Uber', '2016', 'M', 'cloud', 'Leaked cloud keys', ['fake', 'hooks', 'gap'],
    ["In 2016 attackers found login details in a code repository used by Uber engineers and used them to reach data stored on Amazon's cloud.",
     "They took data on 57 million riders and drivers. Uber paid them $100,000 through its bug bounty programme and kept the breach secret for a year.",
     "Uber's former security chief, Joe Sullivan, was later convicted for his part in hiding it."],
    [["What made this case worse than the breach itself?", "Uber paid the hackers and kept it quiet", "It happened on a holiday", "It used old computers", "Drivers posted it", "Hiding a breach breaks the law and destroys trust."],
     ["How did attackers find the keys?", "In a code repository used by engineers", "Under a desk", "On a billboard", "In a car", "Secrets should never be stored in code."]],
    ['Never store keys in code.', 'Report breaches honestly and on time.']);

  C('aiims', 'Hospital on Paper', 'AIIMS New Delhi', '2022', 'M', 'health', 'Ransomware', ['drops', 'dormant', 'fall'],
    ["In November 2022 ransomware hit the All India Institute of Medical Sciences in New Delhi, one of India's top hospitals.",
     "Its servers were down for about two weeks, and patient registration, billing and lab reports moved to manual work.",
     "It became a wake-up call for cyber security in India's health sector."],
    [["What did the hospital do while systems were down?", "Ran registration and reports manually", "Closed completely", "Moved to another city", "Paid instantly", "Manual processes kept patient care going."],
     ["Why is hospital data a target?", "It is sensitive and hospitals can't wait", "It is public anyway", "It is small", "Hospitals don't use computers", "Pressure and sensitive data make hospitals attractive to criminals."]],
    ['Keep offline backups for critical systems.', 'Practise manual fallbacks.']);

  C('cosmos', 'The ATM Switch', 'Cosmos Bank, Pune', '2018', 'M', 'bank', 'ATM cash-out and SWIFT fraud', ['lasers', 'drops', 'saw'],
    ["In August 2018 attackers put malware on the ATM switch of Cosmos Co-operative Bank in Pune, the system that approves card withdrawals.",
     "Fake approvals let cloned cards withdraw about ₹78 crore in roughly two hours from ATMs in 28 countries and India.",
     "Two days later they sent about ₹13.9 crore through SWIFT to Hong Kong, for a total of about ₹94 crore."],
    [["What made the withdrawals possible?", "Malware on the ATM switch approved fake requests", "Customers shared PINs", "ATMs were broken open", "Bank staff handed out cash", "Controlling the approval system let any card look valid."],
     ["How fast did the cash-out happen?", "In about two hours across many countries", "Over ten years", "In one ATM only", "It never happened", "Organised gangs withdraw cash worldwide at the same moment."]],
    ['Monitor payment systems for unusual patterns.', 'Banks need layered checks on approvals.']);

  C('lastpass', 'The Home Computer', 'LastPass', '2022', 'M', 'cloud', 'Targeted engineer compromise', ['dormant', 'lasers', 'hooks'],
    ["In August 2022 password manager LastPass reported an intrusion into its developer environment.",
     "Using what they learned, attackers then targeted a senior engineer's home computer through a flaw in media software installed there and recorded their master password.",
     "They stole backups of customer password vaults. The vaults were encrypted, so their safety depended on each user's master password."],
    [["Which computer did attackers target in the second stage?", "A senior engineer's home computer", "A public library PC", "A smart fridge", "The CEO's phone", "Home devices with work access are part of the attack surface."],
     ["What protected stolen vaults?", "Each user's master password", "Nothing at all", "A firewall", "The vault's name", "A long, unique master password makes a stolen vault much harder to crack."]],
    ['Use a long, unique master password.', 'Protect home devices that touch work systems.']);

  C('circleci', 'The Stolen Cookie', 'CircleCI', '2023', 'M', 'supply', 'Session hijacking', ['hooks', 'drops', 'dormant'],
    ["In January 2023 software build service CircleCI told all customers to rotate every secret stored with it.",
     "Malware on an engineer's laptop had stolen a sign-in session cookie that had already passed two-factor checks.",
     "With that cookie, attackers acted as the engineer and reached customer secrets."],
    [["How did attackers get past two-factor sign-in?", "They stole a session cookie that had already passed it", "They guessed the code", "They had no need to sign in", "They called the help desk", "Session cookies can be replayed until they expire."],
     ["What did CircleCI ask customers to do?", "Rotate every secret stored with it", "Delete their code", "Change their logo", "Nothing", "Rotating secrets makes stolen copies useless."]],
    ['Protect and limit the life of session cookies.', 'Rotate secrets after any breach.']);

  C('mgm', 'Ten-Minute Phone Call', 'MGM Resorts', '2023', 'M', 'bank', 'Help desk social engineering', ['hooks', 'saw', 'drops'],
    ["In September 2023 attackers called MGM Resorts' IT help desk pretending to be an employee they found on LinkedIn.",
     "They got access reset, then spread through the network and deployed ransomware. Casino and hotel systems were disrupted for about ten days.",
     "MGM said the attack cost it about $100 million. Caesars, hit by the same group, reportedly paid about $15 million."],
    [["How did the attack begin?", "A phone call to the IT help desk", "A broken slot machine", "A fake hotel booking", "A stolen keycard", "Help desks can reset access, so attackers target them."],
     ["What did attackers use to impersonate the employee?", "Information from LinkedIn", "A wig", "A fake badge", "Nothing", "Public information makes social engineering believable."]],
    ['Help desks need strict identity checks.', 'Public profiles can feed attacks.']);

  C('snowflake', 'No MFA, No Defence', 'Snowflake customers', '2024', 'M', 'cloud', 'Stolen credentials', ['fake', 'drops', 'lasers'],
    ["In 2024 attackers logged into about 165 organisations' accounts on Snowflake, a cloud data platform.",
     "They used passwords stolen by infostealer malware, some from years earlier. The accounts didn't require multi-factor sign-in.",
     "Victims included AT&T and Ticketmaster, with records on hundreds of millions of customers."],
    [["What did the hacked accounts have in common?", "No multi-factor sign-in was required", "They were all banks", "They used new passwords", "They were offline", "MFA would have stopped the stolen passwords from working."],
     ["Where did the passwords come from?", "Infostealer malware on people's computers", "Snowflake's servers", "A billboard", "A phone book", "Malware quietly collects saved passwords from browsers."]],
    ['Require MFA everywhere.', 'Rotate old passwords.']);

  C('changehc', 'Pharmacies Stop', 'Change Healthcare', '2024', 'M', 'health', 'Ransomware', ['drops', 'lasers', 'crush'],
    ["In February 2024 the ALPHV ransomware group attacked Change Healthcare, which processes a huge share of US medical claims and prescriptions.",
     "Its CEO told Congress the attackers got in through a remote access portal that didn't have multi-factor sign-in.",
     "Pharmacies and clinics across the US were disrupted for weeks. The company paid $22 million, and data on about 190 million people was affected."],
    [["How did attackers get in?", "A remote access portal without multi-factor sign-in", "A pharmacy robbery", "A fake doctor", "A broken printer", "One missing MFA setting exposed a vital system."],
     ["Why was the impact so wide?", "Change handles a huge share of US claims and prescriptions", "It is a small clinic", "It sells medicine online", "It has no customers", "When one central company stops, everyone who depends on it stops."]],
    ['Require MFA on every remote access point.', 'Central services need extra resilience.']);

  C('crowdstrike', 'Not an Attack', 'CrowdStrike', '2024', 'M', 'cloud', 'Faulty update (outage)', ['crush', 'saw', 'fall'],
    ["On 19 July 2024 security company CrowdStrike pushed a faulty update to its Falcon software.",
     "About 8.5 million Windows computers crashed with blue screens, grounding flights and disrupting hospitals, banks and broadcasters.",
     "There was no attacker: it was a mistake in a routine update that went to every customer at once."],
    [["What caused the outage?", "A faulty update, not an attacker", "A Russian hacker", "A solar storm", "A cut cable", "Security software runs deep in the system, so its mistakes hit hard."],
     ["What practice limits damage from bad updates?", "Rolling out updates in stages", "Sending updates to everyone at once", "Never updating", "Updating only at night", "Staged rollouts catch problems on a few machines first."]],
    ['Roll out updates gradually.', 'Plan for your own tools to fail.']);

  C('okta2022', "The Contractor's Laptop", 'Okta (Lapsus$)', '2022', 'M', 'cloud', 'Third-party support access', ['hooks', 'dormant', 'gap'],
    ["In January 2022 the Lapsus$ group got into a laptop belonging to a support engineer at Sitel, a company that provided customer support for Okta.",
     "Screenshots posted in March caused alarm because Okta's sign-in service protects thousands of companies.",
     "Okta first said hundreds of customers might be affected. Its final review found two."],
    [["Where did the attackers get in?", "A support contractor's laptop", "Okta's main servers", "A data centre roof", "Customers' phones", "Contractors with support tools are part of your security."],
     ["What did Okta's final review find?", "Two customers were actually affected", "Every customer was affected", "No one used Okta", "It was a hoax", "Careful investigation corrected the first estimate."]],
    ['Limit what support tools can do.', 'Share clear updates during an incident.']);

  C('rockstar', 'The Game Leak', 'Rockstar Games (Lapsus$)', '2022', 'M', 'mobile', 'Internal chat compromise', ['hooks', 'gap', 'steps'],
    ["In September 2022 a teenager linked to the Lapsus$ group leaked early videos of Grand Theft Auto VI.",
     "He got into Rockstar's internal Slack chat and posted to staff.",
     "The same group had also breached Uber, Nvidia and others, mostly through social engineering rather than technical exploits."],
    [["Where did the attacker get in?", "Rockstar's internal Slack chat", "The game servers", "A console in a shop", "A movie theatre", "Internal chat tools hold a lot of trust and data."],
     ["How did Lapsus$ mostly break in to companies?", "Social engineering and stolen logins", "Hacking satellites", "Breaking encryption", "Physical robbery", "Tricking people was easier than breaking code."]],
    ['Protect chat tools like any other system.', 'People are the main target of social engineering.']);

  C('nvidia', 'Stolen Signatures', 'Nvidia (Lapsus$)', '2022', 'M', 'supply', 'Data theft and certificate leak', ['fake', 'dormant', 'gap'],
    ["In February 2022 Lapsus$ said it had stolen about 1 terabyte of data from chip maker Nvidia.",
     "The leak included code-signing certificates that Nvidia used to prove its software was genuine.",
     "Other attackers soon used those certificates to sign malware so it looked like trusted Nvidia software."],
    [["Why were the stolen certificates dangerous?", "Malware signed with them looked like real Nvidia software", "They unlocked GPUs", "They were worth bitcoin", "They changed screen colours", "A signature only proves who signed, not that the software is safe."],
     ["What should happen to leaked signing certificates?", "They should be revoked so they're no longer trusted", "They should be kept secret", "They should be printed", "Nothing", "Revoking tells systems to reject anything signed with them."]],
    ['Protect signing keys in secure hardware.', 'Revoke leaked certificates quickly.']);

  C('medibank', 'Refusing to Pay', 'Medibank', '2022', 'M', 'health', 'Data theft and extortion', ['hooks', 'drops', 'fall'],
    ["In October 2022 attackers used stolen login details to get into Medibank, a large Australian health insurer.",
     "They took data on about 9.7 million customers and demanded a ransom. Medibank refused, on government advice.",
     "The attackers published some records online. Australia later sanctioned a Russian man it said was responsible."],
    [["What did Medibank decide?", "It refused to pay the ransom", "It paid twice", "It deleted its data", "It shut down", "Paying gives no guarantee data won't be leaked anyway."],
     ["How did attackers get in?", "With stolen login details", "By mailing a letter", "Through a hospital bed", "By guessing a PIN", "Stolen credentials remain one of the most common ways in."]],
    ['Paying does not guarantee data stays private.', 'Keep less data so less can leak.']);

  C('costarica', 'National Emergency', 'Government of Costa Rica', '2022', 'M', 'gov', 'Ransomware (Conti)', ['drops', 'chase:ISOLATE', 'fall'],
    ["In April 2022 the Conti ransomware group attacked Costa Rica's Ministry of Finance and other agencies.",
     "Tax and customs systems went down, slowing imports and exports.",
     "On 8 May 2022 the new president declared a national emergency, the first over a cyber attack."],
    [["What made this attack unusual?", "The country declared a national emergency", "Nothing happened", "It was a prank", "It hit only one PC", "A ransomware attack became a national crisis."],
     ["Which systems were hit first?", "Ministry of Finance tax and customs systems", "Beach webcams", "Football scores", "Weather radar", "Stopping customs slowed trade across the country."]],
    ['Governments need recovery plans like companies.', 'Critical services must be able to work offline.']);
})();
