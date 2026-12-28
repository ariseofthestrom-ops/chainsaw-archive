export const SITE = {
  name: 'Chainsaw Archive',
  origin: 'https://ariseofthestrom-ops.github.io',
  basePath: '/chainsaw-archive',
  url: 'https://ariseofthestrom-ops.github.io/chainsaw-archive',
  contactEmail: 'dongod661@gmail.com',
  supportUrl: 'https://jami.bio/pddtheum9og',
  lastUpdated: '2026-12-28',
  googleVerifyFile: 'google28f8cfb289d1f660.html',
  scopeShort: 'Vols. 1–10 (Ch. 1–88)',
  scopeNote: 'Volumes 1–10 (Chapters 1–88) • Vol. 11 Finale Coming Soon',
  latestStatusLabel: 'Status (Vol. 10)',
  charCards: 54,
  charIndividuals: 61,
  longQuoteWordLimit: 40
};

export const ADS = {
  nativeScriptUrl: 'https://bauval.org/21/c661996f684a0c176b1c54b38c919867',
  nativeContainerId: 'container-c661996f684a0c176b1c54b38c919867',
  extraBannerSlots: []
};

export const FILE_SOURCES = {
  1: ['Volume one chainsaw man_261211_215844.txt', 'vol1.txt', 'Volume 1 chainsaw man.txt', 'volume1.txt'],
  2: ['Volume 2 chainsaw man .txt', 'Volume 2 chainsaw man.txt', 'vol2.txt', 'volume2.txt'],
  3: ['Volume 3 chainsaw man .txt', 'Volume 3 chainsaw man.txt', 'vol3.txt', 'volume3.txt'],
  4: ['Volume 4 chainsaw man .txt', 'Volume 4 chainsaw man.txt', 'vol4.txt', 'volume4.txt'],
  5: ['Volume 5 chainsaw man .txt', 'Volume 5 chainsaw man.txt', 'vol5.txt', 'volume5.txt'],
  6: ['Volume 6 chainsaw man .txt', 'Volume 6 chainsaw man.txt', 'vol6.txt', 'volume6.txt'],
  7: ['Volume 7 chainsaw man .txt', 'Volume 7 chainsaw man.txt', 'vol7.txt', 'volume7.txt'],
  8: ['Volume 8 last form chainsawman.txt', 'Volume 8 chainsaw man.txt', 'vol8.txt', 'volume8.txt'],
  9: ['Volume 9 chainsaw man.txt', 'Volume 9 chainsaw man.txt', 'vol9.txt', 'volume9.txt'],
  10: ['Volume ten.txt', 'vol10.txt', 'Volume 10 chainsaw man.txt', 'volume10.txt'],
  chars: ['Cards of characters .txt', 'Cards of characters.txt', 'characters.txt', 'cards.txt']
};

