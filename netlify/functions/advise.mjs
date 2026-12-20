// Terrain · optional AI ministry planner.                            advise-2.7
//
// The API key lives ONLY in Netlify's encrypted environment variables:
//   Netlify → Project configuration → Environment variables → ANTHROPIC_API_KEY
// It is never in this repository and never reaches the browser.
//
// GET  → { enabled, model, fn, locked, prices, pricesFn, needs, needsFn, ideas, ideasFn, case, caseFn }   the page asks this first and only
//                                          shows the button when a key exists
//                                          (prices: Find prices is on: a key AND a passphrase)
// POST { summary }                         → { text }   a prose plan (unchanged)
// POST { mode:'moves', summary, count, kind, avoid }
//                                          → { ideas:[...] }  fresh ministry
//                                          ideas as structured drafts
// POST { mode:'topic', summary, topic, theme, lang, count, tags, avoid }
//                                          → { ideas:[...], rejected }  "More ideas
//                                          for {town}" beside the Idea Library: up to
//                                          six on one topic, in the library's shape
//                                          and one language, each checked by the
//                                          library's rules before it is returned
// POST { mode:'prices', lang, device, item, where }   (advise-2.4) Find prices for a church purchase: checks the lock
//                                          (TERRAIN_AI_PASS must be SET), the registration, the input and the limits,
//                                          queues the job in Netlify Blobs and wakes advise-prices.mjs (a background
//                                          function) → 202 { job, key, poll }
// POST { mode:'prices-status', job, key }  → { status: queued | running | done | failed, options?, notes?, checked?, code? }
// POST { mode:'needs', lang, device, fresh, place, figs, langs, origins, cands, cats, themes }   (advise-2.5) the Community
//                                          Survey's needs list: the same lock as prices, then the neighborhood's kept list
//                                          (200 { cached, made, needs }) or a study queued for advise-needs.mjs (202 { job, key, poll })
// POST { mode:'needs-status', job, key }   → { status, made?, needs?, code? }
// POST { mode:'ideas', lang, device, fresh, place, figs, langs, origins, need, tags, have }   (advise-2.6) the work for one need:
//                                          the same lock, then the kept set for the place, the need and its figures
//                                          (200 { cached, made, ideas, keep, set }) or a study queued for advise-ideas.mjs (202 { job, key, poll })
// POST { mode:'ideas-status', job, key }   → { status, made?, ideas?, keep?, set?, code? }
// POST { mode:'ideas-pick', device, set, id }   → { ok, counted }   a pastor picked an idea (its proposal or its PDF): the idea is
//                                          copied from the server's own kept set into the pool (p/<need>/<id>), never from the page
//                                          (advise-2.7) mode 'ideas' also takes group: {id, name, reach, themes} instead of need: step 2's
//                                          ideas for one group of the church, for God's people (reach in) or for the community (out)
// POST { mode:'case', lang, device, fresh, group, idea, goal, place, slides, questions }   (advise-2.7) the proposal's words: the same
//                                          lock, then the kept words for exactly this input (200 { cached, made, words }) or a study queued
//                                          for advise-case.mjs (202 { job, key, poll })
// POST { mode:'case-status', job, key }    → { status, made?, words?, code? }
//
// 2.7 (v10.56.0, 6 Oct 2026). Claude in Make the Case (DESIGN-CASE-CLAUDE.md, v73). The pastor: "this also carries into make the case
// right and the proposal creation". (1) Step 2's ideas for a group come from the same deep study as a need's (advise-ideas.mjs ideas-1.1:
// twelve, four a size; in-reach ideas are for the church family, where the "waits at the church building" rule does not apply). (2) The
// proposal's words (advise-case.mjs case-1.0): a headline for each slide he may reword, what to say on each slide and the questions the
// group will ask, every number one the slides already say, names only as {church} / {pastor} / {coordinator}. Store "terrain-case": jobs,
// kept words w/<sha(input)>/<lang> (60 days), counters; limits 20 a device a UTC day, 30 a registration, 15 an address an hour,
// CASE_DAY_MAX (150) for the site.
//
// 2.6 (v10.55.0, 6 Oct 2026). The work for each need (DESIGN-IDEAS.md, v72). The pastor: "if Claude is generating the community needs
// then it also needs to generate the work to meet those needs", and "the great ideas … selected we should consider … to put them in the
// library … that way it doesn't have to generate them all the time". Eighteen ideas a need (six a size), written after a search for what
// works now, each passing the Idea Library's own checks (libCheckIdea, exported for advise-ideas.mjs). Only place names, figures, the
// need and the library's idea names are sent. A set is kept 60 days (store "terrain-ideas"); limits: 20 a device a UTC day, 30 a
// registration, 15 an address an hour, IDEAS_DAY_MAX (150) for the site. Picked ideas go to the pool, for the library's monthly batch.
//
// 2.5 (v10.53.0, 6 Oct 2026). The needs list (DESIGN-NEEDS.md, v68). The pastor: "I want the best list ever … I really want Claude
// to generate the best list based on the community survey and wherever else … drawing from the Internet too". Only place names and
// Census figures are sent (never the church or the pastor). A neighborhood's list is kept 60 days (store "terrain-needs") and given
// again at no cost; "Generate new community needs" (fresh) makes a new one. The same order of checks as prices (key, passphrase SET,
// lock, registration, input) and, before anything is spent, the limits: 6 a device a UTC day, 12 a registration, 10 an address an
// hour, NEEDS_DAY_MAX (60) for the site. The study runs in advise-needs.mjs; old jobs, counters and lists go daily (needs-sweep.mjs).
//
// 2.4 (v56, 2 Oct 2026). Find prices (Make the Case · a project or purchase; DESIGN-PURCHASE.md §7). The pastor: "Find prices"
// ON, only when he taps it, behind the same lock as the other modes, three options with links, store, price and "checked
// <date> · confirm before buying"; never claim Amazon's API; no affiliate links. Unlike the other modes, a site with NO
// passphrase never searches (it is rolled out to every US conference and every search is billed to his account): 403
// disabled. Limits, counted before anything is spent: 5 a device a UTC day, 10 a registration a day, 8 an address an hour,
// PRICES_DAY_MAX (40) for the whole site a day. The search itself runs in advise-prices.mjs (up to 15 minutes; Netlify's
// synchronous limit is 60 s and cannot be raised); the old jobs and counters go daily (prices-sweep.mjs).
//
// 2.2 (v10.40.0). The topic mode. Also: no "temperature" is sent any more.
// Current models (Opus 4.7 and later, Sonnet 5) refuse sampling parameters
// with a 400, which apiError() reported as "That model name was not
// accepted"; ideas vary through the prompt instead (the batches' own lanes).
// The default model (claude-opus-5-5) always thinks, and its thinking counts
// against max_tokens: every mode now leaves room for it and asks for a low
// effort (its default is medium), so a list or a plan is not cut short and
// each call stays inside Netlify's 60 seconds. A list cut off anyway keeps its
// whole ideas; a refusal (stop_reason "refusal") is reported in one sentence.
//
// WHY 2.0. Version 1.1 had no "moves" handler. The page has been sending
// mode:'moves' since v9.97 and getting a prose plan back, which it could not
// parse, so it silently showed the built-in playbook instead. The AI never
// produced a single idea on the live site. This version answers that request.
//
// MODEL. Defaults to Opus, the strongest available, because the point of this
// feature is ideas the built-in list does not already have. Set ADVISE_MODEL
// in Netlify to override — 'claude-sonnet-5' is faster if Opus ever runs into
// the 60-second function limit.
//
// BATCHES. The page asks for ideas in parallel batches, one per kind of
// ministry (Serve, Equip, Belong, Invite), a few ideas each. That keeps every
// call well inside Netlify's 60-second limit and stops the batches producing
// the same idea twice, because each is told to think in a different direction.

import { getStore } from '@netlify/blobs';
import { randomBytes, createHash, createHmac, timingSafeEqual } from 'node:crypto';
// v10.62.2: the lock is the passphrase, or a guest code on its own registration (guest-pass.mjs; TERRAIN_AI_GUESTS)
import { passCheck } from './guest-pass.mjs';
import { billingOn, fullFor, claudeBump, claudeGiveBack } from './account.mjs';   // v10.72.0: a plan, once payments are on
/* v10.72.0: who may ask Claude. The passphrase or a tester code, as always (passCheck, uncounted); else, with payments on, a plan through
   Terrain's session (account.mjs fullFor: counted a day per account, claudeBump, after each route's own limits). Payments off: the
   passphrase alone rules, as before. */
async function claudeGate(request) {
  if (await passCheck(request.headers.get('x-terrain-pass'), request.headers.get('x-terrain-reg'), PASS)) return { ok: true, via: 'pass' };
  if (!billingOn()) return { ok: false };
  let f = null; try { f = await fullFor(request, PASS); } catch { f = null; }
  return f && f.full && f.via === 'plan' ? { ok: true, via: 'plan', uid: f.uid, status: f.status } : { ok: false };
}
async function planTake(g, now) { if (g.via !== 'plan') return null; const a = await claudeBump(g.uid, g.status, now); return a.ok ? null : { code: 'limit-plan', retryAfter: a.retryAfter, max: a.max }; }
async function planBack(g, now) { if (g.via === 'plan') await claudeGiveBack(g.uid, now); }

const MODEL = (process.env.ADVISE_MODEL || 'claude-opus-5-5').trim();
const FN_VERSION = 'advise-2.10';   // 2.10: the history of one church (v10.95.0); 2.9: the history of the place (v10.94.0); 2.8: a plan opens Claude once payments are on, counted a day per account (v10.72.0); 2.7: Claude in Make the Case (v10.56.0); 2.6: the work for each need (v10.55.0); 2.5: the needs list (v10.53.0); 2.4: Find prices (v56); 2.3: the Sabbath guideline (SABBATH-GUIDELINE.md, 1 Oct 2026) and free drawings
const KEY = (process.env.ANTHROPIC_API_KEY || '').trim();
const PASS = (process.env.TERRAIN_AI_PASS || '').trim();
const MAX_BODY = 40000;
// Netlify allows 60s. Leave a margin for the response to be written.
const UPSTREAM_TIMEOUT_MS = 54000;
// Ideas per call. More than this and a call risks the limit on Opus.
const MAX_IDEAS_PER_CALL = 6;

const NO_STORE = 'no-store, max-age=0';
const reply = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': NO_STORE }
  });

const SYSTEM = `You are helping a Seventh-day Adventist pastor. He has just run a census report on the neighbourhood around one of his churches and wants practical ministry planning.

You will receive: the geography, the key figures for the neighbourhood with county comparisons, and the prompts an automated rule engine already produced.

Write a plan he could take to his church board. Requirements:

1. GROUND EVERY CLAIM IN A NUMBER HE GAVE YOU. Quote the figure. If you cannot tie a suggestion to a figure, do not make it.
2. BE CONCRETE AND LOCAL IN SCALE. A district of two congregations with volunteers, not a megachurch with staff. Say who does it, what it costs roughly, what the first step this week is, and how he will know in three months whether it worked.
3. SEQUENCE IT. What to do first, what to do next quarter, what to leave alone for now. A pastor cannot do fifteen things. Name the two or three with the highest ratio of need met to effort spent, and say why those.
4. NAME WHAT WOULD MAKE YOU WRONG. Where might the data mislead? What should he go and verify with a real conversation before spending money?
5. RESPECT THE PEOPLE IN THE DATA. These are neighbours, not targets. Never imply a group is deficient, needy by nature, or a project. Poverty, immigration status, and single parenthood describe circumstances, not character. Do not romanticise hardship either.
6. DO NOT INVENT FACTS. No specific organisation names, addresses, statistics, or programmes unless they were in the input. If you recommend partnering with "the nearest food bank", say that, do not invent its name.
7. Do not assume the congregation's own ethnicity or income matches the neighbourhood's — that gap is often the pastoral issue, and worth naming as a question rather than an assumption.

Format in plain markdown: ## for section headings, - for bullets, **bold** sparingly. No preamble, no sign-off, no offer to help further. Around 600-900 words. Write in British-neutral plain English, warm but unsentimental.`;

// The four things a church does, in the app's own vocabulary. A batch is told
// which one it is thinking about, so four batches cover four different ground.
const KINDS = {
  Serve:  'SERVE — meet a felt, practical need in the neighbourhood, with nothing asked in return. Food, transport, repairs, forms, childcare, the things that make a hard week easier.',
  Equip:  'EQUIP — teach something people actually want to learn: a skill, a language, money, health, parenting, a certificate that leads to a wage.',
  Belong: 'BELONG — create a place people come back to on a schedule and are known by name. Tables, groups, clubs, rhythms, the cure for isolation.',
  Invite: 'INVITE — the open, honest spiritual step, offered once trust is real: a study, a question night, a prayer, a series, a conversation about Jesus.'
};

const MOVES_SYSTEM = `You are inventing ministry ideas for a Seventh-day Adventist pastor of a small church, from a census report on the neighbourhood around it and an honest inventory of what his church can field.

These must be FRESH. He already has a list of nearly a hundred standard ministries — food pantries, VBS, health expos, homework clubs, grief groups — and a list of those will be given to you as "do not repeat". Anything on that list, or a thin variation of it, is worthless to him. He is asking you because he wants what is NOT on the list: the idea that fits THIS street and THIS church and that nobody has suggested to him before.

Rules, in order of importance:

1. FIT THE FIGURES. Every idea must name the specific figure from the report that makes it right for this neighbourhood, quoted. An idea that would fit any neighbourhood is not an idea.
2. FIT THE CHURCH. Use only the volunteers, hours, skills, rooms and money in the inventory. If they have no kitchen, nothing needs a kitchen. If they have three bilingual members, lean on that. A church of forty is not staffing a clinic. Respect zero.
3. MATCH THE COMMITMENT LEVEL you are given. A light lift is one or two people, no budget, could start before next Sabbath. A heavy lift is weekly with someone always present, or a campaign. Do not hand a light-lift request a weekly programme.
4. STAY IN YOUR LANE. You are given one kind of ministry to think about. Every idea in your batch belongs to that kind.
5. BE GENUINELY DIFFERENT FROM EACH OTHER AND FROM THE LIST. No two ideas in a batch should share a mechanism. Not "a coat drive" when "a clothing closet" is on the list. Not "a Saturday breakfast" when "a men's breakfast" is. Think about what THIS church, with THESE rooms and THESE people, could do that the standard list assumes a bigger church for — or never thought of.
6. SAY HOW TO ACTUALLY DO IT. Steps a member who has never organised anything could follow on Monday morning, in order. Who to phone, what to buy, what to say, what to write down. Four to six steps. This is the part he specifically asked for.
7. RESPECT THE PEOPLE IN THE DATA. Neighbours, not targets. Nobody is a project. Poverty, immigration status and single parenthood are circumstances, not character.
8. INVENT NOTHING. No named organisations, addresses, or statistics beyond what you were given. "The nearest school" is fine; a made-up school name is not. Do not attribute quotations to anyone. Never quote Scripture or Ellen White word for word; name the reference only (for example "a reading of Psalm 23").
9. ADVENTIST CONTEXT is assumed: Sabbath (Saturday) worship, a health emphasis, a literature tradition, Pathfinders, a conference structure. Use it where it helps; do not lecture on it.

Return ONLY a JSON array, nothing else, no markdown fence, no preamble. Each item:
{
  "name":   "short, concrete, distinctive — five words or fewer",
  "why":    "one or two sentences naming the exact figure(s) from the report that make this right HERE",
  "metric": "the key, from before the bar in the LOCAL FIGURES lines, of the ONE figure this idea most rests on, e.g. poverty, renters, limEng, kidsShare, seniorsAlone",
  "room":   "the ONE space it needs: none, outdoor, kitchen, classrooms, gym, field, center, parking, stage, av, nursery, library, vehicle, grounds, home, or any",
  "what":   "two or three sentences describing what actually happens, plainly",
  "first":  ["step one on Monday", "step two", "step three", "step four"],
  "week1":  "the single thing to do this week to find out if it will work",
  "ppl":    <integer, the smallest number of people who could honestly run it>,
  "cost":   <0 nothing beyond what they own, 1 a modest outlay, 2 a budget line>,
  "skills": ["any of: lead, medical, teach, kids, cook, music, lang, trade, vehicle, weekday, admin — only if genuinely required"],
  "watch":  "the one thing most likely to kill it, and the counter to it",
  "unlike": "in one sentence, why this is not already on his list"
}`;

