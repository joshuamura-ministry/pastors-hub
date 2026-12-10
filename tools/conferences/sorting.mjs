// The sorting rule (v10.86.0; README "Sorting an event"): one written rule for every event in src/events and src/ahead.
// An event is sorted by what it does and who it is for, not by the department that runs it:
//   1. evangelism-outreach when its main work is reaching people outside the church: a public series, a campaign, Bible work,
//      literature evangelism (Youth Rush), church planting, a booth or tent at a public fair, a training whose whole subject is
//      evangelism (Evangelism Rallies, OneVoice27 trainings);
//   2. otherwise by who it is for: pastors and elders (pastoral-leadership), members' prayer and study (discipleship-spiritual),
//      families, women and men, youth, Pathfinders, children, schools; or health, community service, camp meeting, music;
//   3. a second purpose goes in category2, and counts half in the shares (profiles.mjs);
//   4. a committee, a board or a council is administration, never a ministry event.
// Two checks keep the rule kept, each answered by a short note on the record (sortNote) when the title seems to say otherwise:
// clear evangelism words on an event sorted elsewhere, and another ministry's words on an event sorted as evangelism. A record
// moved to a new category keeps the old one in sortWas ("category/category2"). The build stops on a record that needs a note
// and has none; CATEGORY-REVIEW.txt lists every note and every move, by conference.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const EV_WORDS = /evangel|bible[- ]work|bible instructor|bible school|discover bible|global bible|church[- ]plant|colport|literature (evangel|ministr)|reaping|crusade|prophecy (seminar|series)|revelation (seminar|series|today|speaks)|daniel (seminar|and revelation)|youth rush|one ?voice|onevoice|all things new|una voz|campa[ñn]a|sharehim|share him|soul[- ]?win/i;
export const OTHER_WORDS = /pathfinder|adventurer|camp ?meeting|camporee|\bvbs\b|vacation bible|\bwomen'?s\b|\bmen'?s\b|marriage|family|stewardship|treasur|teacher|school board|education|graduation|concert|choir|music|golf|banquet|sports|retreat|health|clinic|expo\b|\bfair\b|food|pantry|disaster|\bacs\b|community service/i;

// the category an event is counted under: a multilingual event under its second category (profiles.mjs does the same)
export function mainCategory(e) {
  if (e.category === 'multilingual' && e.category2 && e.category2 !== 'multilingual' && e.category2 !== 'administration') return e.category2;
  return e.category;
}
// what the rule asks of this record: null, or why it needs a note
export function sortFlag(e) {
  if (!e || typeof e !== 'object' || !e.title || !e.category || e.sortNote) return null;
  const cat = mainCategory(e);
  if (cat !== 'evangelism-outreach' && EV_WORDS.test(e.title)) return 'evangelism words, sorted as ' + cat;
  if (cat === 'evangelism-outreach' && OTHER_WORDS.test(e.title) && !EV_WORDS.test(e.title)) return 'sorted as evangelism, the title names another ministry';
  return null;
}
// every conference's event and look-ahead file (not the union files, not above.json), every list in them
export function sortFiles(src) {
  const out = [];
  for (const f of readdirSync(join(src, 'events')).filter(f => f.endsWith('.json')).sort()) out.push({ slug: f.replace(/\.json$/, ''), rel: 'events/' + f, lists: [['events', JSON.parse(readFileSync(join(src, 'events', f), 'utf8')).events]] });
  for (const f of readdirSync(join(src, 'ahead')).filter(f => f.endsWith('.json') && !f.startsWith('union-') && f !== 'above.json').sort()) {
    const j = JSON.parse(readFileSync(join(src, 'ahead', f), 'utf8'));
    out.push({ slug: f.replace(/\.json$/, ''), rel: 'ahead/' + f, lists: Object.entries(j).filter(([, v]) => Array.isArray(v)) });
  }
  return out;
}
// the records that break the rule (for the build and the tests), and the review's lines by conference
export function sortSweep(src) {
  const flags = [], by = {};
  for (const { slug, rel, lists } of sortFiles(src)) for (const [k, L] of lists) for (const e of L) {
    if (!e || typeof e !== 'object' || !e.title || !e.category) continue;
    const why = sortFlag(e);
    if (why) flags.push(`${rel} ${k}: "${e.title}" (${e.category}${e.category2 ? '/' + e.category2 : ''}): ${why}`);
    if (!e.sortNote && !e.sortWas) continue;
    const when = e.start ? ' (' + String(e.start).slice(0, 10) + ')' : '';
    const now = e.category + (e.category2 ? '/' + e.category2 : '');
    (by[slug] = by[slug] || []).push(e.sortWas
      ? `  moved: ${e.title}${when}: ${e.sortWas.replace(/\/$/, '')} -> ${now}. ${e.sortNote || ''} [${rel}]`.trimEnd()
      : `  kept: ${e.title}${when}: ${now}. ${e.sortNote} [${rel}]`);
  }
  return { flags, by };
}

// CATEGORY-REVIEW.txt (written by build.mjs next to MATCH-REVIEW.txt): every note and every move of the sorting rule, every
// event counted once a place, and every look-ahead item taken into the past 12 months (or found already counted), by conference.
// counting: buildProfiles' { intake, perPlace } (lines by slug); names: slug -> conference name; checked: the check date.
export function categoryReview(src, counting, names, checked) {
  const { flags, by } = sortSweep(src);
  if (flags.length) throw new Error('the sorting rule (README "Sorting an event"): ' + flags.length + ' record(s) need a sortNote or a new category:\n' + flags.join('\n'));
  const slugs = [...new Set(Object.keys(by).concat(Object.keys(counting.intake), Object.keys(counting.perPlace)))].filter(s => names[s]).sort();
  const all = o => Object.values(o).flat();
  const sortLines = all(by), taken = all(counting.intake).filter(l => l.startsWith('  from the look-ahead')), twins = all(counting.intake).filter(l => l.startsWith('  already counted'));
  const head = [
    'CATEGORY-REVIEW.txt: how each conference\'s events are sorted and counted. Made by build.mjs (never edit by hand); read it before the pull request.',
    'The rules: README.md, "Sorting an event" and "Counting". Checked ' + checked + '.',
    `${sortLines.filter(l => l.startsWith('  moved')).length} events moved to another category, ${sortLines.filter(l => l.startsWith('  kept')).length} kept where they are with the reason, ${all(counting.perPlace).length} counted once a place, ${taken.length} taken in from the look-ahead (${twins.length} found already counted).`,
    '',
  ];
  const body = [];
  for (const s of slugs) {
    body.push('== ' + names[s]);
    for (const l of (by[s] || [])) body.push(l);
    for (const l of (counting.perPlace[s] || [])) body.push(l);
    for (const l of (counting.intake[s] || [])) body.push(l);
    body.push('');
  }
  return head.concat(body).join('\n');
}
