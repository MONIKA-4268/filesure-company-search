Design a transparent relevance-scoring system that prioritises exact company-number matches, exact current names, previous names, and approximate name matches. Explain how ties should be resolved."

The key idea is to use score bands: a weaker kind of match can never outrank a stronger one, and every result can say why it appeared.

Match type	Current name	Previous name
Exact registration number	1000	n/a
Exact full name	900	800
Exact name, ignoring Private/Limited	880	780
Name starts with the query	700	650
All query words present	600	550
Approximate (spelling mistake)	370–400	365–395

Normalise first

Uppercase, turn & into AND, remove punctuation and collapse spaces.
Treat PVT as PRIVATE and LTD as LIMITED.
For registration numbers, remove spaces and hyphens. Don't fuzzy-match them, because one different character can mean a different company.

Scoring code

js
const norm = s => (s || '').toUpperCase().replace(/&/g, ' AND ')
  .replace(/[^A-Z0-9]+/g, ' ').replace(/\bPVT\b/g, 'PRIVATE')
  .replace(/\bLTD\b/g, 'LIMITED').trim();
const core = s => s.replace(/\b(PRIVATE|LIMITED|LLP)\b/g, '').replace(/\s+/g, ' ').trim();
const id = s => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

// Edit distance; a swap of adjacent letters counts as one mistake
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1,
        d[i-1][j-1] + (a[i-1] !== b[j-1]));
      if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1])
        d[i][j] = Math.min(d[i][j], d[i-2][j-2] + 1);
    }
  return d[a.length][b.length];
}

const sim = (a, b) => a === b ? 1 :
  a.length <= 3 ? 0 : 1 - distance(a, b) / Math.max(a.length, b.length);

function fuzzy(q, name) {
  const words = name.split(' ');
  const best = q.split(' ').map(t => ({ n: t.length, s: Math.max(...words.map(w => sim(t, w))) }));
  const byWord = best.every(x => x.s >= 0.7)
    ? best.reduce((a, x) => a + x.s * x.n, 0) / best.reduce((a, x) => a + x.n, 0) : 0;
  const joined = sim(q.replace(/ /g, ''), name.replace(/ /g, '')); // spacing errors
  return Math.max(byWord, joined);
}

function scoreName(query, rawName, previous) {
  const q = norm(query), n = norm(rawName), qc = core(q), nc = core(n);
  if (!qc || !nc) return null;
  const hit = (score, reason) => ({ score,
    reason: `${reason} (${previous ? 'previous' : 'current'} name: ${rawName})` });

  if (q === n)   return hit(previous ? 800 : 900, 'Exact name');
  if (qc === nc) return hit(previous ? 780 : 880, 'Exact name without legal suffix');
  if (qc.length >= 3 && nc.startsWith(qc)) return hit(previous ? 650 : 700, 'Starts with query');
  if (qc.split(' ').every(t => nc.split(' ').includes(t)))
    return hit(previous ? 550 : 600, 'All words found');

  const s = fuzzy(qc, nc);
  return s >= 0.75 ? hit(300 + Math.round(s * 100) - (previous ? 5 : 0), 'Similar spelling') : null;
}

function scoreCompany(query, c) {
  if (id(query) && id(query) === id(c.regNumber))
    return { score: 1000, reason: 'Exact registration number' };
  return [scoreName(query, c.name, false),
          ...c.previousNames.map(p => scoreName(query, p, true))]
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)[0] || null;  // best match only, never summed
}

Resolving ties

Apply these in order:

Higher score.
Current name closer in length to the query, so there is less unrelated text.
Current name alphabetically.
Registration number, which should be unique and so gives the same order every time.
js
const results = companies
  .filter(c => (!state || c.state === state) && (!status || c.status === status))
  .map(c => ({ c, m: scoreCompany(query, c) }))
  .filter(r => r.m)
  .sort((a, b) => b.m.score - a.m.score
    || Math.abs(a.c.name.length - query.length) - Math.abs(b.c.name.length - query.length)
    || a.c.name.localeCompare(b.c.name)
    || a.c.regNumber.localeCompare(b.c.regNumber));

Filters only decide which companies are eligible; they never change a score. Show m.reason on each result card so the ranking is visible to users.

Before you submit