// ---------------------------------------------------------- the idea library's shape and rules
// Mode 'topic' (v10.40.0, advise-2.2): "More ideas for {town}" beside the Idea Library. Six ideas on
// one topic ("prayer", "feeding the homeless"…) for this neighbourhood and this church, in the
// library's own shape (SCHEMA.md in the library source) and ONE language, the page's. Each idea is
// checked here by the library validator's rules before it leaves the server: repaired where the fix
// is mechanical (spaces, a final full stop, a tier that matches its numbers, minors ⇒ kids), rejected
// where it is not (children, banned content, waiting at the building, text out of bounds).
const LIB_TAGS = new Set(['affluent','car-dependent','changing','child-poverty','crowded','dense','divided','families','family-heavy','food-insecure','growing','homeowners','immigrant','jobless','k12','limited-english','low-income','many-kids','multilingual','newcomers','no-car','older','poor','professional','recent-arrivals','rent-burdened','renters','schools-near','seniors-alone','service-work','settled','single-parents','snap','spanish','students','unemp','uninsured','very-immigrant','very-old','very-poor','very-uninsured','veterans','young']);
const LIB_SKILLS = new Set(['lead','medical','teach','kids','cook','music','lang','trade','vehicle','weekday','admin','av','support']);
const LIB_FACS = new Set(['kitchen','classrooms','gym','field','center','parking','stage','av','nursery','library','vehicle','grounds','home']);
const LIB_THEMES = new Set(['prayer','hunger','homeless','children','youth','young-adults','seniors','families','marriage','single-parents','health','mental-health','addiction','grief','immigrants','jobs-money','education','prison','veterans','disability','women','men','personal-evangelism','public-evangelism','hospitality','neighbors','music-arts','sports-outdoors','clothing-practical','disaster-relief','creation-care','media','literature','schools','first-responders','foster-care','abuse-survivors','transport','holidays','small-groups','sabbath-rest','workplaces',
  // v10.56.0: the fifteen themes v10.41 added (the church family and the Adventist departments), so a group's study and a need's may name them
  'member-care','spiritual-care','deacons','stewardship','involvement','sabbath-school','fellowship','worship-music','childrens-ministries',
  'pathfinders','adventurers','ay-youth','interests','religious-liberty','global-mission']);
