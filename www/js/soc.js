// Breach Runner SOC edition: maps each real case to the attack techniques a security engineer should study,
// the kill chain stages that kind of attack leans on, what defenders could watch for, and how to respond.
// Technique IDs come from MITRE ATT&CK (Enterprise, Mobile T1451, and ICS T08xx). They describe the kind of attack,
// not a forensic claim about every step of each incident.
(function () {
  'use strict';
  const STAGES = ['Recon', 'Weaponize', 'Deliver', 'Exploit', 'Install', 'Command and control', 'Actions on objectives'];
  const T = {
    T1566: 'Phishing', 'T1566.004': 'Spearphishing Voice', T1204: 'User Execution', T1078: 'Valid Accounts',
    T1110: 'Brute Force', 'T1110.003': 'Password Spraying', 'T1110.004': 'Credential Stuffing', T1621: 'MFA Request Generation',
    T1190: 'Exploit Public-Facing Application', T1210: 'Exploitation of Remote Services', T1203: 'Exploitation for Client Execution',
    T1068: 'Exploitation for Privilege Escalation', T1133: 'External Remote Services', T1195: 'Supply Chain Compromise',
    'T1195.002': 'Compromise Software Supply Chain', T1199: 'Trusted Relationship', T1486: 'Data Encrypted for Impact',
    T1485: 'Data Destruction', T1561: 'Disk Wipe', T1490: 'Inhibit System Recovery', T1498: 'Network Denial of Service',
    'T1498.002': 'Reflection Amplification', T1530: 'Data from Cloud Storage', T1552: 'Unsecured Credentials',
    T1539: 'Steal Web Session Cookie', 'T1550.004': 'Web Session Cookie', T1528: 'Steal Application Access Token',
    T1606: 'Forge Web Credentials', T1657: 'Financial Theft', T1565: 'Data Manipulation', T1041: 'Exfiltration Over C2 Channel',
    T1567: 'Exfiltration Over Web Service', T1059: 'Command and Scripting Interpreter', T1656: 'Impersonation',
    T1451: 'SIM Card Swap', T1213: 'Data from Information Repositories', T1040: 'Network Sniffing', T1003: 'OS Credential Dumping',
    T1005: 'Data from Local System', T1036: 'Masquerading', T1553: 'Subvert Trust Controls', T1588: 'Obtain Capabilities',
    T1189: 'Drive-by Compromise', T1570: 'Lateral Tool Transfer', T1021: 'Remote Services', T1071: 'Application Layer Protocol',
    T1586: 'Compromise Accounts', T1594: 'Search Victim-Owned Websites', T1595: 'Active Scanning', T1112: 'Modify Registry',
    T1014: 'Rootkit', T1499: 'Endpoint Denial of Service', T1537: 'Transfer Data to Cloud Account', T1020: 'Automated Exfiltration',
    T0831: 'Manipulation of Control (ICS)', T0880: 'Loss of Safety (ICS)', T0826: 'Loss of Availability (ICS)', T0813: 'Denial of Control (ICS)',
  };
  // [match, techniques, kill chain stages (indexes into STAGES), what to watch for, how to respond]
  const RULES = [
    [/train|basics/, ['T1078', 'T1566', 'T1190'], [2, 3, 6], ['Logins from new places or devices', 'Emails that push you to act fast', 'Spikes in failed requests to public apps'], ['Confirm what happened before acting', 'Contain first, then investigate', 'Write down a timeline as you go']],
    [/faulty update/, [], [2, 6], ['Crash reports spiking right after a content or config push', 'Hosts failing to boot in the same minute', 'Help desk calls from many sites at once'], ['Stop the rollout and push a fix or rollback', 'Recover hosts with a documented manual fix', 'Use staged, canary rollouts for every update']],
    [/botnet takedown/, ['T1566', 'T1204', 'T1071', 'T1570'], [1, 2, 4, 5, 6], ['Office documents launching scripts', 'Hosts calling out to known botnet servers', 'Email replies that hijack old threads'], ['Block macros from the internet', 'Isolate and reimage infected hosts', 'Watch for follow-on ransomware']],
    [/botnet worm/, ['T1210', 'T1110', 'T1570', 'T1071'], [2, 3, 4, 5], ['Many hosts scanning port 445', 'Account lockouts from guessed admin passwords', 'Infected USB drives and new scheduled tasks'], ['Patch the SMB flaw and block port 445 between segments', 'Use strong admin passwords and lockout rules', 'Clean hosts and block the worm domains']],
    [/wireless|sniff/, ['T1040', 'T1190', 'T1078', 'T1005'], [0, 2, 3, 4, 6], ['Unknown devices on store or office Wi-Fi', 'Sniffing tools or capture files on servers', 'Card data moving to internal staging hosts'], ['Use strong Wi-Fi encryption and segment card systems', 'Encrypt card data end to end', 'Hunt for sniffers and remove them']],
    [/skimming/, ['T1190', 'T1059', 'T1041'], [2, 3, 4, 6], ['Changes to payment page scripts', 'Card form data sent to new domains', 'Script hashes that no longer match'], ['Lock scripts with integrity checks and a content policy', 'Remove the skimmer and notify card brands', 'Monitor payment pages for any change']],
    [/fake app/, ['T1566', 'T1528', 'T1204'], [1, 2, 3, 6], ['New OAuth apps asking for mail access', 'One app granted by many users within minutes', 'Mail sent from users who did not write it'], ['Revoke the app and its tokens', 'Restrict which apps users can approve', 'Warn users and clean up sent mail']],
    [/ransomware|wastedlocker|lockergoga|samsam|conti/, ['T1486', 'T1490', 'T1133', 'T1078', 'T1570'], [2, 3, 4, 5, 6], ['Mass file renames and new file extensions', 'Shadow copies or backups being deleted', 'Admin tools run at odd hours from one host'], ['Isolate affected hosts and segments', 'Disable compromised accounts and VPN sessions', 'Restore from offline backups you have tested']],
    [/wiper|shamoon|false flag|recovery after/, ['T1485', 'T1561', 'T1490', 'T1570', 'T1036'], [2, 3, 4, 6], ['Many machines rebooting or failing at once', 'Disk writes to boot records', 'Fast spread over admin shares'], ['Pull network links to stop spread', 'Rebuild from known-good images', 'Bring back identity systems first']],
    [/ddos|denial|amplification|national ddos/, ['T1498', 'T1498.002', 'T1499'], [2, 6], ['Traffic far above normal from many sources', 'Odd UDP sources like memcached or DNS', 'Upstream links saturating'], ['Switch on scrubbing or DDoS protection', 'Rate limit and block reflection sources', 'Talk to your upstream provider']],
    [/iot botnet|botnet/, ['T1110', 'T1498', 'T1071', 'T1595'], [0, 2, 3, 5, 6], ['Devices logging in with factory passwords', 'Outbound scans from cameras and routers', 'Beacons to unknown control servers'], ['Change default passwords and patch firmware', 'Block command servers at DNS', 'Coordinate takedown with partners']],
    [/email|macro/, ['T1566', 'T1204', 'T1570'], [1, 2, 4, 6], ['Sudden email floods with the same attachment', 'Office files or scripts launching from mail', 'Mail servers slowing under outbound volume'], ['Block the attachment type at the mail gateway', 'Clean infected hosts and reset mail rules', 'Warn staff not to open the message']],
    [/worm|virus|self-copying/, ['T1210', 'T1570', 'T1110'], [2, 3, 4, 6], ['One host scanning many others on the same port', 'Many failed logins from one machine', 'New services or files on many machines'], ['Block the spreading port at the network edge', 'Patch the flaw everywhere fast', 'Isolate infected segments']],
    [/supply chain|backdoored open source|package|ci script|signed update|malicious package|shadowhammer|cascading supply/, ['T1195', 'T1195.002', 'T1553', 'T1071', 'T1041'], [1, 2, 4, 5, 6], ['Trusted software making new outbound connections', 'Build or update files whose hashes changed', 'New package versions from new maintainers'], ['Pin and verify dependencies and builds', 'Rotate secrets the tool could reach', 'Hunt for the backdoor across every install']],
    [/third-party|vendor|trusted|support access|hvac/, ['T1199', 'T1078', 'T1133', 'T1005'], [2, 3, 5, 6], ['Vendor accounts active outside their normal hours', 'Vendor access reaching systems it never needed', 'Card data or databases touched from odd hosts'], ['Cut vendor access and reset its credentials', 'Segment vendors away from core systems', 'Review what every partner can reach']],
    [/mfa fatigue|help desk|phone|social engineering|sim swap|insider/, ['T1656', 'T1621', 'T1566.004', 'T1451', 'T1078'], [0, 2, 3, 6], ['Many MFA pushes in a row for one user', 'Help desk resets for high-privilege staff', 'Phone number or SIM changes before account logins'], ['Use phishing-resistant MFA like security keys', 'Verify identity before any reset, call back on a known number', 'Revoke sessions and reset the account']],
    [/phishing|credential theft|employee credential|targeted engineer/, ['T1566', 'T1204', 'T1078', 'T1539'], [0, 1, 2, 3, 6], ['Logins right after a user clicked a new link', 'Look-alike domains in email', 'New mail rules or forwarding'], ['Reset the password and revoke sessions', 'Block the sender and look-alike domains', 'Search mail for other people who got the same message']],
    [/credential stuffing|password reuse|password spraying|stolen credentials|mass account/, ['T1110.004', 'T1110.003', 'T1078', 'T1530'], [0, 2, 3, 6], ['Many logins from one IP across many accounts', 'High failure rates then sudden success', 'Logins without MFA from cloud hosts'], ['Require MFA on every account', 'Rate limit and block risky IPs', 'Force resets for exposed accounts']],
    [/password breach|plain-text|weakly protected/, ['T1110', 'T1003', 'T1213'], [3, 6], ['Large reads of user tables', 'Password dumps posted for sale', 'Old hashing like unsalted SHA-1 in your code'], ['Hash passwords with bcrypt, scrypt or Argon2', 'Force resets and warn users about reuse', 'Watch leak sites for your data']],
    [/session|token|forged authentication|har files/, ['T1539', 'T1550.004', 'T1528', 'T1606'], [3, 5, 6], ['Same session used from two countries', 'Tokens used after the user logged out', 'Support files that contain cookies'], ['Revoke all sessions and rotate signing keys', 'Bind tokens to devices and shorten their life', 'Scrub secrets from logs and support uploads']],
    [/zero-day|remote code|command injection|unpatched|legacy software|exploitation|file transfer|vpn zero|memory leak|public|proxylogon/, ['T1190', 'T1068', 'T1059', 'T1041'], [0, 2, 3, 4, 6], ['New web shells or odd child processes on web servers', 'Exploit strings like ${jndi: in logs', 'Large outbound transfers from servers'], ['Patch or block the flaw at once, add a WAF rule', 'Hunt for web shells and new accounts', 'Assume data left and check what was reachable']],
    [/misconfiguration|exposed|unprotected|unauthenticated|broken access|leaked cloud keys|ssrf/, ['T1530', 'T1552', 'T1190', 'T1537'], [0, 3, 6], ['Public buckets or databases in your cloud', 'API calls with no login reading lots of records', 'Keys found in code repos'], ['Lock down access and rotate any exposed keys', 'Scan cloud config continuously', 'Find out exactly which records were read']],
    [/swift|atm|bank heist|invoice|financial|exchange|bridge|wallet|validator|reentrancy|crypto/, ['T1657', 'T1565', 'T1078', 'T1566'], [2, 3, 5, 6], ['Payment messages at odd hours or to new payees', 'Changes to bank details by email', 'Large withdrawals from hot wallets'], ['Freeze transfers and call your bank or exchange', 'Use out-of-band checks for payment changes', 'Split signing keys across people and machines']],
    [/grid|industrial|safety system|sabotage|admin network/, ['T0831', 'T0880', 'T0826', 'T0813', 'T1078'], [0, 2, 3, 4, 6], ['Unexpected commands to controllers', 'Safety systems tripping or going offline', 'IT accounts reaching control networks'], ['Switch to manual control and isolate OT networks', 'Check controller logic against known-good copies', 'Separate IT and OT networks']],
    [/spyware|zero-click|imessage|surveillance|telecom|espionage|hacking tools|long-hidden|intrusion|government data|aurora|network/, ['T1203', 'T1068', 'T1071', 'T1041', 'T1005'], [0, 1, 2, 3, 4, 5, 6], ['Rare outbound connections that repeat on a schedule', 'Admin logins from service accounts', 'Data staged in odd folders before transfer'], ['Hunt across every host, not just the first one', 'Rebuild identity systems if admins were taken', 'Share indicators with partners and CERTs']],
    [/rootkit|side-channel|device|vehicle|medical|certificate authority|meeting|fake app|chat|outage|leak|extortion|theft|data/, ['T1005', 'T1567', 'T1078', 'T1588'], [2, 3, 6], ['Unusual access to sensitive data', 'Large uploads to file-sharing sites', 'New certificates or apps you did not approve'], ['Contain the system and preserve evidence', 'Notify the people whose data was exposed', 'Fix the root cause before bringing it back']],
  ];
  const DEFAULT = RULES[RULES.length - 1];
  const SEV = { Training: 'SEV-4', Easy: 'SEV-3', Medium: 'SEV-2', Advanced: 'SEV-1', Expert: 'SEV-1' };
  function profile(c) {
    const key = ((c.attack || '') + ' ' + (c.id === 'train' ? 'train' : '')).toLowerCase();
    const r = RULES.find((x) => x[0].test(key)) || DEFAULT;
    return { techniques: r[1].map((id) => [id, T[id] || id]), stages: r[2], detect: r[3], respond: r[4], sev: SEV[c.tier] || 'SEV-3' };
  }
  // noise alerts for the triage drill: ordinary things a SOC sees every day
  const NOISE = [
    'Printer driver update installed on 40 laptops by IT',
    'User locked out after 3 wrong passwords, then reset through the portal',
    'Antivirus signatures updated on all servers',
    'Nightly backup job finished, 2 percent larger than yesterday',
    'Marketing sent a newsletter to 50,000 subscribers',
    'Developer pushed a new build to the test environment',
    'VPN login from the employee usual home city',
    'Scheduled vulnerability scan from the internal security scanner',
    'Certificate renewed automatically 30 days before expiry',
    'New hire account created by HR onboarding workflow',
  ];
  function triage(c, seed) {
    const p = profile(c);
    let x = seed * 9301 + 49297; const rnd = () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
    const real = p.detect[Math.floor(rnd() * p.detect.length)];
    const pool = NOISE.slice(); const noise = [];
    while (noise.length < 2) noise.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    const alerts = [{ t: real, real: true }, ...noise.map((t) => ({ t, real: false }))];
    for (let i = alerts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [alerts[i], alerts[j]] = [alerts[j], alerts[i]]; }
    return { alerts, technique: p.techniques[0] };
  }
  const api = { STAGES, TECH: T, RULES, profile, triage };
  if (typeof module !== 'undefined') module.exports = api; else window.SOC = api;
})();