Rename regNumber, previousNames (an array) and the other fields to match your CSV.
Test an exact number, a current name, a previous name, Pvt Ltd against Private Limited, swapped letters, a tie and a nonsense query.
In your video, say that the band values and the 0.7 and 0.75 thresholds are design choices you tuned or checked, not industry standards.
If FileSure expects typo tolerance for registration numbers too, show those as a separate "Did you mean?" list below the real results.

Identify at least 20 difficult edge cases for a company search engine, including abbreviations, punctuation, spelling errors, legal suffixes, empty queries, partial registration numbers, and multiple previous names. Explain the expected behaviour for each

These use invented company names. Works means the scoring code above should handle it (I traced the logic but haven't run it). Fix means it needs a change.

#	Case and example query	Expected behaviour	Code
1	Empty or spaces only	With filters, list matching companies alphabetically; otherwise prompt for a search	Fix
2	Punctuation only: ...	Treat as empty	Fix
3	Suffix only: Pvt Ltd	Ask for a distinctive part of the name	Fix (shows nothing)
4	Legal suffix: Sunrise Pvt. Ltd.	Match Sunrise Private Limited exactly	Works
5	Missing suffix: Sunrise	Match it, below any exact full name	Works
6	Sunrise (P) Ltd	Read (P) as Private	Fix
7	& versus and	Treat as identical	Works
8	Initials: A.B. Foods for AB Foods	Match despite the spacing	Works, as approximate
9	Abbreviation: Sunrise Intl	Match International	Fix
10	Acronym: SIT for Southern India Textiles	Match only through a stored alias; guessing gives false positives	Not supported
11	Missing letter: Sunrise Tecnologies	Approximate match	Works
12	Swapped letters: Sunrsie	Approximate match	Works
13	Short word typo: ABD for ABC	No match, to avoid noise	Works
14	Spacing: Infra Tech for Infratech	Approximate match	Works
15	Word order: Foods Sunrise	Match on all words	Works
16	Accents: Café	Match Cafe	Fix
17	Extra word: Sunrise Foods Company	Ideally a low-ranked suggestion	Fix (no result)
18	Number with spaces or lower case	Normalise, then exact match	Works
19	Partial registration number	From 6 characters, list every number containing it	Fix
20	One wrong digit	No exact match, and never silently pick a neighbour	Works
21	Multiple previous names	Show the company once, naming the best-matching old name	Works
22	One company's old name is another's current name	Current name ranks first; show both	Works
23	No previous names, or several in one CSV cell	No crash; convert to an array	Fix
24	Identical names	Keep both and order by registration number	Works
25	Filters exclude the only match	Say no results under these filters and offer to clear them	Check your UI

Main fixes

js
// Cases 6 and 16: at the start of norm(), before the other replacements
s = (s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/\(\s*P\s*\)/gi, ' PRIVATE ');

// Case 19: in scoreCompany(), after the exact-number check
const part = id(query);
if (part.length >= 6 && /\d/.test(part) && id(c.regNumber).includes(part))
  return { score: 750, reason: 'Partial registration number' };

// Case 23: once, after loading the CSV (this assumes ";" separates names)
c.previousNames = (c.previousNames || '').split(';').map(x => x.trim()).filter(Boolean);

The first snippet means norm needs a normal function body that returns the rest of the chain. For cases 1 to 3, check core(norm(query)) before scoring and show the right message. For case 9, add a small, explicit abbreviation list such as INTL → INTERNATIONAL.

If time is short before submission, fix 23, 1 and 19 first, since they affect crashes or basic search. Turn the table into tests and mention any unsupported cases in your video.

Create a systematic testing framework for measuring search precision, recall, ranking quality, and false-positive rates. Include sample test data and measurable acceptance criteria

I'll build this as a small test harness and run it against the scoring logic, so the sample results are real.

I built the test framework and ran it against search.js, my standalone version of the scoring logic with some of the fixes. All the targets passed on the sample data. This doesn't test your deployed app.js.

Measure	What it tells you	Target	Result
Top result correct (number, exact, previous)	Priority rules work	100%	100%
Precision@5	Share of returned results that are relevant	≥ 0.85	0.92
Recall@5	Share of relevant companies found	≥ 0.90	0.92
MRR	How high the first relevant result appears	≥ 0.90	0.92
nDCG@5	Whether better matches rank higher	≥ 0.90	0.92
False-positive query rate	Share of no-match queries that return something	≤ 5%	0%
Filter leaks	Results that break a filter	0	0
Order independence	Shuffled data gives the same ranking	100%	100%
Speed (95th percentile, 600 records)	Responsiveness	< 100 ms	38 ms here; will vary by device

Sample data: search.test.js holds 9 invented companies and 19 queries: registration numbers, exact and previous names, typos, formatting variants, an extra word and 6 queries that should return nothing.

Known failure: Sunrise Foods Company returns nothing, because the extra word "Company" has no match. I left it in so the tests show a real limitation.

Reading the numbers carefully

This set is tiny, and I wrote both the code and the tests, so the scores are optimistic.
Averages can hide a broken category, so check the list of imperfect queries too.
With 6 negative queries, a single false positive is about 17% and fails the 5% target.

To make it convincing for FileSure

Write 40–50 queries from your own 600 records, and mark the expected results before running them.
Keep about a third aside and don't tune thresholds against them.
Have app.js use the same search function you test, so the tests cover what users see.

Run it with node search.test.js, with both files in the same folder. It exits with an error code if any accuracy, filter or ordering target fails; the speed figure is only reported.

Search.test
Code
·JS
Search
Code
·JS

Design an explainable search-results interface that shows why each company matched the query, highlights matching text, distinguishes similar companies, and helps users recover from unsuccessful searches

Planning the search-results interface design.

I'll design this as a visual mockup showing the results view and the recovery states.

Explainable company search
Claude Design
·Only you

I created Explainable company search: a results screen with match reasons, highlighting and look-alike details, plus four recovery states. It's a static mockup with invented data, so the buttons don't work yet and the side-by-side comparison view isn't designed.

Video
YouTube (unlisted), Loom or Google Drive. About 5 minutes, 10 at most, with your screen, face and voice. Share it so anyone with the link can watch

Here's a script for about 5 minutes. Replace the [brackets] and say it in your own words.

Time	Show on screen	What to say
0:00–0:30	Your face and the live site	"I'm Monika, an ECE student at Sathyabama. This is Smart Company Search, which searches 600 company records."
0:30–2:00	Live demo	Search a current name, a previous name, a registration number and a misspelling. Apply both filters, then try a search with no results.
2:00–3:00	app.js	Explain how you load the CSV, clean up text, match spellings and order results.
3:00–4:00	AI chat history	"I used [tools] to [tasks]. One suggestion I checked or changed was [example], because [reason]."
4:00–4:40	Your tests	Show one that passed and one problem you found, plus what you did about it.
4:40–5:00	Live site	Name one limitation and what you'd improve next.

Only claim what's in your deployed site. The scoring code, tests and mockup from this chat aren't in your app.js unless you added them. If you didn't, call them proposed improvements or leave them out. The mockup's data is invented.

Before recording

Finish the Vercel deployment and test the live link in a private window.
Close personal tabs, notifications and anything showing passwords or keys.
Do a 20-second test to check your screen, face and voice are all captured.

Before submitting

Set sharing to YouTube Unlisted (not Private), or Google Drive Anyone with the link. For Loom, check that viewers don't need to sign in.
Open the video link in a private window to confirm it plays.
Include the live site, GitHub repo, complete AI chat history and video link.

how we can do with google drive

Checking how to share the video through Drive.

1. Record the video. Google Drive is only for storing and sharing it, so record first with screen, camera and microphone on. On Windows, Clipchamp's "screen and camera" option or OBS Studio can do this. Save or export it as an MP4.

2. Upload it.

Go to drive.google.com and sign in. A personal account is best, as college accounts may block public sharing.
Click New → File upload and choose your video.
Wait for the upload to finish.

3. Set the sharing.

Right-click the video and choose Share.
Under General access, change Restricted to Anyone with the link.
Keep the role as Viewer.
Click Copy link, then Done.

4. Check it. Open the link in an incognito or private window. It should play without asking you to sign in or request access. If Drive says it's still processing, wait and try again.

Paste that link into your FileSure submission. A clear name such as Monika_FileSure_Demo.mp4 helps the reviewer.