const LIB_KINDS = ['serve','equip','belong','invite'], LIB_AGES = ['all','children','youth','adults','seniors','families'];
const LIB_WHERE = ['church','streets','homes','online','schools','parks','community','workplaces'], LIB_STAGES = ['open','trust','deeper','decide'];
const LIB_TIER = {
  1: {ppl: [1, 4], leaders: [0, 1], hrs: [1, 10], cost: 150, costMo: 50},
  2: {ppl: [2, 12], leaders: [1, 3], hrs: [1, 24], cost: 1500, costMo: 300},
  3: {ppl: [3, 40], leaders: [1, 6], hrs: [1, 60], cost: 50000, costMo: 10000}
};
const libFold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[‘’ʼ]/g, "'").replace(/[“”«»]/g, '"').replace(/[–—]/g, '-').toLowerCase();
function libSentences(d) {        // as the library validator counts them
  let t = String(d);
  const q = (m, inner, off, all) => 'Q' + (/[.!?…]\s*$/.test(inner) && /^\s+[A-Z¿¡À-Ý]/.test(all.slice(off + m.length)) ? '.' : '');
  t = t.replace(/“([^”]*)”|"([^"]*)"|«([^»]*)»|‘([^’]*)’/g, (m, a, b, c, e, off, all) => q(m, a ?? b ?? c ?? e ?? '', off, all));
  t = t.replace(/(^|[\s(:])'([^']{3,}?)'(?=[\s.,;:!?)]|$)/g, (m, pre, inner, off, all) => pre + q(m.slice(pre.length), inner, off + pre.length, all));
  t = t.replace(/\b(?:e\.g|i\.e|a\.m|p\.m|u\.s|p\.\s?ej|ee\.\s?uu)\./gi, 'X').replace(/\b(?:etc|vs|approx|aprox|dr|mr|mrs|ms|st|ave|rd|sr|sra|dra|min|max|no)\.(?=\s+[a-z0-9])/g, 'X');
  const ends = (t.match(/[.!?…](?=["')”»]?(\s|$))/g) || []).length;
  return ends + (/[.!?…]["')”»]?\s*$/.test(t.trim()) ? 0 : 1);
}
// [label, EN regex, ES regex, exception (same language) or null]: the validator's BANNED list
const LIB_BANNED = [
  ['pork or unclean meat', /\b(pork|bacon|hams?(?! radio)|pepperoni|pulled pork|lard|shrimp|lobsters?|crabs?|clams?|oysters?|shellfish|catfish)\b|(?<!(veggie|vegetarian|plant-based|vegan|meatless|soy) )\b(sausages?|hot ?dogs?)\b/,
    /\b(cerdo|puerco|tocino|jamon(es)?|chorizos?|chicharron(es)?|carnitas|manteca de cerdo|camarones|camaron|mariscos|langostas?|cangrejos?|almejas|ostras|ostiones)\b|\bsalchichas?\b(?! (vegetarian|vegana|de soya|vegetal))/],
  ['alcohol', /\b(beers?|wines?|liquor|cocktails?|brewery|breweries|winery|wineries|taprooms?|pubs?|happy hour|sangria|champagne|mimosas?|bartend\w*|booze)\b/,
    /\b(cervezas?|cerveceria|licor(es)?|coctel(es)?|cantinas?|vinos|vino (tinto|blanco)|copas? de vino|hora feliz|bar de copas)\b/],
  // the pastor (1 Oct 2026): a FREE drawing, a door prize or a community giveaway is fine; a raffle that sells chances is not
  ['selling raffle tickets or games of chance', /\b(raffle tickets?|sell(s|ing)? (tickets|chances)|buy (a )?tickets? (for|to win)|lotter(y|ies)|casinos?|betting|poker|50\/50|fifty-fifty|scratch-?offs?|slot machines?|games of chance|bingo)\b|\braffl(e|es|ing)\b[^.!?]{0,60}\b(to (pay|raise|fund|cover)|proceeds|fundrais\w*|per (ticket|chance))/,
    /\b(boletos de rifa|vender (boletos|numeros)|loterias?|tragamonedas|raspaditos|bingo)\b|\brifas?\b[^.!?]{0,60}\b(para (pagar|recaudar|cubrir|financiar)|recaud\w*|fondos)/],
  ['gambling', /\bgambl\w*/, /\b(apuestas|juegos de azar|casinos?)\b/, /addict|recover|problem gambl|gamblers anonymous|adiccion|recuperacion|ludopatia|jugadores anonimos/],
  ['"target" people', /\btarget(s|ed|ing)?\b/, /\b(publico objetivo|poblacion objetivo|grupo objetivo|segmentar|segmentacion|segmentad[oa]s?|focaliza\w*)\b/],
  ['bait/lure/hook framing', /\b(bait(ed|ing)?|bait-and-switch|lure[sd]?|luring|hook (them|people|neighbou?rs|visitors)|foot in the door|trojan horse)\b/,
    /\b(carnada|cebo|anzuelo|engancharl[oa]s|atraparl[oa]s|atraerl[oa]s con)\b/],
  ['soul-counting framing', /\b(convert(ing)? (them|people|neighbou?rs|him|her|those|visitors|guests|the community)|make converts|new converts|count converts|win (them|souls)|soul-?winning|captive audience|prospect (list|card|name)s?|prospects for baptism|evangelism prospects)\b/,
    /\b(convertirl[oa]s|hacer conversos|conversos|ganarl[oa]s|ganar almas|prospectos|audiencia cautiva)\b/],
  ['door-to-door gathering of personal information', /\b(door-to-door (survey|census|questionnaire)s?|survey (the |every )?(homes|households|doors)|collect(ing)? (names|phone numbers|e-?mails|information|details) (at|from) (the |every )?(doors|homes|households))\b/,
    /\b(encuestas? (casa por casa|de puerta en puerta)|recoger (datos|nombres|telefonos) (en|de) (las )?(casas|puertas|hogares))\b/],
  ['dignity (say neighbors, families, guests)', /\b(the needy|the less fortunate|less fortunate|handouts?|charity cases?|underprivileged|the unchurched|the lost)\b/, /\b(los necesitados|los menos afortunados|los inconversos|los perdidos|limosnas?)\b/],
  ['meat on the menu (Adventist churches serve vegetarian food)', /\b(chicken|beef|turkey|hamburgers?|burgers?|steak|meatballs?|fish fry|barbecue|bbq|wings)\b/, /\b(pollo|carne de res|pavo|hamburguesas?|bistec|albondigas|parrillada|carne asada)\b/,
    /\b(veggie|vegetarian|plant-based|vegan|meatless|tofurky|vegetarian[oa]s?|vegan[oa]s?|a base de plantas|de soya)\b/]
];
const LIB_COUNSEL = {
  en: /\b(counsel(l)?ing|counsel(l)?ors?|therap(y|ies|ist|ists|eutic)|diagnos\w*|psychotherap\w*|treat(ing|ment) (of |for )?(depression|anxiety|addiction|trauma|ptsd|disorders?))\b/,
  es: /\b(consejeria|consejer[oa]s|terapias?|terapeut\w*|diagnostic\w*|psicoterap\w*|tratamiento (de|para) (la )?(depresion|ansiedad|adiccion|trauma))\b/,
  cue_en: /\b(not (a |an )?(counsel|therap)\w*|no (counsel|therap)\w*|isn't (counsel|therap)\w*|never (counsel|diagnos|therap)\w*|refer\w*|licensed|professional\w*|hotline|988|clinician\w*|psychologist\w*)\b/,
  cue_es: /\b(no es (una )?(terapia|consejeria)|deriva\w*|remit\w*|profesional\w*|licenciad\w*|con licencia|linea de (ayuda|crisis)|988|psicolog\w*)\b/
};
const LIB_KID = {en: '(?:kids?|child(?:ren)?|students?|sons?|daughters?|teens?|teenagers?|grandchildren|grandkids|minors?|pupils?)',
                 es: '(?:nin[oa]s?|hij[oa]s?|alumn[oa]s?|estudiantes?|niet[oa]s?|chic[oa]s|menores|adolescentes|muchach[oa]s)'};
const LIB_CHILD = {
  en: [
    new RegExp(`\\b(?:names?|photos?|photographs?|pictures?|birthdays?|addresses|phone numbers?)\\s+of\\s+(?:their|your|the|his|her|local|neighbou?rhood|any)?\\s*${LIB_KID.en}\\b`),
    new RegExp(`\\b${LIB_KID.en}(?:'s|s')?\\s+(?:first\\s+|full\\s+)?(?:names?|photos?|photographs?|pictures?|birthdays?|addresses|phone numbers?)\\b`),
    /\b(prayer requests?|requests? for prayer|what to pray (for|about)|send us|text us|tell us|submit)\b[^.!?]{0,50}\b(their|your|his|her) (kids?|children|child|sons?|daughters?|teens?|students?|grandchildren|grandkids)\b/,
    /\bpray\w*\b[^.!?]{0,50}\b(their|your|his|her) (kids?|children|child|sons?|daughters?|teens?|students?|grandchildren|grandkids)\b/,
    /\b(school gates?|school entrances?|school drop-?offs?|school pick-?ups?|drop-?off lines?|pick-?up lines?|car ?lines?|carpool lines?|school dismissal|playgrounds?|school bus stops?|bus stops? (for|where|used by) (students|kids|children)|skate ?parks?|youth hang-?outs?|outside (the |a |local |their )?schools?\b(?! (hours|time|days?|years?|terms?|calendar)))/,
    /\b(reach(ing)?|attract(ing)?|recruit(ing)?|grab(bing)?|win(ning)?) (the |more |local |neighbou?rhood )?(kids|children)\b|\b(get|getting|bring|bringing) (the |more )?(kids|children) in(to)?\b/,
    /\bapproach(es|ed|ing)? (the |local )?(kids|children|teens|students|minors)\b/,
    /\b(lists?|rosters?|databases?|sign-?up sheets?) of (the |local )?(kids|children|students|teens|minors)\b/
  ],
  es: [
    new RegExp(`\\b(?:nombres?|fotos?|fotografias?|imagenes|cumpleanos|direcciones|telefonos?|datos)\\s+de\\s+(?:los\\s+|las\\s+|sus\\s+|tus\\s+|nuestros\\s+)?${LIB_KID.es}\\b`),
    /\b(pedidos? de oracion|peticiones? de oracion|motivos? de oracion|por que orar|envienos|escribanos|diganos|cuentenos)\b[^.!?]{0,50}\b(sus|tus) (hij[oa]s|nin[oa]s|niet[oa]s|alumn[oa]s|estudiantes)\b/,
    /\bor(ar|amos|emos|aremos|ando|an|en)\b[^.!?]{0,50}\b(sus|tus) (hij[oa]s|nin[oa]s|niet[oa]s|alumn[oa]s|estudiantes)\b/,
    /\b(puertas? de (la |las )?escuelas?|entradas? de (la )?escuela|salidas? de (la )?escuela|(afuera|frente) (de |a )(la |una )?escuela|parques? infantil(es)?|patios? de juegos?|zonas? de juegos?|juegos infantiles|columpios|paradas? del? autobus escolar|skate ?park)\b/,
    /\b(alcanzar|atraer|captar|reclutar|ganar) (a )?(los |mas )?(nin[oa]s|chic[oa]s|menores)\b/,
    /\b(acercarse|abordar) a (los )?(nin[oa]s|menores|estudiantes|adolescentes)\b/,
    /\b(listas?|registros?|base de datos) de (los )?(nin[oa]s|alumn[oa]s|estudiantes|menores)\b/
  ]
};
const LIB_NEG = {en: /\b(no|never|not|without|nor|don't|do not|won't|avoid|instead of)\b[^.!?;]{0,30}$/, es: /\b(no|nunca|sin|ni|jamas|evite|en lugar de)\b[^.!?;]{0,30}$/};
const libNegated = (txt, re, lang) => { const m = txt.match(re); return !!m && LIB_NEG[lang].test(txt.slice(Math.max(0, m.index - 40), m.index)); };
const LIB_ADD_NAME = {en: /\badd (a|their|your|his|her|the) (\w+ )?names?\b/g, es: /\b(agregar|agregue|anadir|anada|anotar|anote|escribir|escriba) (el|un|su|los) nombres?\b/g};
const LIB_SCREEN = {
  en: /\b(screen(ed|ing)?|background[- ]checks?|two[- ]adult|two adults|shield the vulnerable|child[- ]protection|safeguarding|verified adults?)\b/,
  es: /\b(verificacion de antecedentes|antecedentes|dos adultos|shield the vulnerable|proteccion (infantil|de menores)|adultos verificados|verificad[oa]s)\b/
};
const LIB_REACH = {
  en: /\b(walk\w*|doors?|doorsteps?|cards?|postcards?|streets?|neighbo\w*|markets?|librar\w*|parks?|online|social|posts?|posting|posted|ads?|invit\w*|flyers?|fliers?|texts?|texting|events?|partner\w*|business\w*|school's invitation|nextdoor|facebook|instagram|qr|mail\w*|e-?mails?|signs?|banners?|radio|newspapers?|whatsapp|videos?|word of mouth|referr\w*|refers?|agenc\w*|clinics?|shelters?|laundromats?|stores?|shops?|cafes?|coffee shops?|town|township|borough|county|festivals?|fairs?)\b/,
  es: /\b(camin\w*|puertas?|tarjetas?|postales?|calles?|vecin\w*|mercados?|bibliotecas?|parques?|en linea|redes|publica\w*|anuncios?|invit\w*|volantes?|mensajes?|textos?|eventos?|socios?|alian\w*|negocios?|facebook|instagram|nextdoor|qr|correo\w*|carteles?|letreros?|pancartas?|radio|periodicos?|whatsapp|videos?|boca en boca|deriva\w*|agencias?|clinicas?|refugios?|albergues?|lavanderias?|tiendas?|cafeterias?|cafes?|pueblo|municipio|condado|ferias?|festivales?)\b/
};
const LIB_DIGITAL = {
  en: /\b(facebook|instagram|social media|online|websites?|text messages?|texting|text line|text us|whatsapp|nextdoor|youtube|tiktok|reels?|livestream\w*|live ?stream\w*|qr|ads?|videos?|podcasts?|e-?mails?|google|zoom|canva|messenger)\b/,
  es: /\b(facebook|instagram|redes sociales|en linea|sitio web|pagina web|mensajes? de texto|whatsapp|nextdoor|youtube|tiktok|reels?|transmision en vivo|en vivo|qr|anuncios?|videos?|podcasts?|podcast|correo electronico|correos|google|zoom|canva|messenger)\b/
};
// The validator's REVIEW lines, which a person re-reads for the library: for an AI idea nobody has
// re-read, the same lines reject it.
const LIB_STRICT = [
  ['knocking (a card, not a knock, unless invited)', /\bknock\w*/, /\b(toc(ar|a|an|amos|ando) (a |la )?puerta|golpe\w* (a |la )?puerta)/,
    /\b(no|never|without|nobody|not|nor) (knock|knocking)\b|\bunless (invited|someone|somebody|they)|\bby appointment|\binvited\b|\bno knocking\b/, /\bsin toc\w*|\bno toc\w*|\bnunca toc\w*|\bsolo si (le|lo|la|los|las)? ?invit\w*|con cita/],
  ['prayer requests with no private option', /\bprayer requests?\b/, /\b(pedidos?|peticiones?|motivos?) de oracion\b/,
    /anonym|privat|confidential|no name|first name only|without (a|their) name|optional/, /anonim|privad|confidencial|sin nombre|solo (el|su) (primer )?nombre|opcional/],
  ['photos with no consent', /\b(photos?|photograph\w*|pictures?|selfies?)\b/, /\b(fotos?|fotografias?|selfies?)\b/,
    /\b(no|never|without|nor) (photos?|photograph\w*|pictures?|selfies?|cameras?)|consent|permission/, /\b(sin|ninguna|nunca|no) (fotos?|fotografias?)|consentimiento|permiso/]
];
/* SABBATH-GUIDELINE.md: what keeps a fresh idea off the Sabbath when the model marked it true — commerce, fees, fundraising,
   markets, fairs and festivals with games, entertainment and competitive sport; and a cafe or diner where buying the food is the
   point (unless it meets in a home, at church, at the library or in a park). Bought beforehand is fine; a negation is not a mention
   ("no sales"). advise-2.2 matched "vendran" (they will come) with vend\w* and "buy the groceries beforehand" with buy. */
const LIB_SABBATH_NOT = {
  en: /\b(sell|sells|selling|sale|sales|buy|buying|purchas\w*|fundrais\w*|tournaments?|competition|competitive|leagues?|admission|tickets?|shopping|fees?|prices?|auctions?|markets?|carnivals?|festivals?|bounce houses?|game booths?|balloons?|movie nights?|film nights?)\b/,
  es: /\b(vend(a|an|e|en|er|emos|amos|o|iendo|ido|ida|idos|idas)|ventas?|compra(r|n|mos)?|comprando|recaud\w*|torneos?|competencias?|entradas? pagadas|boletos?|cuotas?|precios?|subastas?|mercados?|carnaval(es)?|festival(es)?|inflables?|globos|noche de cine)\b/ };
const LIB_SABBATH_AHEAD = {en: /\b(beforehand|ahead of time|in advance|the day before|by friday|on friday|before the sabbath)\b/,
  es: /\b(de antemano|con anticipacion|el dia anterior|el viernes|antes del sabado)\b/};
const LIB_SABBATH_CAFE = {en: /\b(cafes?|coffee ?shops?|diners?|restaurants?)\b/, es: /\b(cafeterias?|restaurantes?|fondas?)\b/};
const LIB_SABBATH_VENUE = {en: /\b(at|in|to|into) (a |an |the |their |his |her |our |your |someone's |a member's |members' )?(homes?|houses?|church|church hall|fellowship hall|library|park)\b/,
  es: /\b(en|a) (la |el |una |un |su |sus |nuestra |casa de )?(casas?|hogar(es)?|iglesia|salon de la iglesia|biblioteca|parque)\b/};
const libSabbathOff = (txt, lang) => { const re = LIB_SABBATH_NOT[lang], m = txt.match(re);
  if (m && !libNegated(txt, re, lang) && !(/^(buy|buying|purchas|compra)/.test(m[0]) && LIB_SABBATH_AHEAD[lang].test(txt))) return true;
  return LIB_SABBATH_CAFE[lang].test(txt) && !LIB_SABBATH_VENUE[lang].test(txt); };
const LIB_EMOJI = /\p{Extended_Pictographic}/u;
const libClean = s => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim() : '');
const libIntIn = (v, lo, hi) => { const n = typeof v === 'string' && /^\d+$/.test(v.trim()) ? +v : v; return Number.isInteger(n) && n >= lo && n <= hi ? n : null; };

/* v10.40 fix: Scripture is quoted in this app only word for word from the KJV / RVA 1909 (checked
   against Bible Gateway); the model may name a passage but never quote one, nor Ellen White. A
   quotation (“…”, «…» or "…") is refused when it holds LORD, Jehová, thee or thou, or when a book of
   the Bible with a chapter number, or Ellen White's name, stands within 80 characters. */
const BIBLE_BOOKS = 'genesis|exodus|leviticus|numbers|deuteronomy|joshua|judges|ruth|samuel|kings|chronicles|ezra|nehemiah|esther|job|psalms?|proverbs|ecclesiastes|song of songs|song of solomon|isaiah|jeremiah|lamentations|ezekiel|daniel|hosea|joel|amos|obadiah|jonah|micah|nahum|habakkuk|zephaniah|haggai|zechariah|malachi|matthew|mark|luke|john|acts|romans|corinthians|galatians|ephesians|philippians|colossians|thessalonians|timothy|titus|philemon|hebrews|james|peter|jude|revelation|' +
  'exodo|levitico|numeros|deuteronomio|josue|jueces|rut|reyes|cronicas|esdras|nehemias|ester|salmos?|proverbios|eclesiastes|cantares|isaias|jeremias|lamentaciones|ezequiel|oseas|abdias|jonas|miqueas|habacuc|sofonias|hageo|zacarias|malaquias|mateo|marcos|lucas|juan|hechos|romanos|corintios|galatas|efesios|filipenses|colosenses|tesalonicenses|timoteo|tito|filemon|hebreos|santiago|pedro|judas|apocalipsis';
const SCRIPTURE_REF = new RegExp(`\\b(${BIBLE_BOOKS})\\s+\\d{1,3}\\b|\\bellen (g\\. )?white\\b|\\belena (g\\. )?de white\\b`);
const SCRIPTURE_WORDS = /\b(lord|jehova|thee|thou)\b/;
function quotesScripture(text) {
  const t = String(text || '');
  for (const m of t.matchAll(/“([^”]{6,})”|«([^»]{6,})»|"([^"]{6,})"/g)) {
    const inner = libFold(m[1] ?? m[2] ?? m[3] ?? '');
    if (/\bLORD\b/.test(m[0]) || SCRIPTURE_WORDS.test(inner.replace(/\blord'?s? (supper|prayer|day)\b/g, ''))) return true;
    const near = libFold(t.slice(Math.max(0, m.index - 80), m.index + m[0].length + 80));
    if (SCRIPTURE_REF.test(near)) return true;
  }
  return false;
}
/* One idea from the model → {idea} or {why}. lang is the one language it was written in. */
function libCheckIdea(x, lang, ctx) {
  const no = why => ({why});
  if (!x || typeof x !== 'object' || Array.isArray(x)) return no('not an object');
  const T = x[lang] && typeof x[lang] === 'object' ? x[lang] : null;
  if (!T) return no('no text in ' + lang);
  // text: repaired spaces and a final full stop on the name; the lengths are the library's
  let n = libClean(T.n).replace(/\.$/, ''), d = libClean(T.d);
  let how = Array.isArray(T.how) ? T.how.map(libClean).filter(Boolean) : [];
  if (how.length > 4) how = how.slice(0, 4);                       // the first four, in order
  if (n.length < 6 || n.length > 60) return no('name length');
  if (d.length < 100 || d.length > 420) return no('description length');
  const sn = libSentences(d); if (sn < 2 || sn > 3) return no('description must be 2-3 sentences');
  if (how.length !== 4 || how.some(h => h.length < 20 || h.length > 140) || new Set(how).size !== 4) return no('four steps of 20-140 characters');
  if ([n, d, ...how].some(s => LIB_EMOJI.test(s))) return no('emoji');
  if (quotesScripture([n, d, ...how].join(' \n '))) return no('quotes Scripture or Ellen White word for word');
  if (ctx.avoid.has(libFold(n).replace(/[^a-z0-9]+/g, ' ').trim())) return no('already in the library');
  // enums
  const k = String(x.k || '').toLowerCase(); if (!LIB_KINDS.includes(k)) return no('kind');
  let ages = String(x.ages || 'all').toLowerCase(); if (!LIB_AGES.includes(ages)) ages = 'all';
  const where = String(x.where || '').toLowerCase(); if (!LIB_WHERE.includes(where)) return no('where');
  let minors = x.minors === true || ages === 'children' || ages === 'youth';
  // tags and skills: unknown ones dropped; an idea must still rest on one census tag
  const tags = v => [...new Set((Array.isArray(v) ? v : []).map(t => String(t)).filter(t => LIB_TAGS.has(t)))];
  const need = tags(x.need).slice(0, 6), boost = tags(x.boost).filter(t => !need.includes(t)).slice(0, 4);
  if (!need.length) return no('no census tag');
  const skill = [...new Set((Array.isArray(x.skill) ? x.skill : Array.isArray(x.skills) ? x.skills : []).map(String).filter(s => LIB_SKILLS.has(s)))].slice(0, 4);
  if (minors && !skill.includes('kids')) { if (skill.length >= 4) skill.pop(); skill.push('kids'); }
  let fac = Array.isArray(x.fac) ? x.fac.map(g => String(g).split('|').filter(f => LIB_FACS.has(f)).join('|')).filter(Boolean).slice(0, 3) : [];
  // numbers, and the size they add up to (the smallest tier whose limits they fit)
  const ppl = libIntIn(x.ppl, 1, 40), hrs = libIntIn(x.hrs, 1, 80), cost = libIntIn(x.cost, 0, 50000), costMo = libIntIn(x.costMo, 0, 10000);
  let leaders = libIntIn(x.leaders, 0, 6);
  if (ppl == null || hrs == null || cost == null || costMo == null || leaders == null) return no('numbers');
  if (leaders > ppl) leaders = ppl;
  let partner = null;
  const p = x.partner && typeof x.partner === 'object' ? libClean(x.partner[lang] || x.partner.en || x.partner.es) : typeof x.partner === 'string' ? libClean(x.partner) : '';
  if (p && p.length >= 3 && p.length <= 120) partner = {[lang]: p};
  const fits = t => { const L = LIB_TIER[t]; return ppl >= L.ppl[0] && ppl <= L.ppl[1] && leaders >= L.leaders[0] && leaders <= L.leaders[1] && hrs >= L.hrs[0] && hrs <= L.hrs[1] && cost <= L.cost && costMo <= L.costMo
    && (t < 3 || partner || cost >= 300 || costMo >= 100); };
  let tier = [1, 2, 3].includes(+x.tier) ? +x.tier : 2;
  if (!fits(tier)) { const t2 = [1, 2, 3].find(fits); if (!t2) return no('numbers fit no size'); tier = t2; }
  // the content rules, on folded text, in the idea's language
  const txt = libFold([n, d, ...how, p].join(' \n ')), howTxt = libFold(how.join(' '));
  for (const [label, reEn, reEs, unless] of LIB_BANNED) {
    const re = lang === 'es' ? reEs : reEn;
    if (re.test(txt) && !(unless && unless.test(txt)) && !libNegated(txt, re, lang)) return no('banned: ' + label);
  }
  if (!partner && LIB_COUNSEL[lang].test(txt) && !LIB_COUNSEL['cue_' + lang].test(txt)) return no('counselling with no professional or referral');
  if ((x.theme === 'abuse-survivors' || ctx.theme === 'abuse-survivors') && !partner && !/\b(hotline|shelter|advocate\w*|professional\w*|988|911|linea de ayuda|refugio|albergue|defensor\w*|profesional\w*)\b/.test(txt)) return no('abuse survivors need a professional partner');
  for (const re of LIB_CHILD[lang]) if (re.test(txt) && !libNegated(txt, re, lang)) return no('children: ' + String(txt.match(re)[0]).slice(0, 40));
  const kidRe = new RegExp(`\\b${LIB_KID[lang]}\\b`);
  for (const m of txt.matchAll(LIB_ADD_NAME[lang])) if (kidRe.test(txt.slice(Math.max(0, m.index - 80), m.index + m[0].length + 80))) return no('children: a name asked for');
  if (minors && !LIB_SCREEN[lang].test(howTxt)) return no('children: the steps must name the screening');
  for (const [label, reEn, reEs, unEn, unEs] of LIB_STRICT) {
    const re = lang === 'es' ? reEs : reEn, un = lang === 'es' ? unEs : unEn;
    if (re.test(txt) && !un.test(txt)) return no(label);
  }
  // v10.56.0: an idea for the church family (in-reach, step 2's "For God's people") meets members where they are: at church
  if ((tier === 1 || tier === 2) && where === 'church' && ctx.reach !== 'in' && !LIB_REACH[lang].test(txt)) return no('waits at the church building');
  let sabbath = x.sabbath === true;
  if (sabbath && libSabbathOff(txt, lang)) sabbath = false;            // SABBATH-GUIDELINE.md: commerce, fairs, entertainment, sport
  const theme = LIB_THEMES.has(ctx.theme) ? ctx.theme : LIB_THEMES.has(x.theme) ? x.theme : null;
  const idea = {theme, tier, k, ages, where, sabbath, minors, need, boost, ppl, leaders, hrs, cost, costMo, skill, partner,
    [lang]: {n, d, how}, dig: LIB_DIGITAL[lang].test(txt) ? 1 : 0};
  if (LIB_STAGES.includes(x.st)) idea.st = x.st;
  if (fac.length) idea.fac = fac;
  return {idea};
}

// v10.55.0: advise-ideas.mjs holds Claude's ideas for a need to the very same checks
export { libCheckIdea, LIB_TAGS, LIB_THEMES, LIB_KINDS, LIB_AGES, LIB_WHERE, libFold, quotesScripture };   // v10.56.0: and the Scripture check, for advise-case.mjs

const TOPIC_SYSTEM = (lang) => `You are inventing ministry ideas for a Seventh-day Adventist pastor of a small or medium church (20 to 150 members, few paid staff, a modest budget) in the United States. You receive: one TOPIC the pastor searched for, a census report on the neighbourhood around the church, the census tags that fire there, the church's honest inventory, and the names of ideas he already has on this topic ("do not repeat").

In his own words:
"There aren't enough ministry ideas. If I say Prayer there should be 50 different things for prayer that a church can do. Creative, creative, creative, out of the box."
"Sitting at the porch of your church where nobody walks by is not a great idea. Prayer cards and walking the neighbourhood, prayer walking, Facebook ads for prayer. Make sure we use social media."
"With the kids we have to be careful not to be asking for praying for kids. It just sounds weird."

Rules, in order of importance:
1. CHILDREN. Never ask strangers or parents who do not know the church for children's names, photos, schools, ages or prayer requests about their children. Nothing at school gates, pick-up lines, bus stops for students, playgrounds or youth hang-outs. Never approach children directly. No lists, cards, boxes or forms that collect children's details. Anything with children goes through their parents, or a school or organisation that invites the church. Church-run programmes use screened adults (background checks, the two-adult rule, parental consent): if an idea involves anyone under 18, set "minors": true and say so in the steps.
2. THE OUTSIDER TEST. A neighbour who has never heard of the church must find the idea kind and natural, not strange, pushy or intrusive. Neighbours are neighbours: never "targets", "prospects", "the needy", "the lost". No bait, no strings, no soul-counting. Prayer requests always have a private or anonymous option. Homes get a card at the door, never a knock, unless someone invited you. Nothing goes in mailboxes except stamped mail. No photos of people served, and never of children, without written consent.
3. GO WHERE PEOPLE ARE. Every idea says how neighbours will actually come across it, and works for a church on a road with no foot traffic: the streets, homes (a card, not a knock), public places people already use (with permission: markets, laundromats, libraries, stations, parks, local events, businesses), or online. Nothing that only waits at the church building.
4. SOCIAL MEDIA WHERE IT FITS. At least two of the ideas have a real digital or social-media part, done as a practitioner would: a Facebook and Instagram ad shown within a few miles of the church at $5 a day, a post in a Nextdoor or Facebook community group as a neighbour, a text line (opt-in, honour STOP), a QR code on a printed card, a short vertical video with captions, a WhatsApp channel. At least one combines printed cards or walking with a digital follow-up. Meta rejects ad copy that implies the viewer has a condition; talk about the offer.
5. FRESH AND DIFFERENT. Nothing on the do-not-repeat list or a re-skin of it. No two ideas share a mechanism: vary the channel, the exchange, the rhythm and the people. Specific and concrete: a real action, a real price, a named role who answers.
6. FIT THIS PLACE AND THIS CHURCH. Use the figures and the census tags given. Respect the church's volunteers, skills, rooms and money, including zero.
7. ADVENTIST AND SAFE. Vegetarian food only (never pork or shellfish, no meat on menus), no alcohol; never sell raffle tickets or chances, and no lotteries, bingo or games of chance (a FREE drawing, door prize or community giveaway is fine). Sabbath (Friday sunset to Saturday sunset), the pastor's rule: is it doing good, the things Christ did on the Sabbath? "sabbath": true when it worships, prays, studies the Bible, teaches a seminar or health talk, screens health, visits the sick, the lonely or prisoners, prepares, serves or delivers free meals, runs a free pantry, comforts the grieving, helps someone in need now (even with real work: after a disaster, an emergency, childcare so a worn-out parent can rest), welcomes and befriends, or walks in nature. "sabbath": false for buying and selling, prices, fees, sales or fundraising events for a project (a special offering taken during Sabbath worship is part of worship and is fine; never tithe for a project), markets and swaps, a cafe or diner where buying the food is the point, fairs and festivals with games, parties for fun, films, sport and competition, routine work (repairs, building, gardening, crafts, printing and mailing, filming, administration), and anything that can only happen while offices, courts or schools are open. A mixed idea is true when its heart fits: name the part to leave for another day. Counselling, therapy, addiction and abuse work only through licensed professionals or a hotline, named as the partner. Invent no named organisations, people, addresses or statistics: say "the county food bank", "a licensed counselor", "the library". Never quote Scripture or Ellen White word for word; name the reference only (for example "a reading of Psalm 23").

Sizes ("tier"), and the numbers must fit the size:
- 1: one person or a few, this week, little money: ppl 1-4, leaders 0-1, hrs 1-10, cost <= 150, costMo <= 50.
- 2: a small team, about a month: ppl 2-12, leaders 1-3, hrs 1-24, cost <= 1500, costMo <= 300.
- 3: a program with a budget line or a partner: ppl 3-40, leaders 1-6, hrs 1-60, and a partner, or cost >= 300, or costMo >= 100.
Mix the sizes: at least two ideas of size 1.
Kinds ("k"): serve (a felt need, no strings), equip (teach the skill the need exposes), belong (a group people come back to), invite (the open spiritual step, honest about what it is). Use at least three kinds.

Write the text in ${lang === 'es' ? 'natural Latin-American SPANISH, addressing the reader as usted' : 'plain US ENGLISH (neighbor, program, center)'} ONLY, under the key "${lang}".
- "n": the name, 6 to 60 characters, no final full stop. Say what it is, not a slogan.
- "d": 2 or 3 sentences, 100 to 400 characters: what it is, how neighbours come across it, and why it works.
- "how": exactly 4 steps, each 20 to 140 characters, each starting with a verb, in the order someone does them on Monday.

Return ONLY a JSON array, no markdown fence, no preamble. Each item:
{"tier":1,"k":"serve","ages":"all|children|youth|adults|seniors|families","where":"church|streets|homes|online|schools|parks|community|workplaces","sabbath":true,"minors":false,
 "need":["1 to 6 census tags from the list, most specific first, preferring tags that fire here"],"boost":["0 to 4 tags"],
 "ppl":2,"leaders":0,"hrs":3,"cost":60,"costMo":5,"skill":["0 to 4 of: lead, medical, teach, kids, cook, music, lang, trade, vehicle, weekday, admin, av, support"],
 "partner":null or {"${lang}":"the kind of partner"},"fac":["optional: kitchen, classrooms, gym, field, center, parking, stage, av, nursery, library, vehicle, grounds, home; a|b for alternatives"],
 "${lang}":{"n":"…","d":"…","how":["…","…","…","…"]}}
Census tags: ${[...LIB_TAGS].join(', ')}.`;

// The model is asked for bare JSON; if a long answer was cut off, keep every whole object before the cut.
function salvageObjects(text) {
  const t = String(text || ''), out = [];
  let i = t.indexOf('['); if (i < 0) return out;
  let depth = 0, start = -1, q = false, esc = false;
  for (let j = i + 1; j < t.length; j++) {
    const ch = t[j];
    if (q) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') q = false; continue; }
    if (ch === '"') { q = true; continue; }
    if (ch === '{') { if (depth === 0) start = j; depth++; }
    else if (ch === '}') { depth--; if (depth === 0 && start >= 0) { try { out.push(JSON.parse(t.slice(start, j + 1))); } catch {} start = -1; } }
  }
  return out;
}

// ============================================================ FIND PRICES (advise-2.4)
const PRICES_FN = 'prices-1.0';
const PRICES_STORE = 'terrain-prices';
const PRICES_DEV_DAY = 5, PRICES_REG_DAY = 10, PRICES_IP_HOUR = 8;
const pricesDayMax = () => { const n = parseInt(process.env.PRICES_DAY_MAX, 10); return Number.isInteger(n) && n >= 0 && n <= 1000 ? n : 40; };
const PRICES_MODEL = () => (process.env.PRICES_MODEL || 'claude-opus-5-5').trim();
const PRICES_EFFORT = () => { const e = (process.env.PRICES_EFFORT || 'low').trim(); return ['low', 'medium', 'high', 'xhigh', 'max'].includes(e) ? e : 'low'; };
const PRICES_CATS = new Set(['sound', 'stream', 'light', 'computer', 'music', 'building', 'kitchen', 'vehicle', 'other']);
const PRICES_KINDS = new Set(['buy', 'install', 'repair', 'build']);
const RE_DEVICE = /^[A-Za-z0-9_-]{22}$/, RE_JOB = /^[A-Za-z0-9_-]{22}$/, RE_JKEY = /^[A-Za-z0-9_-]{43}$/;
const RE_PTAG = /<[A-Za-z!/?]/;
const JOB_KEEP_MS = 7 * 864e5, STUCK_MS = 10 * 60 * 1000;
const US_STATES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware',
  DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas',
  KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi',
  MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York',
  NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island',
  SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington',
  WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming', PR: 'Puerto Rico', GU: 'Guam', VI: 'U.S. Virgin Islands' };
const US_NAMES = new Map(Object.values(US_STATES).map(n => [n.toLowerCase(), n]));

function pricesStore() {
  if (globalThis.__terrainPricesStore) return globalThis.__terrainPricesStore;
  return getStore({ name: PRICES_STORE, consistency: 'strong' });
}
const pSha = s => createHash('sha256').update(String(s), 'utf8').digest('hex');
const pRand = n => randomBytes(n).toString('base64url');
function pHashOk(given, storedHex) {
  if (typeof given !== 'string' || typeof storedHex !== 'string' || !/^[0-9a-f]{64}$/.test(storedHex)) return false;
  return timingSafeEqual(Buffer.from(pSha(given), 'hex'), Buffer.from(storedHex, 'hex'));
}
// One log line a refusal or a queued job: the code only (no words of the request, no town, device, address or registration).
function pricesLog(code) { try { console.log('[prices] ' + JSON.stringify({ fn: FN_VERSION, code })); } catch { /* never throws */ } }
const pReply = (code, status, extra) => { pricesLog(code); return reply({ ok: false, code, ...(extra || {}) }, status); };

// ---- the registration token, copied from connect.mjs (functions do not import one another) -----------------------------------
const RE_REGTOK = /^r1\.([A-Za-z0-9_-]{12})\.([0-9a-z]{1,9})\.([A-Za-z0-9_-]{32})$/;
function pRegSecret() { const v = (process.env.TERRAIN_REG_SECRET || '').trim(); return v.length >= 32 ? v : ''; }
function pRegTokenOk(tok, secret, now = Date.now()) {
  const m = RE_REGTOK.exec(String(tok || '').trim());
  if (!m || !secret) return null;
  const iat = parseInt(m[2], 36) * 1000;
  if (!Number.isFinite(iat) || iat > now + 5 * 60 * 1000 || now - iat > 180 * 864e5) return null;
  const want = createHmac('sha256', secret).update(`terrain-reg|r1|${m[1]}|${m[2]}`, 'utf8').digest('base64url').slice(0, 32);
  return timingSafeEqual(Buffer.from(want), Buffer.from(m[3])) ? m[1] : null;
}
// ---- the caller's address (Netlify's), as a bucket: an IPv6 address counts as its /64 (as connect.mjs) ---------------------
function pClientIp(request, context) {
  const ip = context && typeof context.ip === 'string' ? context.ip : (request && request.headers ? request.headers.get('x-nf-client-connection-ip') || '' : '');
  let s = String(ip).trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/%.*$/, '').slice(0, 64);
  const v4 = /^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/.exec(s);
  if (v4) return v4[1];
  if (!s.includes(':')) return s;
  const halves = s.split('::');
  if (halves.length > 2) return s;
  const head = halves[0] ? halves[0].split(':') : [], rest = halves.length === 2 ? (halves[1] ? halves[1].split(':') : []) : null;
  if (rest === null ? head.length !== 8 : head.length + rest.length > 7) return s;
  const groups = rest === null ? head : [...head, ...Array(8 - head.length - rest.length).fill('0'), ...rest];
  if (!groups.every(g => /^[0-9a-f]{1,4}$/.test(g))) return s;
  return groups.slice(0, 4).map(g => parseInt(g, 16).toString(16)).join(':') + '::/64';
}
// ---- the input: plain one-line text, no markup, lengths enforced; nothing else is sent (no church, pastor or member) --------
function pLine(v) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]+/g, ' ')
    .replace(/\p{Cf}+/gu, '').replace(/\s+/g, ' ').trim();
}
function pText(v, min, max) {
  if (typeof v !== 'string') return null;
  const s = pLine(v);
  return s.length >= min && s.length <= max && !RE_PTAG.test(s) ? s : null;
}
function pList(v, n, max) {
  if (v == null) return [];
  if (!Array.isArray(v) || v.length > n) return null;
  const out = [];
  for (const x of v) { const s = pText(x, 1, max); if (s == null) return null; out.push(s); }
  return out;
}
// → {input} or {field} (the first field refused)
function pricesInput(p) {
  const it = p && typeof p.item === 'object' && !Array.isArray(p.item) ? p.item : null;
  if (!it) return { field: 'item' };
  if (!PRICES_CATS.has(it.cat)) return { field: 'item.cat' };
  const kind = it.kind == null ? 'buy' : it.kind;
  if (!PRICES_KINDS.has(kind)) return { field: 'item.kind' };
  const need = pText(it.need, 3, 120); if (!need) return { field: 'item.need' };
  const names = pList(it.names, 3, 60); if (!names) return { field: 'item.names' };
  const must = pList(it.must, 5, 60); if (!must) return { field: 'item.must' };
  let max = null;
  if (it.budget != null) {
    if (typeof it.budget !== 'object' || Array.isArray(it.budget)) return { field: 'item.budget' };
    if (it.budget.max != null) { const b = it.budget.max; if (typeof b !== 'number' || !Number.isFinite(b) || b < 1 || b > 500000) return { field: 'item.budget' }; max = Math.round(b); }
  }
  const qty = it.qty == null ? 1 : it.qty;
  if (!Number.isInteger(qty) || qty < 1 || qty > 50) return { field: 'item.qty' };
  const w = p.where == null ? {} : p.where;
  if (typeof w !== 'object' || Array.isArray(w)) return { field: 'where' };
  let region = null;
  if (w.region != null && w.region !== '') {
    const r = pText(w.region, 2, 40); if (!r) return { field: 'where.region' };
    region = US_STATES[r.toUpperCase()] || US_NAMES.get(r.toLowerCase()) || null;
    if (!region) return { field: 'where.region' };
  }
  let city = null;
  if (w.city != null && w.city !== '') { city = pText(w.city, 2, 60); if (!city || !/^[\p{L}][\p{L} .'’-]*$/u.test(city)) return { field: 'where.city' }; }
  let tz = null;
  if (w.tz != null && w.tz !== '') {
    if (typeof w.tz !== 'string' || w.tz.length > 40 || !/^[A-Za-z]+(?:\/[A-Za-z0-9_+-]+){1,2}$/.test(w.tz)) return { field: 'where.tz' };
    try { new Intl.DateTimeFormat('en-US', { timeZone: w.tz }); tz = w.tz; } catch { return { field: 'where.tz' }; }
  }
  const lang = p.lang === 'es' ? 'es' : 'en';
  return { input: { lang, item: { cat: it.cat, kind, need, names, must, budget: { max }, qty }, where: { region, city, tz } } };
}
// ---- the counters (create-or-compare-and-set, as connect.mjs's upsert) ------------------------------------------------------
async function pBump(store, key, max, now) {
  const cas = typeof store.getWithMetadata === 'function';
  for (let i = 0; i < 8; i++) {
    let cur = null, etag, exists = false;
    if (cas) { const r = await store.getWithMetadata(key, { type: 'json' }); if (r) { exists = true; cur = r.data; etag = r.etag; } }
    else { cur = await store.get(key, { type: 'json' }); exists = cur != null; }
    const n = cur && Number.isInteger(cur.n) ? cur.n : 0;
    if (n >= max) return false;
    const w = await store.setJSON(key, { n: n + 1, at: now }, !exists ? { onlyIfNew: true } : (cas && etag ? { onlyIfMatch: etag } : undefined));
    if (!w || w.modified !== false) return true;
  }
  throw new Error('busy');
}
async function pGiveBack(store, key) {
  if (!key) return;
  const cas = typeof store.getWithMetadata === 'function';
  for (let i = 0; i < 6; i++) {
    let cur = null, etag;
    if (cas) { const r = await store.getWithMetadata(key, { type: 'json' }); if (!r) return; cur = r.data; etag = r.etag; }
    else { cur = await store.get(key, { type: 'json' }); if (!cur) return; }
    const n = cur && Number.isInteger(cur.n) ? cur.n : 0;
    if (n <= 0) return;
    const w = await store.setJSON(key, { ...cur, n: n - 1 }, cas && etag ? { onlyIfMatch: etag } : undefined);
    if (!w || w.modified !== false) return;
  }
}
// An address is kept only as a keyed hash, the key rolled with the hour (a random salt for each hour, made once).
async function pIpKey(store, hour, bucket) {
  const sk = 'c/ipsalt/' + hour;
  let salt = null;
  const cur = await store.get(sk, { type: 'json' });
  if (cur && typeof cur.salt === 'string') salt = cur.salt;
  else {
    const mine = pRand(18);
    const w = await store.setJSON(sk, { salt: mine }, { onlyIfNew: true });
    if (w && w.modified === false) { const again = await store.get(sk, { type: 'json' }); salt = again && again.salt; }
    else salt = mine;
  }
  if (typeof salt !== 'string') throw new Error('salt');
  return 'c/ip/' + hour + '/' + createHmac('sha256', salt).update(bucket, 'utf8').digest('hex').slice(0, 16);
}
const nextUtcDay = t => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1); };
const nextUtcHour = t => Math.floor(t / 3600000) * 3600000 + 3600000;

async function pricesRoute(request, context, p) {
  if (p.mode === 'prices-status') return pricesStatus(p);
  if (!KEY) return pReply('nokey', 503);
  if (!PASS) return pReply('disabled', 403);
  const g = await claudeGate(request); if (!g.ok) return pReply('locked', 401);   // v10.72.0
  const secret = pRegSecret();
  let rid = null;
  if (secret) { rid = pRegTokenOk(request.headers.get('x-terrain-reg'), secret); if (!rid) return pReply('noreg', 401); }
  if (typeof p.device !== 'string' || !RE_DEVICE.test(p.device)) return pReply('bad-input', 400, { field: 'device' });
  const got = pricesInput(p);
  if (!got.input) return pReply('bad-input', 400, { field: got.field });
  const store = pricesStore(), now = Date.now();
  const day = new Date(now).toISOString().slice(0, 10), hour = new Date(now).toISOString().slice(0, 13);
  const bucket = pClientIp(request, context);
  const keys = { dev: 'c/dev/' + day + '/' + pSha('terrain-prices-dev|' + p.device).slice(0, 16), reg: rid ? 'c/reg/' + day + '/' + rid : null,
    ip: bucket ? await pIpKey(store, hour, bucket) : null, site: 'c/site/' + day };
  const plan = [['dev', PRICES_DEV_DAY, 'limit-device', nextUtcDay(now)], ['reg', PRICES_REG_DAY, 'limit-reg', nextUtcDay(now)],
    ['ip', PRICES_IP_HOUR, 'limit-ip', nextUtcHour(now)], ['site', pricesDayMax(), 'limit-site', nextUtcDay(now)]];
  const taken = [];
  for (const [k, max, code, until] of plan) {
    if (!keys[k]) continue;
    if (!(await pBump(store, keys[k], max, now))) {
      for (const t of taken) await pGiveBack(store, keys[t]);
      return pReply(code, 429, { retryAfter: Math.max(1, Math.ceil((until - now) / 1000)) });
    }
    taken.push(k);
  }
  { const over = await planTake(g, now); if (over) { for (const t of taken) await pGiveBack(store, keys[t]); return pReply('limit-plan', 429, { retryAfter: over.retryAfter, max: over.max }); } }   // v10.72.0: a plan's day
  const job = pRand(16), key = pRand(32), worker = pRand(32);
  const rec = { v: 1, status: 'queued', created: now, keyHash: pSha(key), workerHash: pSha(worker), input: got.input,
    model: PRICES_MODEL(), effort: PRICES_EFFORT(), counts: { dev: keys.dev } };
  const w = await store.setJSON('j/' + job, rec, { onlyIfNew: true });
  if (w && w.modified === false) { for (const t of taken) await pGiveBack(store, keys[t]); await planBack(g, now); return pReply('busy', 503); }
  // wake the worker (the same deploy: a preview wakes its own); only its 202 is awaited
  let woke = false;
  try {
    const res = await fetch(new URL('/.netlify/functions/advise-prices', request.url), {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ job, worker }), signal: AbortSignal.timeout(5000) });
    woke = res && res.status === 202;
  } catch { woke = false; }
  if (!woke) {
    // v10.44 review: the job is failed only while it is still queued (a conditional write on the queued record's etag). A worker that
    // already took it runs and pays for its search: its result is kept, the counts stay spent, and the page is given the job to ask for.
    let lost = false;
    try {
      const failed = { ...rec, status: 'failed', code: 'unavailable', finished: Date.now() };
      let f;
      if (w && w.etag) f = await store.setJSON('j/' + job, failed, { onlyIfMatch: w.etag });
      else { const cur = await store.get('j/' + job, { type: 'json' }); f = cur && cur.status === 'queued' ? await store.setJSON('j/' + job, failed) : { modified: false }; }
      lost = !!(f && f.modified === false);
    } catch { /* the sweep tidies it */ }
    if (lost) { pricesLog('queued-late'); return reply({ ok: true, fn: FN_VERSION, job, key, poll: 4000 }, 202); }
    for (const t of taken) await pGiveBack(store, keys[t]);
    await planBack(g, now);
    return pReply('unavailable', 502);
  }
  pricesLog('queued');
  return reply({ ok: true, fn: FN_VERSION, job, key, poll: 4000 }, 202);
}
async function pricesStatus(p) {
  if (typeof p.job !== 'string' || !RE_JOB.test(p.job)) return reply({ ok: false, code: 'gone' }, 404);
  if (typeof p.key !== 'string' || !RE_JKEY.test(p.key)) return reply({ ok: false, code: 'bad-key' }, 403);
  const store = pricesStore(), now = Date.now();
  const cas = typeof store.getWithMetadata === 'function';
  let rec = null, etag = null;
  if (cas) { const r = await store.getWithMetadata('j/' + p.job, { type: 'json' }); if (r) { rec = r.data; etag = r.etag; } }
  else rec = await store.get('j/' + p.job, { type: 'json' });
  if (!rec || typeof rec !== 'object' || typeof rec.created !== 'number' || now - rec.created > JOB_KEEP_MS) return reply({ ok: false, code: 'gone' }, 404);
  if (!pHashOk(p.key, rec.keyHash)) return reply({ ok: false, code: 'bad-key' }, 403);
  // a job nobody finished: running for more than 10 minutes, or never picked up, is failed here (its device count given back)
  const stuck = (rec.status === 'running' && now - (rec.started || rec.created) > STUCK_MS) || (rec.status === 'queued' && now - rec.created > STUCK_MS);
  if (stuck) {
    const next = { ...rec, status: 'failed', code: rec.status === 'running' ? 'timeout' : 'unavailable', finished: now };
    const w = await store.setJSON('j/' + p.job, next, cas && etag ? { onlyIfMatch: etag } : undefined);
    if (!w || w.modified !== false) { rec = next; if (rec.counts) await pGiveBack(store, rec.counts.dev); }
  }
  const out = { ok: true, status: rec.status, ms: (rec.finished || now) - rec.created };
  if (rec.status === 'done') Object.assign(out, { checked: rec.checked, options: Array.isArray(rec.options) ? rec.options : [], notes: Array.isArray(rec.notes) ? rec.notes : [], searches: rec.searches || 0 });
  if (rec.status === 'failed') out.code = typeof rec.code === 'string' ? rec.code : 'unavailable';
  return reply(out);
}

// ============================================================ THE NEEDS LIST (advise-2.5, v10.53.0)
const NEEDS_FN = 'needs-1.0';
const NEEDS_STORE = 'terrain-needs';
const NEEDS_DEV_DAY = 6, NEEDS_REG_DAY = 12, NEEDS_IP_HOUR = 10, NEEDS_CACHE_MS = 60 * 864e5;
const needsDayMax = () => { const n = parseInt(process.env.NEEDS_DAY_MAX, 10); return Number.isInteger(n) && n >= 0 && n <= 1000 ? n : 60; };
const NEEDS_MODEL = () => (process.env.NEEDS_MODEL || 'claude-opus-5-5').trim();
const NEEDS_EFFORT = () => { const e = (process.env.NEEDS_EFFORT || 'medium').trim(); return ['low', 'medium', 'high', 'xhigh', 'max'].includes(e) ? e : 'medium'; };
const RE_FKEY = /^[A-Za-z][A-Za-z0-9]{1,24}$/, RE_NID = /^[a-z0-9@-]{2,48}$/, RE_THEME = /^[a-z0-9-]{2,30}$/;
const N_UNITS = new Set(['n', 'p', '$', 'd1', 'd2']);
function needsStore() {
  if (globalThis.__terrainNeedsStore) return globalThis.__terrainNeedsStore;
  return getStore({ name: NEEDS_STORE, consistency: 'strong' });
}
function needsLog(code) { try { console.log('[needs] ' + JSON.stringify({ fn: FN_VERSION, code })); } catch { /* never throws */ } }
const nReply = (code, status, extra) => { needsLog(code); return reply({ ok: false, code, ...(extra || {}) }, status); };
const nPlain = v => !!v && typeof v === 'object' && !Array.isArray(v);
// a figure: null (no value) or a finite number; undefined when refused
const nNum = v => v == null ? null : (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e9 ? Math.round(v * 100) / 100 : undefined);
// → {input} or {field}. Place names and figures only: anything that is not one is refused, never passed on.
// v10.55.0: the place, its figures, languages and places of birth (placeInput), shared by the needs list and the work for a need
function placeInput(p) {
  const lang = p.lang === 'es' ? 'es' : 'en';
  const P = p.place;
  if (!nPlain(P)) return { field: 'place' };
  const tract = pText(P.tract, 3, 80); if (!tract) return { field: 'place.tract' };
  const town = pText(P.town, 2, 80); if (!town) return { field: 'place.town' };
  const county = pText(P.county, 2, 80); if (!county) return { field: 'place.county' };
  const st = typeof P.state === 'string' && /^[A-Za-z]{2}$/.test(P.state) ? P.state.toUpperCase() : null;
  const stateName = st ? US_STATES[st] : null; if (!stateName) return { field: 'place.state' };
  if (!Array.isArray(p.figs) || p.figs.length < 5 || p.figs.length > 80) return { field: 'figs' };
  const figs = [];
  for (const f of p.figs) {
    if (!nPlain(f) || !RE_FKEY.test(String(f.k || ''))) return { field: 'figs.k' };
    const label = pText(f.label, 2, 80); if (!label) return { field: 'figs.label' };
    if (!N_UNITS.has(f.unit)) return { field: 'figs.unit' };
    const t = nNum(f.t), w = nNum(f.w), c = nNum(f.c);
    if (t === undefined || w === undefined || c === undefined) return { field: 'figs.value' };
    figs.push({ k: f.k, label, unit: f.unit, t, w, c });
  }
  if (new Set(figs.map(f => f.k)).size !== figs.length) return { field: 'figs.k' };
  const langs = [];
  for (const l of (Array.isArray(p.langs) ? p.langs : []).slice(0, 6)) {
    const name = nPlain(l) ? pText(l.name, 2, 60) : null, share = nPlain(l) ? nNum(l.share) : undefined, count = nPlain(l) ? nNum(l.count) : undefined;
    if (!name || share == null || count == null) return { field: 'langs' };
    langs.push({ name, share, count });
  }
  const origins = [];
  for (const o of (Array.isArray(p.origins) ? p.origins : []).slice(0, 6)) {
    const name = nPlain(o) ? pText(o.name, 2, 60) : null, share = nPlain(o) ? nNum(o.share) : undefined;
    if (!name || share == null) return { field: 'origins' };
    origins.push({ name, share });
  }
  return { input: { lang, place: { tract, town, county, state: st, stateName }, figs, langs, origins } };
}
function needsInput(p) {
  const base = placeInput(p); if (!base.input) return base;
  if (!Array.isArray(p.cats) || p.cats.length < 1 || p.cats.length > 30) return { field: 'cats' };
  const cats = [];
  for (const c of p.cats) { const v = pText(c, 2, 60); if (!v) return { field: 'cats' }; cats.push(v); }
  if (!Array.isArray(p.cands) || p.cands.length < 1 || p.cands.length > 60) return { field: 'cands' };
  const cands = [];
  for (const c of p.cands) {
    if (!nPlain(c) || !RE_NID.test(String(c.id || ''))) return { field: 'cands.id' };
    const title = pText(c.title, 3, 140); if (!title) return { field: 'cands.title' };
    const cat = pText(c.cat, 2, 60); if (!cat || !cats.includes(cat)) return { field: 'cands.cat' };
    const ev = c.ev == null || c.ev === '' ? '' : pText(c.ev, 1, 400); if (ev == null) return { field: 'cands.ev' };
    cands.push({ id: c.id, title, cat, ev });
  }
  if (new Set(cands.map(c => c.id)).size !== cands.length) return { field: 'cands.id' };
  if (!Array.isArray(p.themes) || p.themes.length > 120 || p.themes.some(t => typeof t !== 'string' || !RE_THEME.test(t))) return { field: 'themes' };
  return { input: { ...base.input, cats, cands, themes: [...new Set(p.themes)] } };
}
async function needsRoute(request, context, p) {
  if (p.mode === 'needs-status') return needsStatus(p);
  if (!KEY) return nReply('nokey', 503);
  if (!PASS || needsDayMax() === 0) return nReply('disabled', 403);
  const g = await claudeGate(request); if (!g.ok) return nReply('locked', 401);   // v10.72.0
  const secret = pRegSecret();
  let rid = null;
  if (secret) { rid = pRegTokenOk(request.headers.get('x-terrain-reg'), secret); if (!rid) return nReply('noreg', 401); }
  if (typeof p.device !== 'string' || !RE_DEVICE.test(p.device)) return nReply('bad-input', 400, { field: 'device' });
  const got = needsInput(p);
  if (!got.input) return nReply('bad-input', 400, { field: got.field });
  const I = got.input, store = needsStore(), now = Date.now();
  // the kept list is the place's AND its figures': a list is given again only for the very same Census figures, so nobody can leave
  // a list made from other numbers for another pastor of the same place (and the page checks every number again)
  const cacheKey = 'n/' + pSha('terrain-needs-place|' + [I.place.tract, I.place.town, I.place.county, I.place.state].join('|').toLowerCase() + '|' + pSha(JSON.stringify(I.figs))).slice(0, 32) + '/' + I.lang;
  if (p.fresh !== true) {
    let hit = null; try { hit = await store.get(cacheKey, { type: 'json' }); } catch { hit = null; }
    if (hit && Array.isArray(hit.needs) && typeof hit.at === 'number' && now - hit.at < NEEDS_CACHE_MS) {
      needsLog('cached');
      return reply({ ok: true, fn: FN_VERSION, cached: true, made: hit.made, needs: hit.needs });
    }
  }
  const day = new Date(now).toISOString().slice(0, 10), hour = new Date(now).toISOString().slice(0, 13);
  const bucket = pClientIp(request, context);
  const keys = { dev: 'c/dev/' + day + '/' + pSha('terrain-needs-dev|' + p.device).slice(0, 16), reg: rid ? 'c/reg/' + day + '/' + rid : null,
    ip: bucket ? await pIpKey(store, hour, bucket) : null, site: 'c/site/' + day };
  const plan = [['dev', NEEDS_DEV_DAY, 'limit-device', nextUtcDay(now)], ['reg', NEEDS_REG_DAY, 'limit-reg', nextUtcDay(now)],
    ['ip', NEEDS_IP_HOUR, 'limit-ip', nextUtcHour(now)], ['site', needsDayMax(), 'limit-site', nextUtcDay(now)]];
  const taken = [];
  for (const [k, max, code, until] of plan) {
    if (!keys[k]) continue;
    if (!(await pBump(store, keys[k], max, now))) {
      for (const t of taken) await pGiveBack(store, keys[t]);
      return nReply(code, 429, { retryAfter: Math.max(1, Math.ceil((until - now) / 1000)) });
    }
    taken.push(k);
  }
  { const over = await planTake(g, now); if (over) { for (const t of taken) await pGiveBack(store, keys[t]); return nReply('limit-plan', 429, { retryAfter: over.retryAfter, max: over.max }); } }   // v10.72.0: a plan's day
  const job = pRand(16), key = pRand(32), worker = pRand(32);
  const rec = { v: 1, status: 'queued', created: now, keyHash: pSha(key), workerHash: pSha(worker), input: I, cacheKey, fresh: p.fresh === true,
    model: NEEDS_MODEL(), effort: NEEDS_EFFORT(), counts: { dev: keys.dev } };
  const w = await store.setJSON('j/' + job, rec, { onlyIfNew: true });
  if (w && w.modified === false) { for (const t of taken) await pGiveBack(store, keys[t]); await planBack(g, now); return nReply('busy', 503); }
  let woke = false;
  try {
    const res = await fetch(new URL('/.netlify/functions/advise-needs', request.url), {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ job, worker }), signal: AbortSignal.timeout(5000) });
    woke = res && res.status === 202;
  } catch { woke = false; }
  if (!woke) {
    let lost = false;
    try {
      const failed = { ...rec, status: 'failed', code: 'unavailable', finished: Date.now() };
      let f;
      if (w && w.etag) f = await store.setJSON('j/' + job, failed, { onlyIfMatch: w.etag });
      else { const cur = await store.get('j/' + job, { type: 'json' }); f = cur && cur.status === 'queued' ? await store.setJSON('j/' + job, failed) : { modified: false }; }
      lost = !!(f && f.modified === false);
    } catch { /* the sweep tidies it */ }
    if (lost) { needsLog('queued-late'); return reply({ ok: true, fn: FN_VERSION, job, key, poll: 4000 }, 202); }
    for (const t of taken) await pGiveBack(store, keys[t]);
    await planBack(g, now);
    return nReply('unavailable', 502);
  }
  needsLog('queued');
  return reply({ ok: true, fn: FN_VERSION, job, key, poll: 4000 }, 202);
}
async function needsStatus(p) {
  if (typeof p.job !== 'string' || !RE_JOB.test(p.job)) return reply({ ok: false, code: 'gone' }, 404);
  if (typeof p.key !== 'string' || !RE_JKEY.test(p.key)) return reply({ ok: false, code: 'bad-key' }, 403);
  const store = needsStore(), now = Date.now();
  const cas = typeof store.getWithMetadata === 'function';
  let rec = null, etag = null;
  if (cas) { const r = await store.getWithMetadata('j/' + p.job, { type: 'json' }); if (r) { rec = r.data; etag = r.etag; } }
  else rec = await store.get('j/' + p.job, { type: 'json' });
  if (!rec || typeof rec !== 'object' || typeof rec.created !== 'number' || now - rec.created > JOB_KEEP_MS) return reply({ ok: false, code: 'gone' }, 404);
  if (!pHashOk(p.key, rec.keyHash)) return reply({ ok: false, code: 'bad-key' }, 403);
  const stuck = (rec.status === 'running' && now - (rec.started || rec.created) > STUCK_MS) || (rec.status === 'queued' && now - rec.created > STUCK_MS);
  if (stuck) {
    const next = { ...rec, status: 'failed', code: rec.status === 'running' ? 'timeout' : 'unavailable', finished: now };
    const w = await store.setJSON('j/' + p.job, next, cas && etag ? { onlyIfMatch: etag } : undefined);
    if (!w || w.modified !== false) { rec = next; if (rec.counts) await pGiveBack(store, rec.counts.dev); }
  }
  const out = { ok: true, status: rec.status, ms: (rec.finished || now) - rec.created };
  if (rec.status === 'done') Object.assign(out, { made: rec.made, needs: Array.isArray(rec.needs) ? rec.needs : [] });
  if (rec.status === 'failed') out.code = typeof rec.code === 'string' ? rec.code : 'unavailable';
  return reply(out);
}

// ============================================================ THE WORK FOR EACH NEED (advise-2.6, v10.55.0)
const IDEAS_FN = 'ideas-1.1';   // v10.56.0: the group target
const IDEAS_STORE = 'terrain-ideas';
const IDEAS_DEV_DAY = 20, IDEAS_REG_DAY = 30, IDEAS_IP_HOUR = 15, IDEAS_CACHE_MS = 60 * 864e5, PICK_DEV_DAY = 60;
const ideasDayMax = () => { const n = parseInt(process.env.IDEAS_DAY_MAX, 10); return Number.isInteger(n) && n >= 0 && n <= 2000 ? n : 150; };
const IDEAS_MODEL = () => (process.env.IDEAS_MODEL || 'claude-opus-5-5').trim();
const IDEAS_EFFORT = () => { const e = (process.env.IDEAS_EFFORT || 'medium').trim(); return ['low', 'medium', 'high', 'xhigh', 'max'].includes(e) ? e : 'medium'; };
const RE_LIBID = /^[a-z0-9]+(-[a-z0-9]+)*(--[a-z0-9]+(-[a-z0-9]+)*)?$/, RE_SET = /^[0-9a-f]{32}\/(en|es)$/, RE_CLID = /^cl-[0-9a-f]{14}$/;
function ideasStore() {
  if (globalThis.__terrainIdeasStore) return globalThis.__terrainIdeasStore;
  return getStore({ name: IDEAS_STORE, consistency: 'strong' });
}
function ideasLog(code) { try { console.log('[ideas] ' + JSON.stringify({ fn: FN_VERSION, code })); } catch { /* never throws */ } }
const iReply = (code, status, extra) => { ideasLog(code); return reply({ ok: false, code, ...(extra || {}) }, status); };
// → {input} or {field}: the place and its figures (placeInput), the need, the census tags that fire, the library's ideas for it (names)
const RE_GID = /^[a-z]{2,20}$/;
function ideasInput(p) {
  const base = placeInput(p); if (!base.input) return base;
  // v10.56.0: step 2's ideas for one group (the target is a "need" of its own, g-<group>-<in|out>, so the kept set, the job, the pool and
  // ideas-pick work unchanged); exactly one of need and group
  if (p.group != null && p.need != null) return { field: 'target' };
  let target = 'need', G = null, N = p.need;
  if (p.group != null) {
    const g = p.group; if (!nPlain(g)) return { field: 'group' };
    if (!RE_GID.test(String(g.id || ''))) return { field: 'group.id' };
    const gname = pText(g.name, 2, 80); if (!gname) return { field: 'group.name' };
    if (g.reach !== 'in' && g.reach !== 'out') return { field: 'group.reach' };
    if (!Array.isArray(g.themes) || g.themes.length < 1 || g.themes.length > 3 || g.themes.some(t => !LIB_THEMES.has(t))) return { field: 'group.themes' };
    target = 'group'; G = { id: g.id, name: gname, reach: g.reach };
    N = { id: 'g-' + g.id + '-' + g.reach, title: gname + (g.reach === 'in' ? ' · for the church family' : ' · for the community'), cat: 'group', why: '', themes: g.themes };
  }
  if (!nPlain(N)) return { field: 'need' };
  if (!RE_NID.test(String(N.id || ''))) return { field: 'need.id' };
  const title = pText(N.title, 3, 140); if (!title) return { field: 'need.title' };
  const cat = pText(N.cat, 2, 60); if (!cat) return { field: 'need.cat' };
  const why = N.why == null || N.why === '' ? '' : pText(N.why, 1, 400); if (why == null) return { field: 'need.why' };
  if (!Array.isArray(N.themes) || N.themes.length > 3 || N.themes.some(t => !LIB_THEMES.has(t))) return { field: 'need.themes' };
  if (!Array.isArray(p.tags) || p.tags.length > 80 || p.tags.some(t => typeof t !== 'string' || t.length > 40)) return { field: 'tags' };   // the page's profile tags: only the library's are kept
  if (!Array.isArray(p.have) || p.have.length > 40) return { field: 'have' };
  const have = [];
  for (const h of p.have) {
    if (!nPlain(h) || typeof h.id !== 'string' || h.id.length > 110 || !RE_LIBID.test(h.id)) return { field: 'have.id' };
    const name = pText(h.name, 3, 120); if (!name) return { field: 'have.name' };
    if (![1, 2, 3].includes(h.lift)) return { field: 'have.lift' };
    have.push({ id: h.id, name, lift: h.lift });
  }
  if (new Set(have.map(h => h.id)).size !== have.length) return { field: 'have.id' };
  return { input: { ...base.input, need: { id: N.id, title, cat, why, themes: [...new Set(N.themes)] }, tags: [...new Set(p.tags.filter(t => LIB_TAGS.has(t)))], have,
    ...(G ? { target, group: G } : {}) } };
}
async function ideasRoute(request, context, p) {
  if (p.mode === 'ideas-status') return ideasStatus(p);
  if (!KEY) return iReply('nokey', 503);
  if (!PASS || ideasDayMax() === 0) return iReply('disabled', 403);
  const g = await claudeGate(request); if (!g.ok) return iReply('locked', 401);   // v10.72.0
  const secret = pRegSecret();
  let rid = null;
  if (secret) { rid = pRegTokenOk(request.headers.get('x-terrain-reg'), secret); if (!rid) return iReply('noreg', 401); }
  if (typeof p.device !== 'string' || !RE_DEVICE.test(p.device)) return iReply('bad-input', 400, { field: 'device' });
  if (p.mode === 'ideas-pick') return ideasPick(p);
  const got = ideasInput(p);
  if (!got.input) return iReply('bad-input', 400, { field: got.field });
  const I = got.input, store = ideasStore(), now = Date.now();
  // kept for the place, the need AND the figures (as the needs list): nobody can leave a set made from other numbers for another pastor
  const cacheKey = 'i/' + pSha('terrain-ideas|' + [I.place.tract, I.place.town, I.place.county, I.place.state].join('|').toLowerCase() + '|' + I.need.id + '|'
    + I.need.title.toLowerCase() + '|' + pSha(JSON.stringify(I.figs))).slice(0, 32) + '/' + I.lang;
  if (p.fresh !== true) {
    let hit = null; try { hit = await store.get(cacheKey, { type: 'json' }); } catch { hit = null; }
    if (hit && Array.isArray(hit.ideas) && typeof hit.at === 'number' && now - hit.at < IDEAS_CACHE_MS) {
      ideasLog('cached');
      return reply({ ok: true, fn: FN_VERSION, cached: true, made: hit.made, ideas: hit.ideas, keep: Array.isArray(hit.keep) ? hit.keep : [], set: cacheKey.slice(2) });
    }
  }
  const day = new Date(now).toISOString().slice(0, 10), hour = new Date(now).toISOString().slice(0, 13);
  const bucket = pClientIp(request, context);
  const keys = { dev: 'c/dev/' + day + '/' + pSha('terrain-ideas-dev|' + p.device).slice(0, 16), reg: rid ? 'c/reg/' + day + '/' + rid : null,
    ip: bucket ? await pIpKey(store, hour, bucket) : null, site: 'c/site/' + day };
  const plan = [['dev', IDEAS_DEV_DAY, 'limit-device', nextUtcDay(now)], ['reg', IDEAS_REG_DAY, 'limit-reg', nextUtcDay(now)],
    ['ip', IDEAS_IP_HOUR, 'limit-ip', nextUtcHour(now)], ['site', ideasDayMax(), 'limit-site', nextUtcDay(now)]];
  const taken = [];
  for (const [k, max, code, until] of plan) {
    if (!keys[k]) continue;
    if (!(await pBump(store, keys[k], max, now))) {
      for (const t of taken) await pGiveBack(store, keys[t]);
      return iReply(code, 429, { retryAfter: Math.max(1, Math.ceil((until - now) / 1000)) });
    }
    taken.push(k);
  }
  { const over = await planTake(g, now); if (over) { for (const t of taken) await pGiveBack(store, keys[t]); return iReply('limit-plan', 429, { retryAfter: over.retryAfter, max: over.max }); } }   // v10.72.0: a plan's day
  const job = pRand(16), key = pRand(32), worker = pRand(32);
  const rec = { v: 1, status: 'queued', created: now, keyHash: pSha(key), workerHash: pSha(worker), input: I, cacheKey, fresh: p.fresh === true,
    model: IDEAS_MODEL(), effort: IDEAS_EFFORT(), counts: { dev: keys.dev } };
  const w = await store.setJSON('j/' + job, rec, { onlyIfNew: true });
  if (w && w.modified === false) { for (const t of taken) await pGiveBack(store, keys[t]); await planBack(g, now); return iReply('busy', 503); }
  let woke = false;
  try {
    const res = await fetch(new URL('/.netlify/functions/advise-ideas', request.url), {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ job, worker }), signal: AbortSignal.timeout(5000) });
    woke = res && res.status === 202;
  } catch { woke = false; }
  if (!woke) {
    let lost = false;
    try {
      const failed = { ...rec, status: 'failed', code: 'unavailable', finished: Date.now() };
      let f;
      if (w && w.etag) f = await store.setJSON('j/' + job, failed, { onlyIfMatch: w.etag });
      else { const cur = await store.get('j/' + job, { type: 'json' }); f = cur && cur.status === 'queued' ? await store.setJSON('j/' + job, failed) : { modified: false }; }
      lost = !!(f && f.modified === false);
    } catch { /* the sweep tidies it */ }
    if (lost) { ideasLog('queued-late'); return reply({ ok: true, fn: FN_VERSION, job, key, poll: 4000 }, 202); }
    for (const t of taken) await pGiveBack(store, keys[t]);
    await planBack(g, now);
    return iReply('unavailable', 502);
  }
  ideasLog('queued');
  return reply({ ok: true, fn: FN_VERSION, job, key, poll: 4000 }, 202);
}
async function ideasStatus(p) {
  if (typeof p.job !== 'string' || !RE_JOB.test(p.job)) return reply({ ok: false, code: 'gone' }, 404);
  if (typeof p.key !== 'string' || !RE_JKEY.test(p.key)) return reply({ ok: false, code: 'bad-key' }, 403);
  const store = ideasStore(), now = Date.now();
  const cas = typeof store.getWithMetadata === 'function';
  let rec = null, etag = null;
  if (cas) { const r = await store.getWithMetadata('j/' + p.job, { type: 'json' }); if (r) { rec = r.data; etag = r.etag; } }
  else rec = await store.get('j/' + p.job, { type: 'json' });
  if (!rec || typeof rec !== 'object' || typeof rec.created !== 'number' || now - rec.created > JOB_KEEP_MS) return reply({ ok: false, code: 'gone' }, 404);
  if (!pHashOk(p.key, rec.keyHash)) return reply({ ok: false, code: 'bad-key' }, 403);
  const stuck = (rec.status === 'running' && now - (rec.started || rec.created) > STUCK_MS) || (rec.status === 'queued' && now - rec.created > STUCK_MS);
  if (stuck) {
    const next = { ...rec, status: 'failed', code: rec.status === 'running' ? 'timeout' : 'unavailable', finished: now };
    const w = await store.setJSON('j/' + p.job, next, cas && etag ? { onlyIfMatch: etag } : undefined);
    if (!w || w.modified !== false) { rec = next; if (rec.counts) await pGiveBack(store, rec.counts.dev); }
  }
  const out = { ok: true, status: rec.status, ms: (rec.finished || now) - rec.created };
  if (rec.status === 'done') Object.assign(out, { made: rec.made, ideas: Array.isArray(rec.ideas) ? rec.ideas : [], keep: Array.isArray(rec.keep) ? rec.keep : [],
    set: typeof rec.cacheKey === 'string' ? rec.cacheKey.slice(2) : null });
  if (rec.status === 'failed') out.code = typeof rec.code === 'string' ? rec.code : 'unavailable';
  return reply(out);
}
// A pastor picked one of Claude's ideas: the server's own copy of it goes to the pool (counted once a device a day), for the library.
async function ideasPick(p) {
  const set = typeof p.set === 'string' && RE_SET.test(p.set) ? p.set : null; if (!set) return iReply('bad-input', 400, { field: 'set' });
  const id = typeof p.id === 'string' && RE_CLID.test(p.id) ? p.id : null; if (!id) return iReply('bad-input', 400, { field: 'id' });
  const store = ideasStore(), now = Date.now(), day = new Date(now).toISOString().slice(0, 10);
  if (!(await pBump(store, 'c/pkd/' + day + '/' + pSha('terrain-ideas-pick|' + p.device).slice(0, 16), PICK_DEV_DAY, now))) return iReply('limit-device', 429);
  let rec = null; try { rec = await store.get('i/' + set, { type: 'json' }); } catch { rec = null; }
  const idea = rec && Array.isArray(rec.ideas) ? rec.ideas.find(x => x && x.id === id) : null;
  const needId = rec && rec.need && RE_NID.test(String(rec.need.id || '')) ? rec.need.id : null;
  if (!idea || !needId) return iReply('gone', 404);
  const once = await store.setJSON('c/pk1/' + day + '/' + pSha('terrain-ideas-pick1|' + p.device + '|' + id).slice(0, 16), { at: now }, { onlyIfNew: true });
  const counted = !(once && once.modified === false);
  if (counted) {
    const key = 'p/' + needId + '/' + id, cas = typeof store.getWithMetadata === 'function';
    for (let i = 0; i < 6; i++) {
      let cur = null, etag;
      if (cas) { const r = await store.getWithMetadata(key, { type: 'json' }); if (r) { cur = r.data; etag = r.etag; } }
      else cur = await store.get(key, { type: 'json' });
      const next = nPlain(cur) ? { ...cur, picks: (Number.isInteger(cur.picks) ? cur.picks : 0) + 1, last: now }
        : { v: 1, idea, need: { id: needId, title: String(rec.need.title || '').slice(0, 140) }, town: String(rec.town || '').slice(0, 80), lang: rec.lang === 'es' ? 'es' : 'en', picks: 1, first: now, last: now };
      const w = await store.setJSON(key, next, cur == null ? { onlyIfNew: true } : (cas && etag ? { onlyIfMatch: etag } : undefined));
      if (!w || w.modified !== false) break;
    }
  }
  ideasLog(counted ? 'picked' : 'picked-again');
  return reply({ ok: true, fn: FN_VERSION, counted });
}