// SINGLE SOURCE OF TRUTH for character statuses, badges, Alive/Deceased filters & /lore/deaths/ summary table.
// Update ONE entry here whenever a new volume releases — every page updates automatically.
export const CHAR_CANON_STATE = {
  1:  { statusCat: 'alive', badge: 'Alive • Hybrid', statusRaw: 'Alive (Vol. 10, Ch. 84–88: Hero of Hell active; heart hurled back from orbit after battle with Division 5)' },
  2:  { statusCat: 'alive', badge: 'Alive', statusRaw: 'Alive (Vol. 10, Ch. 84–88: true four-armed Hero of Hell form active inside/replacing Denji’s contract)' },
  3:  { statusCat: 'alive', badge: 'Alive', statusRaw: 'Alive (Control Devil; survives repeatedly via Prime Minister contract — 29th recorded death in Vol. 9)' },
  4:  { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 9, Ch. 76–79: died at 3:18:26 PM during Gun Devil attack; possessed as Gun Fiend & killed by Chainsaw Man)', deathVol: 'Vol. 9 (Ch. 76–79)', deathSummary: 'Dead at 3:18:26 PM; Gun Fiend corpse slain by Denji', showInDeathsTable: true },
  5:  { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 10, Ch. 81: blasted apart by Makima’s “Bang.” holding Denji’s 17th birthday cake; body/head among followers in Ch. 83)', deathVol: 'Vol. 10 (Ch. 81)', deathSummary: 'Dead — blasted apart by Makima’s “Bang.” holding Denji’s birthday cake', showInDeathsTable: true },
  6:  { statusCat: 'alive', badge: 'Alive', statusRaw: 'Alive (Vol. 10: survives Gun Fiend attack; living in Denji & Power’s rented apartment)' },
  7:  { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 3, Ch. 24–25: entire body consumed by Ghost Devil contract saving Aki)', deathVol: 'Vol. 3 (Ch. 24–25)', deathSummary: 'Dead — entire body sacrificed to Ghost Devil saving Aki', showInDeathsTable: true },
  8:  { statusCat: 'alive', badge: 'Alive', statusRaw: 'Alive (Vol. 9–10: resigned from Public Safety; works at Family Burger and survives chaotic arcade date with Hero of Hell)' },
  9:  { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 4, Ch. 27: shot fatally in the forehead shielding Kobeni)', deathVol: 'Vol. 4 (Ch. 27)', deathSummary: 'Dead — shot fatally shielding Kobeni', showInDeathsTable: true },
  10: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 8, Ch. 65: sliced into 3 pieces by Darkness Devil in Hell; confirmed dead Vol. 9; among kneeling followers in Ch. 83)', deathVol: 'Vol. 8 (Ch. 65)', deathSummary: 'Dead — sliced apart in Hell by Darkness Devil (confirmed Vol. 9)', showInDeathsTable: true },
  11: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 8, Ch. 65: unmasked as six-eyed Galgali & impaled by Darkness Devil; confirmed dead Vol. 9; head beside body in Ch. 83)', deathVol: 'Vol. 8 (Ch. 65)', deathSummary: 'Dead — impaled in Hell by Darkness Devil (confirmed Vol. 9)', showInDeathsTable: true },
  12: { statusCat: 'other', badge: 'Unconfirmed', statusRaw: 'Unconfirmed (Ch. 83: kneeling silently among Makima’s 8 hallway followers after Hell injuries & Vol. 9 chaining)' },
  13: { statusCat: 'other', badge: 'Unconfirmed', statusRaw: 'Unconfirmed (Ch. 83: kneeling silently among Makima’s 8 hallway followers after losing both arms & Vol. 9 mind control)' },
  14: { statusCat: 'alive', badge: 'Alive', statusRaw: 'Alive (Vol. 10, Ch. 83–85: leads failed anti-Makima Hell Devil strike team raid; survives in ruined hall)' },
  15: { statusCat: 'alive', badge: 'Alive', statusRaw: 'Alive (Vol. 4: resigned to civilian life after Tokyo ambush)' },
  16: { statusCat: 'other', badge: 'Unconfirmed', statusRaw: 'Unconfirmed (Unseen after Vol. 3; most human Div. 4 agents died in Vol. 4 ambush)' },
  17: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 7, Ch. 56: ambushed & shot dead in car by Three Immortal Brothers; chained antemortem Vol. 9)', deathVol: 'Vol. 7 (Ch. 56)', deathSummary: 'Dead — shot in car ambush by Three Immortal Brothers', showInDeathsTable: true },
  18: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 7, Ch. 56: ambushed & shot dead in car by Three Immortal Brothers; chained antemortem Vol. 9)', deathVol: 'Vol. 7 (Ch. 56)', deathSummary: 'Dead — shot in car ambush by Three Immortal Brothers', showInDeathsTable: true },
  19: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 7, Ch. 56: ambushed & shot dead in car by Three Immortal Brothers)', deathVol: 'Vol. 7 (Ch. 56)', deathSummary: 'Dead — shot in car ambush by Three Immortal Brothers', showInDeathsTable: true },
  20: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 8, Ch. 64: petrified & shattered alongside Stone Devil by Darkness Devil in Hell)', deathVol: 'Vol. 8 (Ch. 64)', deathSummary: 'Dead — shattered in Hell by Darkness Devil', showInDeathsTable: true },
  21: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 8, Ch. 65: decapitated by Darkness Devil in Hell)', deathVol: 'Vol. 8 (Ch. 65)', deathSummary: 'Dead — decapitated in Hell by Darkness Devil', showInDeathsTable: true },
  22: { statusCat: 'alive', badge: 'Alive', statusRaw: 'Alive (Vol. 8, Ch. 70: survives Quanxi & Santa battles; last seen beside blindfolded Kishibe)' },
  23: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 6, Ch. 46–47: decapitated by Bomb at Division 2 facility)' },
  24: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 6, Ch. 47: decapitated by Bomb at Division 2 facility)' },
  25: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 6, Ch. 46: killed by Bomb’s exploding severed head)' },
  26: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 6, Ch. 46: incinerated with squad by Bomb)' },
  27: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 7, Ch. 60: decapitated by Quanxi during department store massacre)' },
  28: { statusCat: 'alive', badge: 'Alive • Hybrid', statusRaw: 'Alive — Weapon Hybrid (Impaled by Angel Devil in Vol. 6, Ch. 52; returns alive in Vol. 10, Ch. 86–88 in Div. 5; decapitated Ch. 88 — hybrids regenerate)', deathVol: 'Vol. 6 (Ch. 52)', deathSummary: 'Neutralized in Vol. 6 — returns alive in Vol. 10 (Weapon Hybrid)', showInDeathsTable: true },
  29: { statusCat: 'alive', badge: 'Alive • Hybrid', statusRaw: 'Alive — Weapon Hybrid (Crossbow/Arrow Hybrid; decapitated by Makima in Vol. 8, Ch. 70; returns alive in Vol. 10, Ch. 86–88 in Div. 5; cut down Ch. 87 — hybrids regenerate)', deathVol: 'Vol. 8 (Ch. 70)', deathSummary: 'Decapitated in Vol. 8 — returns alive in Vol. 10 (Weapon Hybrid)', showInDeathsTable: true },
  30: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 8, Ch. 70: Cosmos Fiend — permanently shatters Santa’s mind, then decapitated by Makima)', deathVol: 'Vol. 8 (Ch. 70)', deathSummary: 'Dead — decapitated by Makima after surrendering', showInDeathsTable: true },
  31: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 8, Ch. 65–69: killed in Hell by Darkness Devil; corpse turned into a doll by Santa Claus)', deathVol: 'Vol. 8 (Ch. 65)', deathSummary: 'Dead — killed in Hell by Darkness Devil (corpse turned into doll)', showInDeathsTable: true },
  32: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 8, Ch. 65–70: Long killed in Hell & made into doll; Stitched Fiend decapitated by Makima)', deathVol: 'Vol. 8 (Ch. 65–70)', deathSummary: 'Dead — Long slain in Hell; Stitched Fiend decapitated by Makima', showInDeathsTable: true },
  33: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 7, Ch. 58: neck snapped against a pole in Power’s car crash while disguised as Kurose)' },
  34: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 7, Ch. 58: silently killed in back alley by Hirofumi Yoshida)' },
  35: { statusCat: 'alive', badge: 'Alive', statusRaw: 'Alive (Vol. 8, Ch. 70: survives by faking the “Halloween!” trance to escape into the crowd)' },
  36: { statusCat: 'other', badge: 'Neutralized', statusRaw: 'Neutralized (Vol. 8, Ch. 63–70: unmasked as Doll Devil / Santa Claus; mind permanently broken into chanting “Halloween!” by Cosmo)', deathVol: 'Vol. 8 (Ch. 70)', deathSummary: 'Neutralized — mind permanently broken by Cosmo (“Halloween!”)', showInDeathsTable: true },
  37: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 8, Ch. 63–66: turned into doll & decapitated by Darkness Devil; head used by Makima for Hell Devil contract)', deathVol: 'Vol. 8 (Ch. 64)', deathSummary: 'Dead — decapitated in Hell by Darkness Devil', showInDeathsTable: true },
  38: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 8, Ch. 63–64: “sophisticated doll” Puppeteer; dies sacrificing heart & 3 children to summon Hell Devil)' },
  39: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 1: zombified and slaughtered by Chainsaw Man)' },
  40: { statusCat: 'alive', badge: 'Alive • Hybrid', statusRaw: 'Alive — Weapon Hybrid (Captured in Vol. 5; returns in Vol. 10, Ch. 86–88 in Div. 5; bisected Ch. 87 — hybrids regenerate)' },
  41: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 5, Ch. 38: head crushed by Snake Devil in custody — suspected involuntary suicide; chained antemortem Vol. 9)', deathVol: 'Vol. 5 (Ch. 38)', deathSummary: 'Dead — head crushed by Snake Devil in custody', showInDeathsTable: true },
  42: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 1: slashed by Denji/Pochita & burned)' },
  43: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 1: slaughtered by Chainsaw Man)' },
  44: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 1: sliced to pieces by Chainsaw Man)' },
  45: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 1: smashed flat by Power’s blood mallet)' },
  46: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 2: Bat slain by Chainsaw Man; Leech swallowed by Aki’s Fox Devil)' },
  47: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 3: core destroyed by Chainsaw Man after ~3 days nonstop)' },
  48: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 5–6: Assassin strangled by Reze; Typhoon shredded from within by Chainsaw Man)' },
  49: { statusCat: 'alive', badge: 'Alive • Hybrid', statusRaw: 'Alive — Weapon Hybrid (Vol. 10, Ch. 86–88: lassoed & slashed midair by Chainsaw Man — hybrids regenerate)' },
  50: { statusCat: 'alive', badge: 'Alive • Hybrid', statusRaw: 'Alive — Weapon Hybrid (Vol. 10, Ch. 86–88: lassoed & slashed midair by Chainsaw Man — hybrids regenerate)' },
  51: { statusCat: 'alive', badge: 'Alive • Hybrid', statusRaw: 'Alive — Weapon Hybrid (Vol. 10, Ch. 86–88: lassoed & slashed midair by Chainsaw Man — hybrids regenerate)' },
  52: { statusCat: 'alive', badge: 'Alive • Hybrid', statusRaw: 'Alive — Weapon Hybrid (Vol. 10, Ch. 86–87: decapitated by Chainsaw Man — hybrids regenerate)' },
  53: { statusCat: 'dead',  badge: 'Deceased', statusRaw: 'Deceased (Vol. 10, Ch. 84: full six-legged form sliced cleanly to pieces by true four-armed Chainsaw Man)', deathVol: 'Vol. 10 (Ch. 84)', deathSummary: 'Dead — sliced cleanly apart by Hero of Hell', showInDeathsTable: true },
  54: { statusCat: 'other', badge: 'Unconfirmed', statusRaw: 'Unconfirmed (Vol. 10, Ch. 83: kneeling silently among Makima’s 8 hallway followers)' }
};

