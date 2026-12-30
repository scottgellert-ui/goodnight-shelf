/* writer.js - asks Claude for the story and for paintings of unusual things, and checks what comes back */
const LESSONS = ['Surprise us', 'Being kind', 'Being brave', 'Sharing', 'Trying again', 'Telling the truth', 'Being patient', 'Being yourself', 'Saying thank you', 'Working together', 'Big feelings', 'Looking after nature', 'Listening'];
const AGES = { little: ['2 to 4', '22 to 34 words a page. Short, musical sentences and concrete words. Sounds a child can join in with.'], middle: ['5 to 7', '45 to 62 words a page. Clear sentences with a few delicious new words and some dialogue.'], big: ['8 to 12', '70 to 92 words a page. Richer vocabulary, real dialogue, gentle humour and a proper problem to think through.'] };
const SPARKS = ['something small has gone missing and the search changes the searcher', 'a job that only works if it is done slowly', 'a visitor who does not know the rules here', 'a map that is wrong in a useful way', 'a sound nobody can explain', 'a promise that turns out harder to keep than to make', 'something broken that becomes better than new', 'a very shy someone who has to be waited for', 'a night market, a parade or a festival that nearly does not happen', 'a door, gate or lid that opens only for a surprising reason', 'an invention with one funny flaw', 'a message that arrives for the wrong person', 'a place that is falling asleep and needs a hand', 'a race that nobody ends up wanting to win', 'a collection with one empty space', 'growing or building something from almost nothing', 'a swap that keeps leading to other swaps', 'the last trip of the day of an unusual ferry, tram or cart'];
const listNames = a => a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