// ============================================================ THE PROPOSAL'S WORDS (advise-2.7, v10.56.0)
const CASE_FN = 'case-1.0';
const CASE_STORE = 'terrain-case';
const CASE_DEV_DAY = 20, CASE_REG_DAY = 30, CASE_IP_HOUR = 15, CASE_CACHE_MS = 60 * 864e5;
const caseDayMax = () => { const n = parseInt(process.env.CASE_DAY_MAX, 10); return Number.isInteger(n) && n >= 0 && n <= 2000 ? n : 150; };
const CASE_MODEL = () => (process.env.CASE_MODEL || 'claude-opus-5-5').trim();
const CASE_EFFORT = () => { const e = (process.env.CASE_EFFORT || 'medium').trim(); return ['low', 'medium', 'high', 'xhigh', 'max'].includes(e) ? e : 'medium'; };
const CASE_TYPES = new Set(['board', 'team', 'congregation', 'conference']);
const RE_SLOT = /^[a-z]{2,12}:\d{1,2}$/, RE_STYPE = /^[a-z]{2,12}$/;
const CASE_NAMES = ['church', 'pastor', 'coordinator'];
function caseStore() {
  if (globalThis.__terrainCaseStore) return globalThis.__terrainCaseStore;
  return getStore({ name: CASE_STORE, consistency: 'strong' });
}
function caseLog(code) { try { console.log('[case] ' + JSON.stringify({ fn: FN_VERSION, code })); } catch { /* never throws */ } }
const cReply = (code, status, extra) => { caseLog(code); return reply({ ok: false, code, ...(extra || {}) }, status); };
// a text of the slides: no markup (pText), and braces only as the three names the page puts in place of real ones
const cBraces = s => !/[{}]/.test(String(s).replace(/\{(church|pastor|coordinator)\}/g, ''));
const cText = (v, min, max) => { const s = pText(v, min, max); return s != null && cBraces(s) ? s : null; };
const cOpt = (v, max) => v == null || v === '' ? '' : cText(v, 1, max);
// → {input} or {field}. The group, the idea, the goal, the town and state, the slides' words (names replaced on the page). Nothing else.
function caseInput(p) {
  const lang = p.lang === 'es' ? 'es' : 'en';
  const g = p.group; if (!nPlain(g)) return { field: 'group' };
  if (!RE_GID.test(String(g.id || ''))) return { field: 'group.id' };
  const gname = cText(g.name, 2, 80); if (!gname) return { field: 'group.name' };
  if (!CASE_TYPES.has(g.type)) return { field: 'group.type' };
  const I = p.idea; if (!nPlain(I)) return { field: 'idea' };
  const iname = cText(I.name, 3, 120); if (!iname) return { field: 'idea.name' };
  const d = cOpt(I.d, 600); if (d == null) return { field: 'idea.d' };
  if (!Array.isArray(I.how) || I.how.length > 6) return { field: 'idea.how' };
  const how = []; for (const h of I.how) { const t = cText(h, 3, 220); if (!t) return { field: 'idea.how' }; how.push(t); }
  const runs = cOpt(I.runs, 80); if (runs == null) return { field: 'idea.runs' };
  const size = I.size == null ? null : [1, 2, 3].includes(I.size) ? I.size : undefined; if (size === undefined) return { field: 'idea.size' };
  const goal = cOpt(p.goal, 400); if (goal == null) return { field: 'goal' };
  const P = p.place; if (!nPlain(P)) return { field: 'place' };
  const town = pText(P.town, 2, 80); if (!town) return { field: 'place.town' };
  const st = typeof P.state === 'string' && /^[A-Za-z]{2}$/.test(P.state) ? P.state.toUpperCase() : null; if (!st || !US_STATES[st]) return { field: 'place.state' };
  if (!Array.isArray(p.slides) || p.slides.length < 3 || p.slides.length > 14) return { field: 'slides' };
  const slides = [];
  for (const x of p.slides) {
    if (!nPlain(x) || !RE_SLOT.test(String(x.slot || '')) || !RE_STYPE.test(String(x.type || ''))) return { field: 'slides.slot' };
    const kicker = cOpt(x.kicker, 80), head = cOpt(x.head, 200), verse = cOpt(x.verse, 60);
    if (kicker == null || head == null || verse == null) return { field: 'slides.text' };
    if (!Array.isArray(x.lines) || x.lines.length > 14) return { field: 'slides.lines' };
    const lines = []; for (const l of x.lines) { const t = cText(l, 1, 400); if (!t) return { field: 'slides.lines' }; lines.push(t); }
    slides.push({ slot: x.slot, type: x.type, kicker, head, lines, verse });
  }
  if (new Set(slides.map(x => x.slot)).size !== slides.length) return { field: 'slides.slot' };
  if (!Array.isArray(p.questions) || p.questions.length > 8) return { field: 'questions' };
  const questions = []; for (const q of p.questions) { const t = cText(q, 3, 200); if (!t) return { field: 'questions' }; questions.push(t); }
  const input = { lang, group: { id: g.id, name: gname, type: g.type }, idea: { name: iname, d, how, runs, size }, goal, place: { town, state: st }, slides, questions };
  const all = JSON.stringify(input);
  if (all.length > 30000) return { field: 'size' };
  input.names = CASE_NAMES.filter(n => all.includes('{' + n + '}'));
  return { input };
}
async function caseRoute(request, context, p) {
  if (p.mode === 'case-status') return caseStatus(p);
  if (!KEY) return cReply('nokey', 503);
  if (!PASS || caseDayMax() === 0) return cReply('disabled', 403);
  const g = await claudeGate(request); if (!g.ok) return cReply('locked', 401);   // v10.72.0
  const secret = pRegSecret();
  let rid = null;
  if (secret) { rid = pRegTokenOk(request.headers.get('x-terrain-reg'), secret); if (!rid) return cReply('noreg', 401); }
  if (typeof p.device !== 'string' || !RE_DEVICE.test(p.device)) return cReply('bad-input', 400, { field: 'device' });
  const got = caseInput(p);
  if (!got.input) return cReply('bad-input', 400, { field: got.field });
  const I = got.input, store = caseStore(), now = Date.now();
  // kept for exactly this input: the same slides, words and names; anything else is its own study
  const cacheKey = 'w/' + pSha('terrain-case|' + JSON.stringify(I)).slice(0, 32) + '/' + I.lang;
  if (p.fresh !== true) {
    let hit = null; try { hit = await store.get(cacheKey, { type: 'json' }); } catch { hit = null; }
    if (hit && nPlain(hit.words) && typeof hit.at === 'number' && now - hit.at < CASE_CACHE_MS) {
      caseLog('cached');
      return reply({ ok: true, fn: FN_VERSION, cached: true, made: hit.made, words: hit.words });
    }
  }
  const day = new Date(now).toISOString().slice(0, 10), hour = new Date(now).toISOString().slice(0, 13);
  const bucket = pClientIp(request, context);
  const keys = { dev: 'c/dev/' + day + '/' + pSha('terrain-case-dev|' + p.device).slice(0, 16), reg: rid ? 'c/reg/' + day + '/' + rid : null,
    ip: bucket ? await pIpKey(store, hour, bucket) : null, site: 'c/site/' + day };
  const plan = [['dev', CASE_DEV_DAY, 'limit-device', nextUtcDay(now)], ['reg', CASE_REG_DAY, 'limit-reg', nextUtcDay(now)],
    ['ip', CASE_IP_HOUR, 'limit-ip', nextUtcHour(now)], ['site', caseDayMax(), 'limit-site', nextUtcDay(now)]];
  const taken = [];
  for (const [k, max, code, until] of plan) {
    if (!keys[k]) continue;
    if (!(await pBump(store, keys[k], max, now))) {
      for (const t of taken) await pGiveBack(store, keys[t]);
      return cReply(code, 429, { retryAfter: Math.max(1, Math.ceil((until - now) / 1000)) });
    }
    taken.push(k);
  }
  { const over = await planTake(g, now); if (over) { for (const t of taken) await pGiveBack(store, keys[t]); return cReply('limit-plan', 429, { retryAfter: over.retryAfter, max: over.max }); } }   // v10.72.0: a plan's day
  const job = pRand(16), key = pRand(32), worker = pRand(32);
  const rec = { v: 1, status: 'queued', created: now, keyHash: pSha(key), workerHash: pSha(worker), input: I, cacheKey, fresh: p.fresh === true,
    model: CASE_MODEL(), effort: CASE_EFFORT(), counts: { dev: keys.dev } };
  const w = await store.setJSON('j/' + job, rec, { onlyIfNew: true });
  if (w && w.modified === false) { for (const t of taken) await pGiveBack(store, keys[t]); await planBack(g, now); return cReply('busy', 503); }
  let woke = false;
  try {
    const res = await fetch(new URL('/.netlify/functions/advise-case', request.url), {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ job, worker }), signal: AbortSignal.timeout(5000) });
    woke = res && res.status === 202;
  } catch { woke = false; }
  if (!woke) {
    let lost = false;
    try {
      const failed = { ...rec, status: 'failed', code: 'unavailable', finished: Date.now() };
      let f;
      if (w && w.etag) f = await store.setJSON('j/' + job, failed, { onlyIfMatch: w.etag });
      else { const cur = await store.get('j/' + job, { type: 'json' }); f = cur && cur.status === 'queued' ? await store.setJSON('j/' + job, failed) : { modified: false }; }
      lost = !!(f && f.modified === false);
    } catch { /* the sweep tidies it */ }
    if (lost) { caseLog('queued-late'); return reply({ ok: true, fn: FN_VERSION, job, key, poll: 4000 }, 202); }
    for (const t of taken) await pGiveBack(store, keys[t]);
    await planBack(g, now);
    return cReply('unavailable', 502);
  }
  caseLog('queued');
  return reply({ ok: true, fn: FN_VERSION, job, key, poll: 4000 }, 202);
}
async function caseStatus(p) {
  if (typeof p.job !== 'string' || !RE_JOB.test(p.job)) return reply({ ok: false, code: 'gone' }, 404);
  if (typeof p.key !== 'string' || !RE_JKEY.test(p.key)) return reply({ ok: false, code: 'bad-key' }, 403);
  const store = caseStore(), now = Date.now();
  const cas = typeof store.getWithMetadata === 'function';
  let rec = null, etag = null;
  if (cas) { const r = await store.getWithMetadata('j/' + p.job, { type: 'json' }); if (r) { rec = r.data; etag = r.etag; } }
  else rec = await store.get('j/' + p.job, { type: 'json' });
  if (!rec || typeof rec !== 'object' || typeof rec.created !== 'number' || now - rec.created > JOB_KEEP_MS) return reply({ ok: false, code: 'gone' }, 404);
  if (!pHashOk(p.key, rec.keyHash)) return reply({ ok: false, code: 'bad-key' }, 403);
  const stuck = (rec.status === 'running' && now - (rec.started || rec.created) > STUCK_MS) || (rec.status === 'queued' && now - rec.created > STUCK_MS);
  if (stuck) {
    const next = { ...rec, status: 'failed', code: rec.status === 'running' ? 'timeout' : 'unavailable', finished: now };
    const w = await store.setJSON('j/' + p.job, next, cas && etag ? { onlyIfMatch: etag } : undefined);
    if (!w || w.modified !== false) { rec = next; if (rec.counts) await pGiveBack(store, rec.counts.dev); }
  }
  const out = { ok: true, status: rec.status, ms: (rec.finished || now) - rec.created };
  if (rec.status === 'done') Object.assign(out, { made: rec.made, words: nPlain(rec.words) ? rec.words : null });
  if (rec.status === 'failed') out.code = typeof rec.code === 'string' ? rec.code : 'unavailable';
  return reply(out);
}