export const VOL_META = [
  {
    num: 1,
    slug: 'vol-1',
    chapters: 'Ch. 1–7',
    arc: 'Introduction & Bat Devil Arc',
    spoiler: false,
    shortDesc: 'Denji and Pochita fuse after yakuza betrayal, entering Makima’s Public Safety Division 4 alongside Aki and Power.',
    groups: ['public-safety', 'yakuza-and-devils'],
    loreLinks: ['contracts-and-rules'],
    tldr: [
      'Betrayed and hacked apart by the yakuza and Zombie Devil, Denji fuses with Pochita via contract to return as Chainsaw Man.',
      'Makima recruits Denji as her “pet” in Public Safety’s Irregular 4th Section, assigning stoic veteran Aki Hayakawa to monitor him.',
      'Paired with Blood Fiend Power, Denji walks into the Bat Devil’s trap—then fights mid-air after watching Power lose her cat Meowy.'
    ],
    take: [
      'Volume 1 delivers one of shonen manga’s sharpest tonal hooks by grounding outrageous devil gore inside crushing poverty. Denji doesn’t dream of world peace or heroic status—he just wants jam on toast and someone to hold him, which makes his transition onto Makima’s leash hit twice as hard.',
      'By pivoting Power’s betrayal into quiet empathy over a missing cat, Fujimoto shows immediately that survival in Chainsaw Man runs on messy, transactional affection instead of neat morality. Even seven chapters in, the chilled edge behind Makima’s gentle voice feels far more menacing than any warehouse monster.'
    ]
  },
  {
    num: 2,
    slug: 'vol-2',
    chapters: 'Ch. 8–16',
    arc: 'Bat, Leech & Morino Hotel Arc',
    spoiler: false,
    shortDesc: 'Denji fights Bat, meets Aki’s Fox Devil (“Kon”), earns Makima’s Gun Devil wish, and enters the endless Floor 8 trap.',
    groups: ['public-safety', 'yakuza-and-devils'],
    loreLinks: ['contracts-and-rules', 'timeline'],
    tldr: [
      'Denji kills the Bat Devil, rescues Power and Meowy, and gets saved from the Leech Devil by Aki’s Fox Devil (“Kon”).',
      'Power moves into Aki’s apartment; when Denji feels empty hitting his first dream, Makima promises any one wish if he kills the Gun Devil.',
      'Division 4 enters Morino Hotel tracking Gun Devil flesh—where clocks freeze at 8:18 and the Eternity Devil demands Denji’s heart.'
    ],
    take: [
      'Volume 2 quietly builds Part 1’s emotional engine: the hollow quiet after touching a small dream versus the dangerous relief of being handed a bigger one. Makima weaponizes that emptiness with surgical calm, redirecting Denji from teenage curiosity straight toward the Gun Devil legend.',
      'Meanwhile, the brief snowy flashback of young Aki and Taiyo transforms Aki from a stiff rival archetype into a devastatingly human figure long before the series’ climax. Trapping an untested squad on Floor 8 flips monster action into claustrophobic psychological warfare.'
    ]
  },
  {
    num: 3,
    slug: 'vol-3',
    chapters: 'Ch. 17–25',
    arc: 'Eternity Devil & Katana Ambush',
    spoiler: true,
    shortDesc: 'Denji fights Eternity nonstop for three days, Division 4 throws a chaotic party, and coordinated gunmen devastate Tokyo—forcing Himeno’s ultimate sacrifice.',
    groups: ['public-safety', 'yakuza-and-devils'],
    loreLinks: ['contracts-and-rules', 'deaths'],
    tldr: [
      'Denji invents a “perpetual motion machine” by drinking the Eternity Devil’s blood for three straight days until it begs to die.',
      'After a messy welcome party and Himeno’s morning-after wingman pact with Denji, Makima departs on a bullet train to Kyoto.',
      'Simultaneous gunmen ambush Special Divisions 1–4 across Tokyo; Katana Man and Akane Sawatari force Himeno to give her entire body to save Aki.'
    ],
    take: [
      'Volume 3 is the bait-and-switch that cemented Chainsaw Man’s reputation for zero plot armor. The chaotic izakaya party and Himeno’s sunlit balcony breakfast feel just warm enough to lull readers into classic found-family comfort right before gunfire erupts across every district.',
      'Denji’s lunatic three-day war inside Eternity proves Kishibe’s warning in real time—sanity is a liability when fear feeds devils—while Himeno’s final contract turns Aki’s disciplined poise into looming grief. Closing with Makima shot point-blank on the Shinkansen freezes the entire story at maximum dread.'
    ]
  },
  {
    num: 4,
    slug: 'vol-4',
    chapters: 'Ch. 26–34',
    arc: 'Katana Man Counterattack Arc',
    spoiler: true,
    shortDesc: 'Surviving the train ambush, Makima crushes Tokyo’s gunmen from a Kyoto shrine, Kishibe trains Denji & Power, and Aki takes the Future Devil.',
    groups: ['public-safety', 'kyoto-miyagi-div2', 'yakuza-and-devils'],
    loreLinks: ['contracts-and-rules', 'major-devils', 'deaths'],
    tldr: [
      'Surviving the train ambush unharmed, Makima sacrifices death-row convicts atop a Kyoto shrine to remotely crush Tokyo’s gunmen flat.',
      'After Kobeni’s explosive street rescue and the Division 1–3 merger, Kishibe brutally drills Denji and Power as his “unbreakable toys.”',
      'Aki contracts with the Future Devil—who demands to watch Aki die “in the worst possible way”—as Division 4 storms the yakuza stronghold.'
    ],
    take: [
      'Volume 4 permanently transforms Makima from mysterious supervisor into cosmic dread. There are no loud energy blasts at the Kyoto shrine—only quiet folded hands, blindfolded convicts whispering names, and killers hundreds of kilometers away flattening into red splatters before she politely asks for clean clothes.',
      'Pairing that stillness with Kishibe’s cynical training creates Part 1’s signature contrast: slapstick bloodshed sitting inches from raw heartbreak. When Himeno’s sister hands Aki those folded letters, the cost of staying inside Public Safety feels painfully real.'
    ]
  },
  {
    num: 5,
    slug: 'vol-5',
    chapters: 'Ch. 35–43',
    arc: 'Stronghold Raid & Bomb Girl Arc',
    spoiler: true,
    shortDesc: 'Aki conquers the Ghost Devil, Denji splits Katana Man, enjoys a movie date with Makima, and meets Reze in the rain.',
    groups: ['public-safety', 'international-assassins', 'yakuza-and-devils'],
    loreLinks: ['contracts-and-rules', 'major-devils', 'deaths'],
    tldr: [
      'Guided by Himeno’s “Easy revenge!” cigarette, Aki drops his fear to decapitate Ghost while Denji splits Katana Man with a leg chainsaw.',
      'Denji and Aki hold an agonized groin-kicking “requiem” for Himeno; Makima reveals 6.4 kg of Gun Devil flesh now pulls toward its main body.',
      'After crying beside Makima at a marathon movie date, Denji meets Reze in a rainstorm—unaware she is a lethal Russian-singing killer tied to Typhoon.'
    ],
    take: [
      'Few manga volumes pull off two completely distinct tonal masterpieces back-to-back as smoothly as Volume 5. Its opening half brings blistering closure to the Katana Man arc—turning Aki’s final strike on Ghost and an absurd crotch-kick contest into an unexpectedly moving eulogy for Himeno.',
      'Then the second half exhales into tender cinema: one shared tear in a dark theater, a magic-trick white flower, and a midnight pool lesson that feels disarmingly gentle. That softness makes Reze’s sudden rooftop reversal hit like a freight train in pouring rain.'
    ]
  },
  {
    num: 6,
    slug: 'vol-6',
    chapters: 'Ch. 44–52',
    arc: 'Bomb Girl Arc Climax',
    spoiler: true,
    shortDesc: 'Reze transforms into Bomb, brings down a hurricane with Typhoon, and turns back toward Café Crossroads too late.',
    groups: ['public-safety', 'kyoto-miyagi-div2', 'international-assassins'],
    loreLinks: ['major-devils', 'deaths', 'timeline'],
    tldr: [
      'Reze bites off Denji’s tongue and transforms into the Bomb Devil hybrid, slaughtering Division 2 veterans before clashing with Denji and Beam.',
      'Typhoon levels Tokyo while Aki spends ~2 months of lifespan holding Angel’s bare hand—refusing to let another partner die before his eyes.',
      'Denji drags Reze underwater and offers to run away together; she abandons her train to meet him, only for Makima and Angel to ambush her (Hybrid note: neutralized, returns in Vol. 10).'
    ],
    take: [
      'Volume 6 wraps wild kinetic spectacle around Aesop’s Town Mouse and Country Mouse fable. Riding a giant flying shark into a hurricane and chaining oneself into dark ocean water reads like pure adrenaline, yet the lasting ache belongs to quiet choices—Aki grabbing Angel’s bare wrist and Reze letting the 11:08 bullet train leave without her.',
      'Makima’s cold speech about exterminating field rats crystallizes Part 1’s central cruelty: Denji never discovers Reze chose him, sitting alone chewing flowers until Power barges back in to drag him forward.'
    ]
  },
  {
    num: 7,
    slug: 'vol-7',
    chapters: 'Ch. 53–61',
    arc: 'International Assassins Arc',
    spoiler: true,
    shortDesc: 'Chainsaw Man goes viral globally, drawing America’s Immortal Brothers, Quanxi, Germany’s Santa Claus, and Master & Tolka.',
    groups: ['public-safety', 'kyoto-miyagi-div2', 'international-assassins'],
    loreLinks: ['contracts-and-rules', 'deaths', 'timeline'],
    tldr: [
      'Televised Chainsaw Man footage exposes Denji worldwide; Makima postpones Enoshima and deploys Miyagi, Kyoto, and Yoshida as bait-bodyguards.',
      'Angel reveals every Special Division devil recalls hearing Chainsaw’s roaring engine as the last sound before dying in Hell.',
      'Quanxi cuts down dozens of targets in an instant, Santa floods the mall with dolls, and Kishibe secretly writes Quanxi: “Makima is listening.”'
    ],
    take: [
      'Volume 7 widens the conflict from street-level turf wars into a global cold war centered on one sixteen-year-old boy. Despite introducing a huge international roster, every newcomer sticks immediately: Aldo’s cracking conscience, Quanxi’s exhausted devotion to her four fiends, and Master’s eerie joy over her first hamburger right beside a Curse nail.',
      'Kishibe’s silent notepad scribbles are the spine of the volume, quietly reframing a chaotic mall siege into a tense spy thriller where the scariest player might already be running the room.'
    ]
  },
  {
    num: 8,
    slug: 'vol-8',
    chapters: 'Ch. 62–70',
    arc: 'Hell & Darkness Devil Arc',
    spoiler: true,
    shortDesc: 'Master drops the entire store into Hell before the Primal Darkness Devil, then Denji ignites himself to halt Santa.',
    groups: ['public-safety', 'kyoto-miyagi-div2', 'international-assassins'],
    loreLinks: ['major-devils', 'deaths', 'timeline'],
    tldr: [
      'Master unmasks as the true Doll Devil (“Santa Claus”) and invokes the Hell Devil to drop the entire department store into Hell.',
      'The Primal Fear Darkness Devil slaughters Beam, Violence, Pingtsi, Long, Kusakabe, and Tamaki until Makima enters via Princi’s zipper to escape.',
      'Dousing himself in gasoline to counter Darkness regeneration, Denji wins before Cosmo shatters Santa—and Makima decapitates surrendered Quanxi (Hybrid, returns Vol. 10), Cosmo, and the stitched fiend beside blindfolded Kishibe.'
    ],
    take: [
      'Volume 8 stands as Part 1’s mythic and visual peak. Two kneeling rows of bisected astronauts beneath a sky tiled with doors instantly convey Primal Fear supremacy without needing a single power-level number, stripping every veteran hunter helpless in one frame of floating severed arms.',
      'Placing gasoline-torch Denji slamming Kobeni’s cursed Fiat 500 directly after cosmic horror captures Fujimoto’s fearless whiplash at its finest. And the nine-year flashback bonus makes Kishibe refusing to look while blood hits his blindfold utterly unforgettable.'
    ]
  },
  {
    num: 9,
    slug: 'vol-9',
    chapters: 'Ch. 71–79',
    arc: 'Gun Devil Arc',
    spoiler: true,
    shortDesc: 'A snowy Hokkaido trip cements the trio as a real family right before the Control Devil reveal and the Gun Fiend break Denji.',
    groups: ['public-safety'],
    loreLinks: ['major-devils', 'deaths', 'timeline'],
    tldr: [
      'Caring for traumatized Power and visiting Aki’s family grave turns the trio into a real family—prompting Aki to try pulling Division 4 out of the war.',
      'The U.S. President trades one year of every American’s lifespan to unleash the 20% Gun Devil against Makima—the Control Devil—at Nikaho at 3:18:21 PM.',
      'Chained into Makima’s flesh-halo ritual, Aki dies at 3:18:26 and returns as the Gun Fiend, forcing weeping Denji to kill him through Aki’s snowball-fight delusion.'
    ],
    take: [
      'The Gun Devil arc is where Part 1 completes its devastating turn from dark comedy into modern tragedy. Spending the opening chapters on fragile domestic care—guarding Power’s bath, eating rotten grave offerings, watching snow in Hokkaido—makes every millisecond of the Nikaho slaughter and Aki’s quiet withdrawal plea feel unbearable.',
      'The dramatic irony of young Aki laughing inside a gentle childhood snowball fight while Chainsaw Man begs him to turn back amid shattered blocks and bleeding civilians is peak visual storytelling. When the Future Devil chuckles overhead, Denji has survived the battle and lost everything that made living feel warm.'
    ]
  },
  {
    num: 10,
    slug: 'vol-10',
    chapters: 'Ch. 80–88',
    arc: 'Control Devil Arc',
    spoiler: true,
    shortDesc: 'Makima breaks Pochita’s contract with Power’s “Bang.”, unleashes true four-armed Chainsaw Man (Hero of Hell), and deploys all seven Weapon Hybrids.',
    groups: ['public-safety', 'international-assassins'],
    loreLinks: ['major-devils', 'deaths', 'timeline'],
    tldr: [
      'Broken after Aki’s death, Denji begs to become Makima’s obedient dog—only for her to kill Power with “Bang.” holding his 17th birthday cake and expose his father’s death behind the door.',
      'Kishibe’s strike team summons the Hell Devil, unleashing Pochita’s true four-armed Hero of Hell form—revealed to erase eaten devils’ names from past, present, and memory.',
      'After a chaotic Family Burger and arcade “date” with Kobeni, Makima summons Special Division 5 (all seven Weapon Hybrids, incl. Reze and Quanxi) and blasts Chainsaw Man into space.'
    ],
    take: [
      'Volume 10 is arguably the sharpest emotional execution in modern shonen. Opening on Denji staring blankly at a “Winner” popsicle stick before Makima dismantles every scrap of warmth he ever built turns the whole series’ premise inside out—making Power’s quiet birthday cake knock hit even harder than the explosions that follow.',
      'Yet Fujimoto refuses to let despair turn pretentious: placing cosmic concept-erasure lore directly beside Kobeni weeping over a squished floor burger and hitting a 62-combo dance score is pure tonal audacity. Launching Chainsaw Man into orbit only for him to rip out his own heart on reentry seals Volume 10 as absolute peak spectacle.'
    ]
  }
];