const SCENERY = /^(the )?(moon|stars?|sun|sky|trees?|grass|path|bed|beds|house|houses|sea|ocean|water|lake|hills?|mountains?|snow|sand|blankets?|pillows?|clouds?|rain|garden|forest|fence|river|window|night|shadows?|flowers?|leaves|castle|street|lights?|waves?|fireflies|quilt|floor|wall)$/i;
const propFor = n => matchThing(n) || matchThing(n.replace(/s$/, '')) || { kind: 'gift', odd: 1 };
const FORMAT = `Use exactly this plain layout, with no markdown and no JSON:
IDEAS: three completely different funny problems, under 10 words each, separated by |
PLAN: the funniest one, under 45 words: the problem, who tries what, the clue, what fixes it.
KEY: the one thing the story is about | alive if it walks, talks or has feelings, otherwise object
TITLE: 2 to 6 words
LESSON: one plain sentence for the parent
TALK: a short question to chat about | another
CHOICE: the question at the end of page 5 | option A, under 6 words | option B, under 6 words
PAGE 1
TEXT: the words, all on one line
SCENE: setting | time | weather | mood | shot
POSES: one per child, separated by commas
SHOWS: requested things and extras in the picture, separated by commas, or none
TAP: target | invitation | what happens
PAGE 2
(and so on to PAGE 10. Pages 6 and 7 follow option A.)`;
/* how it should sound: the first pages of one of the app's own stories */
const VOICE = `PAGE 1. The short way home went through a small red door in a big stone wall. Sam turned the handle. "No," said the door. Sam let go of the handle. "I beg your pardon?" said Sam. "No," said the door. "Not today. Not you. Not anybody. Go away."
PAGE 3. The bear leaned on the door. The bear leaned harder. The door did not move, but the wall did, a bit, and everybody had to push it back quickly before anyone noticed. The owl flew over the top to open it from the other side. "No," said the other side of the door.
PAGE 5. "Creeeeak," went the door, when it thought nobody was listening. Sam looked at the hinges. They were brown and crusty. "Does that hurt?" asked Sam. The door did not say no. It did not say anything.`;
const TONES = { any: ['Surprise us', ''], cosy: ['Cosy', 'hushed, tender and cosy'], funny: ['Funny', 'properly funny: silly logic, comic timing, a running joke that pays off'], adventure: ['Adventure', 'a brisk adventure with somewhere to get to and a sense of wonder, still safe and calm by the end'], mystery: ['Mystery', 'a small mystery with fair clues and a satisfying, kind answer'], rhyme: ['Rhyming', 'told in natural, bouncy rhyming couplets with a steady beat, never forcing a word to make the rhyme'] };
const SOMEWHERE = ['a tram depot after closing', 'an island that moves', 'the back of a very tall wardrobe', 'a greenhouse at midnight', 'a library that lends out weather', 'a rooftop post office', 'a river that changes its mind', 'a lighthouse with too many stairs', 'a night garden that opens at bedtime', 'a mountain hut with one spare chair', 'a museum of lost gloves', 'a paddock full of sleeping kites', 'a very deep tide pool', 'a bakery for birds', 'a dry creek bed waiting for rain', 'a clock tower where nobody agrees on the time', 'a floating market', 'an orchard that grows umbrellas', 'a tunnel under the garden', 'a railway carriage in a field'];
const SOMEONE = ['a ferry captain who is afraid of getting wet', 'a moth who collects light', 'a retired cloud', 'a very polite echo', 'an inventor who only makes tiny things', 'a tune looking for its last note', 'a shadow that arrived early', 'a pelican with a full diary', 'a star on its first night', 'a goat who knows shortcuts', 'a kettle with opinions', 'a map-maker who has never left home', 'a bunyip who is shy about singing', 'a snail delivering something urgent', 'a statue who would like to sit down', 'a hat with nobody under it'];
const one = a => a[Math.random() * a.length | 0];
function storyPrompt(d, recent) {
  const th = THEMES[d.theme] && d.theme !== 'surprise' ? THEMES[d.theme] : null, tone = TONES[d.tone]?.[1];
  return `Write one original picture book story for a parent to read aloud tonight. It should be so good that the child asks for it again tomorrow: funny, clear and warm, with a real plot.

HEROES (exact names; on nearly every page; they solve it): ${d.kids.map(k => `${k.name} (${{ she: 'she/her', he: 'he/him', they: 'they/them' }[k.pro] || 'no pronoun given, so use the name'})`).join('; ')}
THE CAST THE FAMILY CHOSE (each needs a proper part): ${d.things.map(t => t.name + (t.desc ? ` (${t.desc})` : '')).join('; ')}
${th ? `WORLD: ${th.say}. Stay in it until page 9.` : `WORLD: your choice. Ideas to borrow or ignore: ${one(SOMEWHERE)}; ${one(SOMEONE)}.`}
LESSON: ${d.lesson === 'Surprise us' ? 'one warm, positive lesson that suits the plot' : d.lesson}. Someone does it. Nobody says it.
AGE: ${AGES[d.age][0]}. ${AGES[d.age][1]}
${tone ? `FEEL: ${tone}.` : ''}
${recent.length ? 'ALREADY ON THEIR SHELF, so do something different: ' + recent.join('; ') : ''}

THE PLOT
1. Page 1: one odd, funny problem that a four year old could explain in a sentence, happening right now, and it matters to a hero. No scene setting first.
2. Page 2: they go after it. Plant one small clue in plain sight, without pointing at it.
3. Pages 3 and 4: the cast try to fix it. Each one fails in a way only THEY could, because of what they are. The failing is the joke, it has a result that you can see, and it makes things a bit worse or a bit sillier.
4. Page 5: everyone is stuck. A hero stops, looks or listens, and spots the clue. End on a real choice between two good ideas.
5. Pages 6 and 7: idea A, step by step, with one surprise nobody saw coming.
6. Page 8: it works, because of the clue. The biggest, funniest, happiest moment.
7. Page 9: going home, quieter, with one last small joke. Page 10: asleep, and one short line that nods to page 1.
Every page happens because of the page before. Everybody is kind. No villains, no danger.
- The answer must be clever or silly, something the child could have guessed. It is NOT that somebody was sad, lonely, shy, left out or unnoticed and needed a kind word, a song or a hug. That has been done too often.
- Make it make sense. Things behave the way they really do, except for the one funny impossible thing. Everyone stays where the last page left them unless the words say they moved.

THE KEY THING. The story is about one thing or creature. It must be one of the cast, or come from the EXTRAS list, spelled the same way, because it is drawn on every page that mentions it. If it comes alive, it is drawn with a face, arms and legs.

THE VOICE. This is how it should sound. Match its plainness, timing and deadpan jokes. Do not reuse its door, its plot or its lines.
${VOICE}

- Say what people do and say. Do not explain the joke, or the feeling, or the meaning.
- Short, ordinary words. A funny line lands best at the end of the page.
- Lots of talking, and each voice different. Someone is always getting something slightly wrong.
- Use the cast's names naturally, with "the" and small letters where that reads better: the chicken man, the ghost with hair.
- Do not use: refrains or repeated catchphrases, similes stacked up, lists of smells, glowing, shimmering, twinkling, "warm as", "soft as", whispering for no reason, invented quaint surnames, or sentences that only sound pretty.
- Check every pronoun. Never correct yourself in the text. Australian English.
- For a branded character, write an original, gentle creature of that sort.

THE PICTURES must match the words exactly.
- setting: ${SETTINGS.join(', ')}. ${th ? `Mostly ${th.places.join(', ')}.` : ''} Use four or more, and let the words say where we are.
- time: ${Object.keys(TIMES).join(', ')}. weather: ${WEATHERS.join(', ')}. mood: ${MOODS.join(', ')}. shot: wide, medium or close.
- poses: ${POSES.join(', ')}. Page 10 is bedroom, night, asleep, and all sleep. No other page uses sleep.
- Page 10 shows this exactly: the heroes asleep in ${HOMES[homeOf(d)].say}, with the cast asleep on the floor around it. The words must fit that picture. Only the heroes are in the bed.
- SHOWS: every one of the cast, the key thing and any extra that this page's words mention or that is standing there, spelled exactly as given. If the words mention it, show it. If it is not in SHOWS, do not mention it. At most 2 extras on a page besides the key thing. Extras may ONLY come from this EXTRAS list, so build the story from them: ${window.CUPBOARD || ''}. At most 4 different extras in the book, counting the key thing.
- TAP: a hero's name or something in SHOWS | an invitation starting "Tap", under 9 words | what happens, under 10 words.

${FORMAT}`;
}
/* the other way the story could have gone, written once the main story is finished */
function otherPrompt(d, story) {
  return `Here is a picture book for reading aloud.\n\n${story.pages.map((p, i) => `PAGE ${i + 1}. ${p.text}`).join('\n')}\n\nOn page 5 the child can choose "${story.choice.a}" or "${story.choice.b}". Pages 6 and 7 above follow the first. Write the two pages that follow "${story.choice.b}" instead. They must lead naturally into page 8 as it stands, have their own small surprise, be the same length, and sound the same: plain, funny, deadpan, no fancy phrases.
Settings: ${SETTINGS.join(', ')}. Times: ${Object.keys(TIMES).join(', ')}. Weather: ${WEATHERS.join(', ')}. Moods: ${MOODS.join(', ')}. Poses: ${POSES.join(', ')}. In SHOWS use only: ${[...d.things.map(t => t.name), ...story.art.map(a => a.name)].join(', ')}.

Use exactly this layout and nothing else:
PAGE 6B
TEXT: the words, all on one line
SCENE: setting | time | weather | mood | shot
POSES: one for each of ${d.kids.map(k => k.name).join(', ')}, separated by commas
SHOWS: names, or none
TAP: target | invitation starting with Tap | what happens
PAGE 7B
(the same again)`;
}
function parseStory(t, d) {
  t = t.replace(/\*\*|^#+\s*/gm, ''); const g = k => (t.match(new RegExp(`^\\s*${k}:\\s*(.+)$`, 'im')) || [])[1]?.trim() || '', bar = s => s.split('|').map(x => x.trim()), P = {};
  for (const m of t.matchAll(/^\s*PAGE\s+(\d+)\s*(B?)\s*:?\s*$([\s\S]*?)(?=^\s*PAGE\s+\d+\s*B?\s*:?\s*$|(?![\s\S]))/gim)) { const b = m[3], f = k => (b.match(new RegExp(`^\\s*${k}:\\s*([\\s\\S]*?)(?=^\\s*(?:TEXT|SCENE|POSES|SHOWS|TAP):|(?![\\s\\S]))`, 'im')) || [])[1]?.trim() || ''; if (!f('TEXT') || !f('SCENE') || !/^\s*SHOWS:/im.test(b)) continue; const s = bar(f('SCENE').toLowerCase()), tp = bar(f('TAP')); P[m[1] + m[2].toUpperCase()] = { text: f('TEXT').replace(/\s+/g, ' ').slice(0, 1100), setting: s[0], time: s[1], weather: s[2], mood: s[3], shot: s[4], poses: f('POSES').toLowerCase().split(/\s*,\s*/), shows: f('SHOWS').split(/\s*,\s*/).filter(x => x && !/^none\.?$/i.test(x)), touch: { target: tp[0], ask: tp[1], done: tp[2] } }; }
  return { raw: t, key: bar(g('KEY')), title: g('TITLE'), lesson: g('LESSON'), talk: bar(g('TALK')).filter(Boolean), choice: bar(g('CHOICE')), cover: bar(g('COVER')), P, head: /^\s*PAGE\s+1\s*:?\s*$/im.test(t), done: new Set([...t.matchAll(/^\s*PAGE\s+(\d+)\s*(B?)\s*:?\s*$/gim)].map(m => m[1] + m[2].toUpperCase()).slice(0, -1)), n: Array.from({ length: 10 }, (_, i) => P[i + 1]).filter(Boolean).length };
}
const same = (a, b) => a.toLowerCase().replace(/^(the|an?)\s+/, '').replace(/s$/, '') === b.toLowerCase().replace(/^(the|an?)\s+/, '').replace(/s$/, '');
/* adds whatever has been written so far to the story, without touching pages already there */
function growStory(story, s, d, complete) {
  const names = d.kids.map(k => k.name), art = story.art, alive = /alive/i.test(s.key[1] || ''), kn = (s.key[0] || '').replace(/^(the|an?)\s+/i, '').replace(/[.]$/, '').toLowerCase().slice(0, 34);
  if (kn && s.head && !story.key) { story.key = kn; if (!names.some(n => same(n, kn)) && !d.things.some(t => same(t.name, kn))) { const m = propFor(kn); if (alive && m.kind !== 'gift' && OB[m.kind]) m.mods = { ...(m.mods || {}), face: 1, limbs: 1, arms: 1 }; let a = art.find(q => same(q.name, kn)); if (!a) art.unshift(a = { name: kn, ...m }); a.key = 1; } }
  const says = (low, n) => { const w = n.toLowerCase().replace(/^(the|an?|old|little|big|friendly)\s+/, ''), l = w.split(' ').pop(); return new RegExp(`\\b(${[w, l].map(x => x.replace(/[^a-z0-9 '-]/g, '')).join('|')})(e?s)?\\b`).test(low); };
  const fix = (p, last) => { const low = p.text.toLowerCase(), things = d.things.filter(t => p.shows.some(x => same(x, t.name)) || low.includes(t.name.toLowerCase())).map(t => t.name).slice(0, 5), props = art.filter(q => q.key && (last ? 0 : says(low, q.name) || p.shows.some(x => same(x, q.name)))).map(q => q.name); for (const x of p.shows.map(v => v.replace(/^(the|an?)\s+/i, '').replace(/[.]$/, '').toLowerCase().slice(0, 34))) if (!things.some(t => same(t, x)) && !names.some(n => same(n, x)) && !d.things.some(t => same(t.name, x)) && !SCENERY.test(x) && props.length < 3 && !props.some(q => same(q, x))) { let a = art.find(q => same(q.name, x)); if (!a) { if (art.length > 5 || !(matchThing(x) || matchThing(x.replace(/s$/, '')))) continue; art.push(a = { name: x, ...propFor(x) }); } props.push(a.name); }
    for (const q of art) if (!last && props.length < 3 && !props.includes(q.name) && says(low, q.name)) props.push(q.name);
    const all = [...names, ...things, ...props], tg = all.find(n => same(n, p.touch.target || '')) || names[0];
    return { text: p.text, setting: clampList(p.setting, SETTINGS, 'meadow'), time: TIMES[p.time] ? p.time : 'dusk', weather: clampList(p.weather, WEATHERS, 'clear'), mood: last ? 'asleep' : p.mood === 'asleep' ? 'sleepy' : clampList(p.mood, MOODS, 'happy'), poses: last ? ['sleep'] : names.map((_, i) => p.poses[i] === 'sleep' ? 'sit' : clampList(p.poses[i], POSES, 'stand')), things, props, shot: ['wide', 'medium', 'close'].includes(p.shot) ? p.shot : '', touch: { target: tg, ask: (p.touch.ask || `Tap ${tg}`).slice(0, 90), done: (p.touch.done || 'A little sparkle!').slice(0, 90) } }; };
  let grew = false; const put = (L, i, k, last) => { if (!L[i] && s.P[k] && (complete || s.done.has(k))) { L[i] = fix(s.P[k], last); grew = true; } };
  for (let i = 0; i < 10; i++) put(story.pages, i, String(i + 1), i === 9); put(story.alt, 0, '6B'); put(story.alt, 1, '7B');
  if (!story.title && (s.title && /^\s*(LESSON|TALK|CHOICE):/im.test(s.raw) || s.head)) { const co = s.cover; story.title = (s.title || 'A Story for Tonight').replace(/^"|"$/g, '').slice(0, 70);  story.cover ||= { setting: clampList((co[0] || '').toLowerCase(), SETTINGS, 'meadow'), time: TIMES[(co[1] || '').toLowerCase()] ? co[1].toLowerCase() : 'dusk', things: d.things.filter(t => same(t.name, co[2] || '')).map(t => t.name).concat(d.things.map(t => t.name)).filter((v, i, A) => A.indexOf(v) === i).slice(0, 2) }; grew = true; }
  if (s.head && !story.lesson) { story.lesson = s.lesson.slice(0, 240) || ' '; story.talk = s.talk.slice(0, 2); story.choice = s.choice.length > 2 ? { q: s.choice[0], a: s.choice[1], b: s.choice[2] } : null; }
  return grew;
}
const newStory = () => ({ title: '', cover: null, pages: Array(10).fill(null), alt: [null, null], choice: null, lesson: '', talk: [], art: [] });

/* paintings of things the app has never seen, one line per shape so a cut-off answer still counts */
const okPath = d => d.length < 1800 && /^[Mm][MmLlHhVvCcSsQqTtAaZz0-9eE\s,.\-+]*$/.test(d);
const ALIVE = /\b(monster|creature|animal|bird|bear|cat|dog|dragon|fairy|mermaid|person|man|woman|boy|girl|captain|king|queen|prince|princess|witch|wizard|robot|snowman|scarecrow|gnome|elf|giant|troll|alien|pirate|doll|toy|teddy|saur|fish|crab|bug|beetle|worm|pet)s?\b/i;
const LAYOUT = `Reply in exactly this layout and nothing else. One header per picture, then one shape per line as colour, kind, path. Kind is shape, fur (fluffy edge) or line3 (an open stroke 3 wide, any width from 2 to 12).
PICTURE: exact name | small, medium or big compared with a child | ground or air
#c94f3d shape M40 150C40 110 160 110 160 150Z
#33243d line4 M80 90Q100 104 120 90`;
function drawPrompt(list) {
  return `Draw this for a children's picture book: ${list.map(x => x.name + (x.desc ? ` (${x.desc})` : '')).join('; ')}

FIRST, build it from the app's own pictures. Anything alive (a creature, a person, a monster, a toy, a made-up character) MUST be built this way. Reply with only one USE line:
USE: name | picture | #colour or same | extras
picture is one of: ${Object.keys(AN).filter(k => k !== 'puppy').join(', ')}, ${Object.keys(Monsters.B).join(', ')}, ${Object.keys(Monsters.LOOK).join(', ')}, ptero, monster, ${Object.keys(PEOPLE).join(', ')}, whale, dolphin, shark, fish, octopus, ${Object.keys(OB).filter(k => !/^(hatbox|gift|raincloud|cloudlet|easel|monster)$/.test(k)).join(', ')}.
Or, for a person with the head of an animal or thing, or an animal in clothes: person with X head, where X is one of those pictures.
extras, separated by commas, or none: legs 1 to 12, heads 2 or 3, wings, rainbow, glasses, human legs, arms, face, hair long #hex, hair curly #hex, hair spiky #hex, hair pigtails #hex, dress, pyjamas, child, hat pirate, hat wizard, hat crown, hat party, hat chef, hat hero, hat straw, hat beanie, hat explorer.
Examples: USE: Gerald the zebra king | zebra | same | hat crown
USE: Fishy Dave | person with fish head | same | none
USE: Mr Toast | sandwich | same | human legs, arms, face

ONLY for an object that none of those come close to, draw it yourself with 12 to 18 flat shapes. The canvas is 200 by 200, y pointing down. It stands on y=196, centred on x=100, at least 160 tall or wide, and faces right. Big shapes that make the outline first, back to front, then the 4 or 5 parts that make it that thing and nothing else, then light and dark details. Smooth C and Q curves, whole numbers, short paths. My painter adds shading and pen outlines. Soft, rich colours, no pure black or white. No face. Every part must touch the part it joins. No letters or words. For a branded character, draw an original creature of that sort.

${LAYOUT}`;
}
function parseArt(t, names) {
  const out = {}; let cur = null; const who = x => names.find(n => same(n, x.trim())) || (names.length === 1 ? names[0] : names[Object.keys(out).length]);
  for (const l of t.split('\n')) {
    const hy = l.match(/^\W*USE:\s*([^|]+)\|\s*person with (?:an? )?(\w+) head\s*\|\s*(#[0-9a-f]{6})?[^|]*\|?\s*(.*)$/i); if (hy) { const n = who(hy[1]), b = matchThing(hy[2]) || (OB[hy[2]] || AN[hy[2]] ? { kind: hy[2] } : null), x = hy[4].toLowerCase(), hat = x.match(/hat (\w+)/); if (n && b) out[n.toLowerCase()] = { kind: 'hybrid', head: b.kind, col: hy[3], kid: /child/.test(x) ? 1 : 0, out: /dress/.test(x) ? 'dress' : /pyjamas/.test(x) ? 'pyjamas' : 'overalls', cloth: '#3f86b5', mods: hat ? { hat: hat[1] } : {}, used: 1 }; cur = null; continue; }
    const u = l.match(/^\W*USE:\s*([^|]+)\|\s*(\w+)\s*\|\s*(#[0-9a-f]{6})?[^|]*\|?\s*(.*)$/i); if (u) { const n = who(u[1]), k = Object.keys({ ...AN, ...OB, ...Monsters.B, ...Monsters.LOOK, ...PEOPLE, ptero: 1, whale: 1, dolphin: 1, shark: 1, fish: 1, octopus: 1 }).find(q => q.toLowerCase() === u[2].toLowerCase()); if (n && k) { const m = {}, x = u[4].toLowerCase(), hat = x.match(/hat (pirate|wizard|crown|party|chef|hero|straw|beanie|explorer)/); const lg = x.match(/(?<!human )legs (\d+)/), hd = x.match(/heads (\d)/); if (AN[k]) { if (lg) m.legs = Math.min(12, Math.max(1, +lg[1])); if (hd) m.heads = Math.min(3, Math.max(1, +hd[1])); if (/glasses/.test(x)) m.specs = 1; } if (/human legs/.test(x) && OB[k]) m.limbs = 1; if (/arms/.test(x)) m.arms = 1; if (/face/.test(x)) m.face = 1; const hr = x.match(/hair (\w+)\s*(#[0-9a-f]{6})?/); if (hr) m.wig = { st: ['long', 'curly', 'spiky', 'pigtails', 'short', 'bun', 'braids', 'afro'].includes(hr[1]) ? hr[1] : 'long', hair: hr[2] || '#8a5a44', c: '#ee8a6a' }; if (/wings/.test(x)) m.wings = 1; if (/rainbow/.test(x)) m.rainbow = 1; if (hat) m.hat = hat[1]; out[n.toLowerCase()] = { kind: k, col: u[3], mods: m, used: 1 }; } cur = null; continue; }
    const h = l.match(/^\W*PICTURE:\s*([^|]+)\|?\s*(\w*)\s*\|?\s*(\w*)/i); if (h) { const n = who(h[1]); cur = n ? out[n.toLowerCase()] = { kind: 'drawn', size: h[2].toLowerCase(), air: h[3].toLowerCase() === 'air', shapes: [] } : null; continue; }
    const m = l.trim().match(/^(#[0-9a-f]{6})\s+(shape|fur|line)\s*(\d*)\s+(M.+)$/i); if (m && cur && okPath(m[4].trim()) && cur.shapes.length < 44) { const d = m[4].trim(); cur.shapes.push({ d, fill: m[1], ...(m[2].toLowerCase() === 'line' ? { line: Math.max(1, Math.min(14, +m[3] || 3)) } : {}) }); }
  }
  for (const k in out) if (!out[k].used && out[k].shapes.length < 5) delete out[k]; else delete out[k].used; return out;
}
const FATAL = ['cancelled', 'not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed', 'rate_limited', 'session_expired', 'refused'];
/* draws each thing in one quick go, and shows it shape by shape as it arrives */
async function paintThings(sample, list, signal, careful, onStep) {
  await Promise.all(list.map(async x => {
    const take = t => { const a = parseArt(t, [x.name])[x.name.toLowerCase()]; if (a) { for (const k of ['shapes', 'col', 'mods']) delete x[k]; Object.assign(x, a); } return !!a; };
    for (let k = 0; k < 2 && !painted(x); k++) { let n = 0, t = ''; try { const r = await sample(drawPrompt([x]), { signal, modelTier: 'default', effort: 'low', cache: false, onText: u => { t = u.text; const c = (t.match(/^#[0-9a-f]{6} /gim) || []).length; if (c >= n + 4 && c > 6) { n = c; if (take(t.slice(0, t.lastIndexOf('\n') + 1))) { x.v = (x.v || 0) + 1; onStep?.(); } } } }); take(r.text); } catch (e) { take(e.text || t); console.warn('paint', e.code, e.message); if (FATAL.includes(e.code)) break; } }
  }));
}
/* writes in the background. raw is what an earlier try already wrote; onGrow runs whenever a page is ready */
async function writeBook(sample, d, story, prompt, raw, { signal, onGrow }) {
  let text = raw || '', err = null, s = parseStory(text, d); if (growStory(story, s, d)) onGrow(text);
  for (let k = 0; k < 4 && !story.pages.every(Boolean); k++) {
    if (signal.aborted) throw { code: 'cancelled' }; const had = text, n0 = s.n; let t = '', last = '';
    const p = n0 ? `${prompt}\n\nYou have already written this much:\n\n${had}\n\nCarry on from the first page that is missing or unfinished, in the same layout. Start with its PAGE line and do not repeat finished pages.` : prompt;
    const step = (txt, whole) => { t = txt; text = n0 ? had + '\n' + t : t; s = parseStory(text, d); if (growStory(story, s, d, whole)) onGrow(text); };
    /* if nothing at all has come back in good time, ask again */
    const c = new AbortController(), off = () => c.abort(); signal.addEventListener('abort', off); let slow = 0; const best = k === 0 && !n0, dog = best && setTimeout(() => { if (!/^\s*(IDEAS|PLAN|TITLE):/im.test(t)) { slow = 1; c.abort(); } }, 15000);
    try { const r = await sample(p, { signal: c.signal, modelTier: 'default', effort: 'medium', cache: false, onText: u => { const mark = (u.text.match(/^\s*(PAGE\s|LESSON:|TALK:)/gim) || []).length + ''; if (mark !== last) { last = mark; step(u.text); } else t = u.text; } }); step(r.text, !r.truncated); } catch (e) { err = e; step(e.text || t); if (!slow && FATAL.includes(e.code)) throw e; } finally { clearTimeout(dog); signal.removeEventListener('abort', off); }
  }
  if (!story.pages.every(Boolean)) throw err || { code: 'unfinished', message: `got ${story.pages.filter(Boolean).length} of 10 pages` };
}
/* pages 6 and 7 the other way round. If they never come, the story simply has no choice in it */
async function writeOther(sample, d, story, signal) {
  if (!story.choice) { story.alt = null; return; } let t = ''; try { t = (await sample(otherPrompt(d, story), { signal, modelTier: 'default', effort: 'low', cache: false })).text; } catch (e) { t = e.text || ''; }
  growStory(story, parseStory(t, d), d, true); if (!story.alt?.[0] || !story.alt?.[1]) { story.alt = null; story.choice = null; }
}