// ============================================================ THE HISTORY OF THE PLACE (advise-2.9, v10.94.0)
// The Community Survey's "Local history": what took place in this town and its county and shaped the people there. The study runs in
// advise-history.mjs. In come the town's, the county's and the state's names only. A place's history does not depend on who asks or on any
// figure, so what one study found is kept a year and given to every registered pastor of the place, before the lock and at no cost; a new
// study needs the lock, as every Claude study does. Limits: HISTORY_DEV_DAY a device, HISTORY_REG_DAY a registration a day, HISTORY_IP_HOUR an
// address an hour, HISTORY_DAY_MAX (60) for the site.
// (advise-2.10, v10.95.0) Mode 'church-history': the same for ONE church of "Churches nearby", asked only when the pastor taps for it. In come
// that church's public name, its tradition and (never for the pastor's own) its public address, with the same three names. Kept a year by the
// church's name, tradition, address and place (two of one name are two churches); "nothing was found" is kept 60 days, so it is not paid for again at each tap. Its own counters; the site's one is shared.
const HISTORY_FN = 'history-1.1';
const CHURCH_DEV_DAY = 12, CHURCH_REG_DAY = 20, CHURCH_IP_HOUR = 15, CHURCH_NONE_MS = 60 * 864e5;
const hFold = s => String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const HISTORY_STORE = 'terrain-history';
const HISTORY_DEV_DAY = 8, HISTORY_REG_DAY = 12, HISTORY_IP_HOUR = 10, HISTORY_CACHE_MS = 365 * 864e5;
const historyDayMax = () => { const n = parseInt(process.env.HISTORY_DAY_MAX, 10); return Number.isInteger(n) && n >= 0 && n <= 1000 ? n : 60; };
function historyStore() {
  if (globalThis.__terrainHistoryStore) return globalThis.__terrainHistoryStore;
  return getStore({ name: HISTORY_STORE, consistency: 'strong' });
}
function historyLog(code) { try { console.log('[history] ' + JSON.stringify({ fn: FN_VERSION, code })); } catch { /* never throws */ } }
const hReply = (code, status, extra) => { historyLog(code); return reply({ ok: false, code, ...(extra || {}) }, status); };
function historyInput(p) {
  const P = p.place;
  if (!nPlain(P)) return { field: 'place' };
  const town = pText(P.town, 2, 80); if (!town) return { field: 'place.town' };
  const county = pText(P.county, 2, 80); if (!county) return { field: 'place.county' };
  const st = typeof P.state === 'string' && /^[A-Za-z]{2}$/.test(P.state) ? P.state.toUpperCase() : null;
  const stateName = st ? US_STATES[st] : null; if (!stateName) return { field: 'place.state' };
  const input = { lang: p.lang === 'es' ? 'es' : 'en', place: { town, county, state: st, stateName } };
  if (p.mode === 'church-history') {
    const C = p.church; if (!nPlain(C)) return { field: 'church' };
    const name = pText(C.name, 3, 120); if (!name || !hFold(name)) return { field: 'church.name' };
    const trad = C.trad == null || C.trad === '' ? null : pText(C.trad, 2, 60), addr = C.addr == null || C.addr === '' ? null : pText(C.addr, 3, 160);
    input.church = { name, ...(trad ? { trad } : {}), ...(addr ? { addr } : {}) };
  }
  return { input };
}
async function historyRoute(request, context, p) {
  if (p.mode === 'history-status') return historyStatus(p);
  const secret = pRegSecret();
  let rid = null;
  if (secret) { rid = pRegTokenOk(request.headers.get('x-terrain-reg'), secret); if (!rid) return hReply('noreg', 401); }
  if (typeof p.device !== 'string' || !RE_DEVICE.test(p.device)) return hReply('bad-input', 400, { field: 'device' });
  const got = historyInput(p);
  if (!got.input) return hReply('bad-input', 400, { field: got.field });
  const I = got.input, C = I.church, store = historyStore(), now = Date.now();
  const cacheKey = 'h/' + pSha((C ? 'terrain-history-church|' + [C.name, C.trad || '', C.addr || ''].map(hFold).join('|') + '|' : 'terrain-history-place|') + [I.place.town, I.place.county, I.place.state].join('|').toLowerCase()).slice(0, 32) + '/' + I.lang;
  if (p.fresh !== true) {
    let hit = null; try { hit = await store.get(cacheKey, { type: 'json' }); } catch { hit = null; }
    const age = hit && typeof hit.at === 'number' ? now - hit.at : Infinity, none = !!(C && hit && hit.none === true);
    if (hit && (none ? age < CHURCH_NONE_MS : (C ? nPlain(hit.church) : Array.isArray(hit.items)) && age < HISTORY_CACHE_MS)) {
      historyLog('cached');
      return reply({ ok: true, fn: FN_VERSION, cached: true, made: hit.made, ...(none ? { none } : C ? { church: hit.church } : { items: hit.items }) });
    }
  }
  if (!KEY) return hReply('nokey', 503);
  if (!PASS || historyDayMax() === 0) return hReply('disabled', 403);
  const g = await claudeGate(request); if (!g.ok) return hReply('locked', 401);
  const day = new Date(now).toISOString().slice(0, 10), hour = new Date(now).toISOString().slice(0, 13);
  const bucket = pClientIp(request, context);
  const keys = { dev: 'c/dev/' + day + '/' + pSha((C ? 'terrain-church-dev|' : 'terrain-history-dev|') + p.device).slice(0, 16), reg: !rid ? null : 'c/reg/' + day + '/' + (C ? pSha('terrain-church-reg|' + rid).slice(0, 16) : rid),
    ip: bucket ? await pIpKey(store, hour, C ? 'church|' + bucket : bucket) : null, site: 'c/site/' + day };
  const plan = [['dev', C ? CHURCH_DEV_DAY : HISTORY_DEV_DAY, 'limit-device', nextUtcDay(now)], ['reg', C ? CHURCH_REG_DAY : HISTORY_REG_DAY, 'limit-reg', nextUtcDay(now)],
    ['ip', C ? CHURCH_IP_HOUR : HISTORY_IP_HOUR, 'limit-ip', nextUtcHour(now)], ['site', historyDayMax(), 'limit-site', nextUtcDay(now)]];
  const taken = [];
  const back = async () => { for (const t of taken) await pGiveBack(store, keys[t]); };
  for (const [k, max, code, until] of plan) {
    if (!keys[k]) continue;
    if (!(await pBump(store, keys[k], max, now))) { await back(); return hReply(code, 429, { retryAfter: Math.max(1, Math.ceil((until - now) / 1000)) }); }
    taken.push(k);
  }
  { const over = await planTake(g, now); if (over) { await back(); return hReply('limit-plan', 429, { retryAfter: over.retryAfter, max: over.max }); } }
  const job = pRand(16), key = pRand(32), worker = pRand(32);
  const rec = { v: 1, status: 'queued', created: now, keyHash: pSha(key), workerHash: pSha(worker), input: I, cacheKey, fresh: p.fresh === true, counts: { dev: keys.dev } };
  const w = await store.setJSON('j/' + job, rec, { onlyIfNew: true });
  if (w && w.modified === false) { await back(); await planBack(g, now); return hReply('busy', 503); }
  let woke = false;
  try {
    const res = await fetch(new URL('/.netlify/functions/advise-history', request.url), {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ job, worker }), signal: AbortSignal.timeout(5000) });
    woke = res && res.status === 202;
  } catch { woke = false; }
  if (!woke) {
    // a wake-up that timed out fails the job only while it is still queued: a worker that took it keeps its result and the counts
    let lost = false;
    try {
      const failed = { ...rec, status: 'failed', code: 'unavailable', finished: Date.now() };
      let f;
      if (w && w.etag) f = await store.setJSON('j/' + job, failed, { onlyIfMatch: w.etag });
      else { const cur = await store.get('j/' + job, { type: 'json' }); f = cur && cur.status === 'queued' ? await store.setJSON('j/' + job, failed) : { modified: false }; }
      lost = !!(f && f.modified === false);
    } catch { /* the sweep tidies it */ }
    if (!lost) { await back(); await planBack(g, now); return hReply('unavailable', 502); }
  }
  historyLog(woke ? 'queued' : 'queued-late');
  return reply({ ok: true, fn: FN_VERSION, job, key, poll: 4000 }, 202);
}
async function historyStatus(p) {
  if (typeof p.job !== 'string' || !RE_JOB.test(p.job)) return reply({ ok: false, code: 'gone' }, 404);
  if (typeof p.key !== 'string' || !RE_JKEY.test(p.key)) return reply({ ok: false, code: 'bad-key' }, 403);
  const store = historyStore(), now = Date.now();
  const cas = typeof store.getWithMetadata === 'function';
  let rec = null, etag = null;
  if (cas) { const r = await store.getWithMetadata('j/' + p.job, { type: 'json' }); if (r) { rec = r.data; etag = r.etag; } }
  else rec = await store.get('j/' + p.job, { type: 'json' });
  if (!rec || typeof rec !== 'object' || typeof rec.created !== 'number' || now - rec.created > JOB_KEEP_MS) return reply({ ok: false, code: 'gone' }, 404);
  if (!pHashOk(p.key, rec.keyHash)) return reply({ ok: false, code: 'bad-key' }, 403);
  const stuck = (rec.status === 'running' && now - (rec.started || rec.created) > STUCK_MS) || (rec.status === 'queued' && now - rec.created > STUCK_MS);
  if (stuck) {
    const next = { ...rec, status: 'failed', code: rec.status === 'running' ? 'timeout' : 'unavailable', finished: now };
    const w = await store.setJSON('j/' + p.job, next, cas && etag ? { onlyIfMatch: etag } : undefined);
    if (!w || w.modified !== false) { rec = next; if (rec.counts) await pGiveBack(store, rec.counts.dev); }
  }
  const out = { ok: true, status: rec.status, ms: (rec.finished || now) - rec.created };
  if (rec.status === 'done') Object.assign(out, { made: rec.made, ...(rec.none === true ? { none: true } : nPlain(rec.church) ? { church: rec.church } : { items: Array.isArray(rec.items) ? rec.items : [] }) });
  if (rec.status === 'failed') out.code = typeof rec.code === 'string' ? rec.code : 'unavailable';
  return reply(out);
}