export const CHAR_GROUPS = [
  {
    slug: 'public-safety',
    title: 'Public Safety Division 4 & Veterans',
    shortTitle: 'Division 4',
    ids: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
    intro: 'Core members of Tokyo’s Special Division 4, non-human Devil Extermination agents, Captain Kishibe, and key early allies (all statuses unified through Volume 10).'
  },
  {
    slug: 'kyoto-miyagi-div2',
    title: 'Kyoto, Miyagi, Division 2 & Private Hires',
    shortTitle: 'Kyoto & Div. 2',
    ids: [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27],
    intro: 'Security reinforcements from Kyoto and Miyagi Division 2, civilian-sector specialist Hirofumi Yoshida, and Division 2 veterans from the Bomb Girl and International Assassins arcs.'
  },
  {
    slug: 'international-assassins',
    title: 'International Assassins, Reze & Div. 5 Hybrids',
    shortTitle: 'Assassins & Hybrids',
    ids: [28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 49, 50, 51, 52],
    intro: 'Soviet Bomb hybrid Reze, Quanxi and her four fiends from China, America’s Three Immortal Brothers, Master and Tolka, Germany’s Santa Claus doll, and Makima’s four additional Division 5 Weapon Hybrids (Vol. 10).'
  },
  {
    slug: 'yakuza-and-devils',
    title: 'Yakuza Faction & Major Arc Devils',
    shortTitle: 'Yakuza & Devils',
    ids: [39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 53, 54],
    intro: 'Denji’s yakuza creditor, Katana Man (Samurai Sword), Akane Sawatari, every major arc devil across Volumes 1–6, the Hell Devil, and Makima’s kneeling hallway followers from Volume 10.'
  }
];

export const HOME_FAQS = [
  {
    q: "How does the Gun Devil's 20% attack work?",
    spoiler: true,
    a: "Summoned on September 12, 1997 off the coast of Nikaho, Akita Prefecture at 3:18:21 PM after the U.S. President traded one year of every American citizen's lifespan to kill Makima, the 20% Gun Devil automatically shoots a bullet through the head of every adult male within ~1,000m and every child aged 0–12 within ~1,500m. At 3:18:24 PM, it shoots through the heart of every living thing born in January, February, March, May, June, August, September, November, or December within ~1km."
  },
  {
    q: "Who really defeated the Gun Devil and who holds its body?",
    spoiler: true,
    a: "In Volume 9, Makima reveals the Gun Devil was already defeated, unconscious, and confined long before the story began. Its body is split geopolitically: 20% held by America, 28% by the Soviet Union, 11% by China, 4% by other nations, and 37% scattered as flesh fragments held by devils worldwide. Governments secretly manufacture firearms while blaming Gun Devil contracts."
  },
  {
    q: "How do devil contracts and reincarnation work?",
    spoiler: false,
    a: "Devil contracts are strictly binding agreements: if one party fulfills its end, the other must obey or die, and fiends or devils cannot form contracts with each other. Devils never truly die—when killed on Earth they revive in another form in Hell, and when killed in Hell they return to Earth without memories of Hell, except every Special Division devil recalls hearing Chainsaw's roaring engine sound right before dying in Hell."
  },
  {
    q: "What is Makima's true identity and full ability list (Vols. 1–10)?",
    spoiler: true,
    a: "Makima is the Control Devil. She forces anyone she deems lesser to obey absolute orders, suppresses/erases memories, borrows hearing from rats and birds, manifests from rat swarms, crushes targets remotely from Kyoto, enters Hell via Princi's zipper, fires finger-gun “Bang.” blasts (killing Power and launching Chainsaw Man into space), and chains living/dead allies together. Her contract with the Prime Minister transfers any attack on her into illnesses and accidents among Japanese citizens."
  },
  {
    q: "Why did Denji kill Aki Hayakawa in Volume 9?",
    spoiler: true,
    a: "On September 12, 1997, Aki was placed under Makima's control contract and recorded dead at 3:18:26 PM during the Gun Devil battle. The fleeing portion of the defeated Gun Devil possessed Aki's corpse as the Gun Fiend and rang Denji's doorbell. Makima told Denji to fight without thinking, forcing a weeping Denji to impale Aki while Aki experienced a gentle childhood snowball-fight delusion."
  },
  {
    q: "Why does Pochita's true Hero of Hell form awaken in Volume 10?",
    spoiler: true,
    a: "Makima deliberately gave Denji a loving found family (Aki & Power) solely to destroy it—forcing Denji to kill Aki, murdering Power with “Bang.” holding his 17th birthday cake, and exposing that Denji killed his abusive father in self-defense. That breaks Pochita's “live a normal life” contract, unleashing the four-armed Hero of Hell, whose bites erase eaten devils' names and concepts from past, present, and memory."
  },
  {
    q: "How does the Darkness Devil's power work?",
    spoiler: true,
    a: "A transcendent Primal Fear devil in Hell that has never experienced death and surpasses the Gun Devil. Merely appearing overwhelms fiends with dread, severs every target's arms instantaneously, slices enemies with invisible attacks and demonic speech, shatters the Stone Devil, and inflicts fatal internal trauma. Consuming a shard of its flesh grants instant regeneration in darkness—countered only by intense bright light and fire."
  },
  {
    q: "Are Reze and Quanxi permanently dead after Volumes 6 and 8?",
    spoiler: true,
    a: "No. Both are Weapon Hybrids (Bomb and Crossbow) and return alive in Volume 10 (Ch. 86–88) under Makima in Special Division 5 alongside Katana Man, Spear, Whip, Longsword, and Flamethrower. Hybrids regenerate when revived; Quanxi's fiends (Pingtsi, Long, Cosmo, and the stitched fiend) died permanently."
  }
];