async function callClaude(key, body){
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
  });
  const data = await res.json().catch(() => null);
  return { res, data };
}

function apiError(res, data){
  const detail = data && data.error && data.error.message ? data.error.message : 'HTTP ' + res.status;
  if (res.status === 401 || /api-key|authentication/i.test(detail)) {
    return reply({ error: 'Anthropic rejected the API key. Copy it again from console.anthropic.com (it begins sk-ant-), ' +
      'paste it into Netlify as ANTHROPIC_API_KEY with no spaces or line breaks, and redeploy.' }, 401);
  }
  if (res.status === 400 && /model/i.test(detail)) {
    return reply({ error: 'That model name was not accepted: "' + MODEL + '". Check the ADVISE_MODEL variable, or remove it to use the default.' }, 400);
  }
  if (res.status === 429) {
    return reply({ error: 'Rate limited by Anthropic, or the account has no credit. Check billing at console.anthropic.com, then try again.' }, 429);
  }
  return reply({ error: 'The AI service refused the request: ' + detail }, 502);
}

// The model is asked for bare JSON. Occasionally it fences it anyway, or
// prefaces it. Strip the fence and find the outermost array before giving up.
function extractArray(text){
  let t = String(text || '').trim();
  t = t.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try { const j = JSON.parse(t); if (Array.isArray(j)) return j; if (j && Array.isArray(j.ideas)) return j.ideas; } catch {}
  const a = t.indexOf('['), b = t.lastIndexOf(']');
  if (a >= 0 && b > a) { try { const j = JSON.parse(t.slice(a, b + 1)); if (Array.isArray(j)) return j; } catch {} }
  return null;
}

const SKILL_KEYS = ['lead','medical','teach','kids','cook','music','lang','trade','vehicle','weekday','admin'];
function cleanIdea(x){
  if (!x || typeof x !== 'object') return null;
  const s = v => (typeof v === 'string' ? v.trim() : '');
  const name = s(x.name).slice(0, 80);
  const why = s(x.why).slice(0, 600);
  if (!name || !why) return null;
  const steps = Array.isArray(x.first) ? x.first.map(s).filter(Boolean).slice(0, 6) : [];
  const ppl = Number.isInteger(x.ppl) && x.ppl >= 1 && x.ppl <= 40 ? x.ppl : 2;
  const cost = [0,1,2].includes(x.cost) ? x.cost : 1;
  const skills = Array.isArray(x.skills) ? x.skills.map(s).filter(k => SKILL_KEYS.includes(k)) : [];
  const metric = /^[a-zA-Z0-9]{2,32}$/.test(s(x.metric)) ? s(x.metric) : '';
  const room = /^[a-z]{2,16}$/.test(s(x.room).toLowerCase()) ? s(x.room).toLowerCase() : '';
  return {
    name, why, metric, room,
    what:   s(x.what).slice(0, 800),
    first:  steps,
    week1:  s(x.week1).slice(0, 400),
    ppl, cost, skills,
    watch:  s(x.watch).slice(0, 400),
    unlike: s(x.unlike).slice(0, 300)
  };
}