export const KNOWN_CANON_FLAGS = [
  'Scope covers Volumes 1–10 (Ch. 1–88) • Vol. 11 Finale (Ch. 89–97) Coming Soon.',
  'All character badges, filter attributes, card statuses, and /lore/deaths/ summary rows now generate from one source of truth (CHAR_CANON_STATE).',
  'Nov. 18 Gun Devil table sums to 1,123,457 across 8 named locations vs. Makima’s “almost 1.2 million” — labeled explicitly as a partial list.',
  'Reze (Vol. 6) and Quanxi (Vol. 8) are Weapon Hybrids who return alive in Vol. 10 (Ch. 86–88) under Division 5.',
  'Skin Devil (Vol. 7 recap): Contains "(including scars and voice/memories?)" — unconfirmed mechanic; verify against official panels.',
  'Curse Devil stab count (Vol. 3 vs Vol. 7–8): Aki’s sword counts 3→2→1→0; Master’s text states "four times" (3 undetected pricks + 4th "Zero!").',
  'Terminology drift: Vol. 1 uses "Devilman", "Muscle Demon", and "Nyako", while Vols. 2–10 use "Fiend", "Muscle Devil", and "Meowy."',
  'Nov. 18 year (Vol. 2): Text says "13 years ago, November 18" while Vol. 9 dates Nikaho as Sept. 12, 1997.',
  'Card count vs individuals: 54 character cards cover 61 individuals (#25, #27, #32, #46, #48 pair two; #54 groups three).'
];