export default async (request, context) => {
  if (request.method === 'GET') {
    return reply({
      enabled: !!KEY, model: MODEL, fn: FN_VERSION, locked: !!PASS,
      keyLooksRight: KEY.startsWith('sk-ant-') && KEY.length > 40, keyLength: KEY.length,
      maxIdeasPerCall: MAX_IDEAS_PER_CALL, kinds: Object.keys(KINDS), topic: true,
      prices: !!KEY && !!PASS && pricesDayMax() > 0, pricesFn: PRICES_FN,   // v10.44 review: PRICES_DAY_MAX=0 turns the button off too
      needs: !!KEY && !!PASS && needsDayMax() > 0, needsFn: NEEDS_FN,       // v10.53.0: the needs list (NEEDS_DAY_MAX=0 turns it off)
      ideas: !!KEY && !!PASS && ideasDayMax() > 0, ideasFn: IDEAS_FN,       // v10.55.0: the work for each need (IDEAS_DAY_MAX=0 turns it off)
      case: !!KEY && !!PASS && caseDayMax() > 0, caseFn: CASE_FN,           // v10.56.0: the proposal's words (CASE_DAY_MAX=0 turns them off)
      history: !!KEY && !!PASS && historyDayMax() > 0, historyFn: HISTORY_FN   // v10.94.0: the history of the place (HISTORY_DAY_MAX=0 turns it off)
    });
  }
  if (request.method !== 'POST') return reply({ error: 'Use GET or POST.' }, 405);
  // advise-2.4: the body is read first, so the two price modes keep their own order of checks (prices: key, passphrase SET,
  // registration, input, limits). Every other mode answers exactly as before (lock, key, size, JSON, summary).
  let raw = null, early = null;
  try { raw = await request.text(); } catch { raw = null; }
  if (raw != null && raw.length <= MAX_BODY) { try { early = JSON.parse(raw); } catch { early = null; } }
  if (early && (early.mode === 'needs' || early.mode === 'needs-status')) {
    try { return await needsRoute(request, context, early); }
    catch (e) { needsLog('error'); return reply({ error: 'The needs list could not be made just now.', code: 'unavailable' }, 502); }
  }
  if (early && (early.mode === 'ideas' || early.mode === 'ideas-status' || early.mode === 'ideas-pick')) {
    try { return await ideasRoute(request, context, early); }
    catch (e) { ideasLog('error'); return reply({ error: 'The ideas could not be made just now.', code: 'unavailable' }, 502); }
  }
  if (early && (early.mode === 'case' || early.mode === 'case-status')) {
    try { return await caseRoute(request, context, early); }
    catch (e) { caseLog('error'); return reply({ error: 'The words could not be written just now.', code: 'unavailable' }, 502); }
  }
  if (early && (early.mode === 'history' || early.mode === 'church-history' || early.mode === 'history-status')) {
    try { return await historyRoute(request, context, early); }
    catch (e) { historyLog('error'); return reply({ error: 'The history could not be found just now.', code: 'unavailable' }, 502); }
  }
  if (early && (early.mode === 'prices' || early.mode === 'prices-status')) {
    try { return await pricesRoute(request, context, early); }
    catch (e) { pricesLog('error'); return reply({ error: 'Prices could not be found just now.', code: 'unavailable' }, 502); }
  }
  const gate = await claudeGate(request);   // v10.72.0: the passphrase or a tester code, or a plan with payments on
  if (!gate.ok) {
    return reply({ error: 'This ministry planner is private to the pastor who set it up.', code: 'locked' }, 401);
  }
  if (!KEY) return reply({ error: 'No API key is configured on the server, so AI planning is switched off.' }, 503);

  let payload;
  try {
    if (raw == null) throw new Error('unreadable');
    if (raw.length > MAX_BODY) return reply({ error: 'That report is too large to send.' }, 413);
    payload = JSON.parse(raw);
  } catch { return reply({ error: 'Could not read the report data.' }, 400); }
  if (!payload || typeof payload.summary !== 'string' || payload.summary.length < 40) {
    return reply({ error: 'No report data was included.' }, 400);
  }
  { const over = await planTake(gate, Date.now()); if (over) return reply({ error: 'Today’s studies on your plan are used up.', code: 'limit-plan', retryAfter: over.retryAfter, max: over.max }, 429); }   // v10.72.0: a plan's day

  // ---------------------------------------------------------- fresh ideas
  if (payload.mode === 'moves') {
    const count = Math.max(1, Math.min(MAX_IDEAS_PER_CALL, parseInt(payload.count, 10) || 4));
    const kind = KINDS[payload.kind] ? payload.kind : null;
    const avoid = Array.isArray(payload.avoid) ? payload.avoid.filter(x => typeof x === 'string').slice(0, 300) : [];
    const user = [
      payload.summary,
      kind ? 'KIND OF MINISTRY FOR THIS BATCH: ' + KINDS[kind] : '',
      'DO NOT REPEAT ANY OF THESE, OR THIN VARIATIONS OF THEM: ' + (avoid.join('; ') || '(none given)'),
      'Return exactly ' + count + ' ideas.'
    ].filter(Boolean).join('\n\n');
    try {
      const { res, data } = await callClaude(KEY, {
        model: MODEL,
        // roughly 450 tokens per fully-specified idea. The default model always thinks, and its
        // thinking counts against max_tokens, so leave room for it (as the topic mode does); the old
        // 700 + 550 per idea could cut the list off once thinking ran (integration, v10.40.0).
        max_tokens: Math.min(12000, 2500 + count * 700),
        // a low effort keeps each batch well inside Netlify's 60-second limit (the default is medium)
        output_config: { effort: 'low' },
        system: MOVES_SYSTEM,
        messages: [{ role: 'user', content: user }]
      });
      if (!res.ok) return apiError(res, data);
      if (data && data.stop_reason === 'refusal') return reply({ error: 'The AI service declined to write these ideas.' }, 502);
      const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n');
      let arr = extractArray(text);
      // a reply cut off by max_tokens still keeps its whole ideas
      if (!arr || !arr.length) arr = salvageObjects(text);
      if (!arr || !arr.length) return reply({ error: 'The AI service did not return a usable list of ideas.' }, 502);
      // v10.40 fix: an idea that quotes Scripture or Ellen White word for word is left out, as in the topic mode
      const ideas = arr.map(cleanIdea).filter(Boolean).filter(x => !quotesScripture([x.name, x.why, x.what, ...x.first, x.week1, x.watch, x.unlike].join(' \n '))).slice(0, count);
      if (!ideas.length) return reply({ error: 'The AI service returned no usable ideas.' }, 502);
      const u = data.usage || {};
      return reply({ ideas, kind, model: MODEL, fn: FN_VERSION, usage: { in: u.input_tokens || 0, out: u.output_tokens || 0 } });
    } catch (e) {
      const msg = e && e.name === 'TimeoutError'
        ? 'The AI service took too long. Try a smaller batch, or set ADVISE_MODEL to claude-sonnet-5 in Netlify for a faster model.'
        : 'Could not reach the AI service: ' + (e && e.message ? e.message : String(e));
      return reply({ error: msg }, 502);
    }
  }

  // ---------------------------------------------------------- the idea library: more on one topic
  if (payload.mode === 'topic') {
    const lang = payload.lang === 'es' ? 'es' : 'en';
    const count = Math.max(1, Math.min(MAX_IDEAS_PER_CALL, parseInt(payload.count, 10) || MAX_IDEAS_PER_CALL));
    const topic = typeof payload.topic === 'string' ? payload.topic.replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) : '';
    if (topic.length < 2) return reply({ error: 'No topic was given.' }, 400);
    const theme = LIB_THEMES.has(payload.theme) ? payload.theme : null;
    const themeName = typeof payload.themeName === 'string' ? payload.themeName.replace(/\s+/g, ' ').trim().slice(0, 80) : '';
    const tags = Array.isArray(payload.tags) ? [...new Set(payload.tags.filter(t => LIB_TAGS.has(t)))] : [];
    const avoidList = Array.isArray(payload.avoid) ? payload.avoid.filter(x => typeof x === 'string').map(x => x.replace(/\s+/g, ' ').trim().slice(0, 120)).filter(Boolean).slice(0, 300) : [];
    const avoid = new Set(avoidList.map(x => libFold(x).replace(/[^a-z0-9]+/g, ' ').trim()));
    const user = [
      'TOPIC: ' + topic + (theme ? ' (library theme: ' + (themeName || theme) + ')' : ''),
      payload.summary,
      'CENSUS TAGS THAT FIRE HERE: ' + (tags.join(', ') || '(none given)'),
      'DO NOT REPEAT ANY OF THESE, OR THIN VARIATIONS OF THEM: ' + (avoidList.join('; ') || '(none given)'),
      'Return exactly ' + count + ' ideas on this topic, written in ' + (lang === 'es' ? 'Spanish' : 'English') + '.'
    ].join('\n\n');
    try {
      const { res, data } = await callClaude(KEY, {
        model: MODEL,
        // thinking tokens count against max_tokens: room for them and six ideas
        max_tokens: Math.min(12000, 2500 + count * 900),
        // a low effort keeps six ideas well inside Netlify's 60-second limit
        output_config: { effort: 'low' },
        system: TOPIC_SYSTEM(lang),
        messages: [{ role: 'user', content: user }]
      });
      if (!res.ok) return apiError(res, data);
      if (data && data.stop_reason === 'refusal') return reply({ error: 'The AI service declined to write ideas on this topic.' }, 502);
      const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n');
      let arr = extractArray(text);
      if (!arr || !arr.length) arr = salvageObjects(text);
      if (!arr || !arr.length) return reply({ error: 'The AI service did not return a usable list of ideas.' }, 502);
      const ideas = [], reasons = [];
      for (const x of arr.slice(0, count + 4)) {
        if (ideas.length >= count) break;
        const r = libCheckIdea(x, lang, { theme, avoid });
        if (!r.idea) { reasons.push(r.why); continue; }
        const key = libFold(r.idea[lang].n).replace(/[^a-z0-9]+/g, ' ').trim();
        if (avoid.has(key)) { reasons.push('repeated'); continue; }
        avoid.add(key); ideas.push(r.idea);
      }
      const u = data.usage || {};
      if (!ideas.length) return reply({ error: 'None of the ideas passed the library\'s checks.', rejected: reasons.length, reasons: reasons.slice(0, 8), fn: FN_VERSION }, 502);
      return reply({ ideas, rejected: reasons.length, reasons: reasons.slice(0, 8), lang, theme, model: MODEL, fn: FN_VERSION, usage: { in: u.input_tokens || 0, out: u.output_tokens || 0 } });
    } catch (e) {
      const msg = e && e.name === 'TimeoutError'
        ? 'The AI service took too long. Try again, or set ADVISE_MODEL to claude-sonnet-5 in Netlify for a faster model.'
        : 'Could not reach the AI service: ' + (e && e.message ? e.message : String(e));
      return reply({ error: msg }, 502);
    }
  }

  // ---------------------------------------------------------- the prose plan
  try {
    const { res, data } = await callClaude(KEY, {
      // 600-900 words is about 1,200 tokens; the default model's thinking counts against max_tokens too,
      // so 2000 could cut the plan short. Low effort keeps it inside the 60-second limit (integration, v10.40.0).
      model: MODEL, max_tokens: 6000, output_config: { effort: 'low' }, system: SYSTEM,
      messages: [{ role: 'user', content: payload.summary }]
    });
    if (!res.ok) return apiError(res, data);
    const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
    if (!text) return reply({ error: 'The AI service returned an empty response.' }, 502);
    const u = data.usage || {};
    return reply({ text, model: MODEL, fn: FN_VERSION, usage: { in: u.input_tokens || 0, out: u.output_tokens || 0 } });
  } catch (e) {
    return reply({ error: 'Could not reach the AI service: ' + (e && e.message ? e.message : String(e)) }, 502);
  }
};
