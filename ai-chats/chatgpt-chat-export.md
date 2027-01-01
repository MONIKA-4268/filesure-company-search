<<<<<<< HEAD
Design a hybrid fuzzy-search algorithm that combines Levenshtein distance, token-based similarity, and exact matching. Explain how to assign weights and ranking scores so that the most relevant company appears first.
Hybrid Fuzzy-Search Algorithm for Company Name Matching
1. Introduction
A Hybrid Fuzzy-Search Algorithm is used to find the most relevant company name from a list of companies, even when the user enters an incorrect spelling, incomplete name, or different word order.

It combines three techniques:

Exact Matching – Checks whether the entered company name exactly matches an existing company.

Levenshtein Distance – Measures the number of character changes required to convert one word into another.

Token-Based Similarity – Compares individual words in company names to identify similar names.

By combining these techniques, the algorithm ranks companies according to their relevance and displays the best match first.

2. Three matching techniques
A. Exact Matching
Exact matching checks whether the entered company name is identical to a company in the database.

Example:

User input: Google

Database: Google

Result: Exact match.

Score:

Exact match = 100

No exact match = 0

Exact matching receives the highest priority because it provides the most reliable result.

B. Levenshtein Distance
Levenshtein Distance calculates how many operations are needed to change one string into another.

The three operations are:

Insertion – Adding a character.

Deletion – Removing a character.

Substitution – Replacing a character.

Example:

User input: Googel

Company name: Google

Only two characters need to be rearranged, but Levenshtein distance does not directly support rearrangement. The minimum edit distance here is 2.

The similarity score can be calculated using:

L
=
(
1
−
D
max
⁡
(
m
,
n
)
)
×
100
L=(1− 
max(m,n)
D
​
 )×100
Where:

D
D = Levenshtein distance

m
m = Length of input

n
n = Length of company name

For example, if the distance is 2 and the maximum length is 6:

L
=
(
1
−
2
6
)
×
100
L=(1− 
6
2
​
 )×100
L
=
66.67
L=66.67
C. Token-Based Similarity
Token-based similarity divides company names into individual words and compares them.

It is useful when the user enters words in a different order or leaves out some words.

Example:

User input: Tata Motors

Database name: Motors Tata

After splitting:

Input tokens: Tata, Motors

Database tokens: Motors, Tata

Both contain the same words.

Therefore, token similarity = 100%.

One possible method is Jaccard Similarity:

J
(
A
,
B
)
=
∣
A
∩
B
∣
∣
A
∪
B
∣
×
100
J(A,B)= 
∣A∪B∣
∣A∩B∣
​
 ×100
Where:

A = Tokens in user input

B = Tokens in company name

Intersection = Common tokens

Union = All unique tokens

For the example:

J
=
2
2
×
100
=
100
J= 
2
2
​
 ×100=100
3. Assigning weights to the three techniques
Each matching technique is assigned a weight based on its importance.

Recommended initial weights:

Weight distribution

Exact Matching

50%
Levenshtein Distance

30%
Token Similarity

20%
Total weight
100%

Why these weights?

Exact matching receives 50% because an identical company name should rank highest.

Levenshtein receives 30% because it identifies spelling mistakes.

Token similarity receives 20% because it identifies matching words and different word orders.

These are starting weights and should be adjusted using real search examples and user feedback.

4. Hybrid ranking score formula
The three similarity scores are combined into one final ranking score.

S
=
0.5
E
+
0.3
L
+
0.2
T
S=0.5E+0.3L+0.2T
​
 
Where:

S = Final ranking score

E = Exact matching score

L = Levenshtein similarity score

T = Token similarity score

The company with the highest final score appears first.

5. Mathematical example
Suppose the user searches for:

Input: Tata Motors

Database contains the following companies:

Tata Motors

Tata Motor Company

Tata Consultancy Services

Motors Tata

Consider these illustrative similarity scores:

Company

Exact (E)

Levenshtein (L)

Token (T)

Tata Motors

100

100

100

Tata Motor Company

0

75

67

Tata Consultancy Services

0

30

25

Motors Tata

0

65

100

Calculate the final score.

Company 1: Tata Motors

S
=
0.5
(
100
)
+
0.3
(
100
)
+
0.2
(
100
)
S=0.5(100)+0.3(100)+0.2(100)
S
=
100
S=100
Company 2: Tata Motor Company

S
=
0.5
(
0
)
+
0.3
(
75
)
+
0.2
(
67
)
S=0.5(0)+0.3(75)+0.2(67)
S
=
36.9
S=36.9
Company 3: Tata Consultancy Services

S
=
0.5
(
0
)
+
0.3
(
30
)
+
0.2
(
25
)
S=0.5(0)+0.3(30)+0.2(25)
S
=
14
S=14
Company 4: Motors Tata

S
=
0.5
(
0
)
+
0.3
(
65
)
+
0.2
(
100
)
S=0.5(0)+0.3(65)+0.2(100)
S
=
39.5
S=39.5
Final ranking
Company search results
#1
Tata Motors

100.0
#2
Motors Tata

39.5
#3
Tata Motor Company

36.9
#4
Tata Consultancy Services

14.0
The company with the highest score is displayed first.

Note: The scores for the example are illustrative, not measured outputs from an actual implementation.

6. Algorithm workflow
User enters company name

Preprocessing

Lowercase, trim spaces, normalize punctuation

Exact Match

50% weight

Levenshtein

30% weight

Token Match

20% weight

Calculate combined ranking score

Sort companies by score (highest first)

Display most relevant company

7. Python implementation
The following Python code demonstrates the hybrid fuzzy-search algorithm.


import re
from rapidfuzz.distance import Levenshtein

def normalize(text):
    text = text.lower().strip()
    text = re.sub(r"[^a-z0-9 ]", " ", text)
    return " ".join(text.split())

def token_similarity(a, b):
    tokens_a = set(a.split())
    tokens_b = set(b.split())

    if not tokens_a and not tokens_b:
        return 100

    union = tokens_a | tokens_b
    if not union:
        return 0

    common = tokens_a & tokens_b
    return len(common) / len(union) * 100

def hybrid_search(query, companies):
    query = normalize(query)
    results = []

    for company in companies:
        name = normalize(company)

        # 1. Exact matching
        exact = 100 if query == name else 0

        # 2. Levenshtein similarity
        lev = Levenshtein.normalized_similarity(
            query, name

8. Improving ranking accuracy
To make the algorithm more reliable in real-world company searches, consider these improvements:

Company suffix removal: Normalize terms such as Pvt Ltd, Limited, LLP and Inc when appropriate.

Word-order handling: Use token similarity to identify company names with rearranged words.

Partial matching: Support incomplete company names.

Threshold filtering: Hide results with very low similarity scores.

Duplicate handling: Avoid displaying the same company multiple times.

Weight tuning: Test different weights against actual user searches and known correct matches.

Important: Exact matching should be checked before fuzzy ranking. If an exact match exists, return it at the top rather than allowing a fuzzy result to outrank it. Also, use additional identifiers such as company location or registration number when multiple companies have similar names.

9. Conclusion
The Hybrid Fuzzy-Search Algorithm combines Exact Matching, Levenshtein Distance and Token-Based Similarity to identify relevant company names.

By assigning suitable weights and calculating a combined ranking score, it improves spelling-error handling, word-order matching and search accuracy.

Final result: The most relevant company is ranked first, making company searches faster, easier and more accurate.

How can I prevent false-positive matches when two companies have almost identical names but different registration numbers, locations, or legal statuses?
To prevent false-positive matches, you should extend your Hybrid Fuzzy-Search Algorithm with a Company Verification and Disambiguation Layer.

The main idea is:

Matching company names does not necessarily mean they are the same company.

For example:

ABC Technologies Pvt Ltd – Chennai

ABC Technologies Pvt Ltd – Bangalore

Their names are identical, but they may be two different registered companies.

Therefore, the algorithm should compare not only company names but also registration numbers, locations and legal statuses.

1. Use multiple verification parameters
Add four important parameters to your existing algorithm.

Parameter

Purpose

Priority

Company name

Identify similar names

High

Registration number

Identify the actual legal entity

Highest

Location

Distinguish companies in different locations

High

Legal status

Verify whether the company is active or inactive

High

A. Registration number verification
Registration number is one of the strongest identifiers.

For example:

Company

Registration number

ABC Technologies

U72900TN2020PTC123456

ABC Technologies

U72900KA2020PTC123457

Even though the names are similar, the registration numbers are different.

Rule:

Exact registration number match → Strong confirmation of identity.

Different registration numbers → Treat as different legal entities.

Missing registration number → Continue with other verification parameters.

Never allow a high name similarity score to override a known registration-number mismatch.

B. Location verification
Compare the company's registered address, city, state and country.

Example:

Company

Location

ABC Technologies

Chennai, Tamil Nadu

ABC Technologies

Bangalore, Karnataka

Assign a location similarity score:

Same registered address = 100

Same city = 80

Same state = 60

Same country = 30

Different country = 0

These are illustrative scores. A registered address should be compared more carefully than a general operating location.

C. Legal status verification
Check the legal status of the company.

Examples:

Active

Inactive

Under liquidation

Dissolved

Struck off

Two companies with similar names but different legal statuses should not automatically be treated as the same entity.

Legal status is also time-sensitive, so use the latest available official registry information.

2. Introduce verification weights
You can extend the previous algorithm with additional verification parameters.

Suggested initial weights:

Hybrid matching score
Company name similarity
40%

Registration number
35%

Location similarity
15%

Legal status
10%

Total = 100%. Initial weights for candidate ranking, not proof of legal identity.

The combined score can be calculated as:

S
=
0.40
N
+
0.35
R
+
0.15
L
+
0.10
G
S=0.40N+0.35R+0.15L+0.10G
Where:

N = Company name similarity

R = Registration number similarity

L = Location similarity

G = Legal status compatibility

Important: This weighted score should only rank candidates. Registration-number mismatches must be handled as hard identity conflicts, not averaged away by the other scores.

3. Introduce hard-matching rules
This is the most important step in preventing false positives.

Condition

Algorithm action

Exact name + exact registration number

Confirmed identity

Similar name + different registration number

Different company

Exact name + different location

Flag for verification

Similar name + same location

Potential match

Same name + different legal status

Check historical records

Missing registration number

Manual verification

For example:

User searches: ABC Technologies

Database results

ABC Technologies Pvt Ltd

Potential strong match
Chennai · Registration: TN12345 · Active

ABC Technologies Pvt Ltd

Different legal entity
Bangalore · Registration: KA12345 · Active

ABC Technologies Limited

Needs verification
Chennai · Registration unavailable · Inactive

4. Improved algorithm workflow
User enters company name

Name preprocessing and fuzzy search

Generate potential company matches

Verify registration number

Compare location and legal status

Calculate ranking and identity confidence

Verified match

Same legal entity

Manual review

Insufficient evidence

Different registration number → Separate entity

5. Python implementation
Here is a simple implementation that combines fuzzy matching with registration-number verification.


from rapidfuzz import fuzz

def normalize(text):
    return " ".join(text.lower().strip().split())

def compare_companies(query, database):
    results = []

    for company in database:

        # Company name similarity
        name_score = fuzz.ratio(
            normalize(query["name"]),
            normalize(company["name"])
        )

        # Registration number verification
        q_reg = query.get("registration")
        c_reg = company.get("registration")

        if q_reg and c_reg:
            if normalize(q_reg) != normalize(c_reg):
                results.append({
                    "company": company["name"],
                    "score": name_score,
                    "decision": "Different legal entity"
                })
                continue

            reg_score = 100

        else:
            reg_score = None

        # Location similarity

This is a simplified example. In production, missing registration numbers should not be treated as successful verification, and location and legal-status comparisons should use structured, authoritative data.

6. Recommended decision thresholds
Final score

Decision

95–100

High-confidence candidate

85–94

Strong candidate; verify

70–84

Possible match; manual review

Below 70

Low-confidence match

These thresholds need calibration using verified company records.

7. Test your understanding
Try this example:

Scenario

Two companies have:

Almost identical company names.

Same city.

Different registration numbers.

Both have active legal status.

What should the algorithm do?


Treat them as separate legal entities.

Merge them because their names are similar.

Ignore registration numbers and rank by name.
8. Final recommendation
For your company-search system, I recommend using a Hybrid Fuzzy Search + Entity Verification Algorithm.

The most important design principle is to separate two tasks:

Name matching: Find companies that look similar using Levenshtein distance, token similarity and exact matching.

Entity verification: Confirm whether the results represent the same registered legal entity using registration number, registered location and legal status.

This prevents the system from incorrectly merging two companies just because they have almost identical names.

For Indian companies, you can use official Ministry of Corporate Affairs (MCA) records to validate CIN and company status.

A high similarity score means a company looks similar; it does not prove that it is the same legal entity.

This might also interest you.



Analyse the 600-company CSV dataset for duplicate records, missing values, inconsistent formats, and conflicting previous company names. Design a data-cleaning strategy without losing original information
I can perform the analysis, but I couldn't locate the 600-company CSV in the available conversation files or Library.

Please upload the 600-company CSV file here.

Once uploaded, I'll analyse the actual records and provide:

1. Dataset quality analysis
Analysis

What I'll check

Duplicate records

Exact and potential duplicate companies

Missing values

Empty names, registration numbers, locations and statuses

Inconsistent formats

Capitalisation, spaces, punctuation, dates and registration formats

Previous company names

Conflicting, repeated or incorrectly assigned former names

Registration conflicts

Same registration number associated with different company records

Location conflicts

Same company identifier associated with inconsistent addresses

2. Data-cleaning strategy
I'll design a process that preserves the original information:

Raw data preservation: Keep an unchanged copy of all 600 original records.

Standardisation: Create cleaned versions of names, addresses and registration numbers without overwriting original values.

Duplicate detection: Identify exact duplicates and probable duplicates separately.

Missing-value handling: Mark missing information rather than inventing values.

Name-history verification: Separate current company names from previous company names and flag conflicts.

Conflict resolution: Use registration numbers and reliable source records to resolve identity conflicts.

Audit trail: Record every modification, reason, date and original value.

Final validation: Verify that no original record or information has been silently discarded.

3. Expected deliverables
Cleaned company dataset

Data quality analysis report

Duplicate and conflict report

Original-to-cleaned change log

Important: I will not delete or merge potentially different legal entities merely because their company names are similar. All uncertain matches will be flagged for review.

Upload the CSV, and I'll perform the analysis using the actual 600 records rather than assuming or inventing dataset statistics.

How would you optimise a client-side search application for 100,000+ company records while maintaining fast fuzzy matching and responsive filtering
To optimise a client-side company search application containing 100,000+ company records, I would use a combination of efficient data structures, indexing, asynchronous search, caching and optimised fuzzy-matching algorithms.

The main objective is to provide fast search results without freezing the user interface or consuming excessive memory.

1. Main performance challenges
When searching 100,000+ company records, the application may face these problems:

Slow searching: Comparing every company name for every keystroke takes time.

High memory usage: Loading large datasets and multiple copies increases memory consumption.

UI freezing: Running fuzzy matching on the main thread blocks user interactions.

Repeated calculations: Searching similar queries repeatedly wastes processing time.

Slow filtering: Applying multiple filters across the entire dataset increases processing time.

2. Recommended optimisation techniques
A. Use indexing instead of searching every record
Instead of comparing the user's input with all 100,000 company names, create search indexes.

Recommended indexes:

Exact-name index

Token index

Registration-number index

Prefix index

For example:

Company

Search tokens

Tata Motors

tata, motors

Infosys Limited

infosys, limited

Reliance Industries

reliance, industries

If the user searches for Tata, the system retrieves only records containing the token tata.

Benefit: Reduces the number of records requiring expensive fuzzy comparisons.

B. Use a Trie or Prefix Tree
A Trie is a tree-based data structure used to find words quickly based on their prefixes.

Example:

Root

T

I

R

T → Tata

I → Infosys

R → Reliance

Illustrative prefix-search structure
When the user types Tat, the Trie quickly identifies company names beginning with that prefix.

Benefit: Efficient prefix searching without scanning the complete database.

C. Optimise Levenshtein Distance
Calculating Levenshtein distance for all 100,000 records is expensive.

Use these improvements:

Apply exact matching first.

Apply prefix and token filtering before fuzzy matching.

Use a maximum edit-distance threshold.

Use early termination when the distance exceeds the threshold.

Use a bounded Levenshtein implementation.

Example:

User input: Googel

Instead of comparing it against all companies, first retrieve candidates with similar tokens or prefixes, then calculate Levenshtein similarity only for those candidates.

Benefit: Reduces unnecessary character comparisons.

D. Use Web Workers
JavaScript normally executes search operations on the main browser thread.

If fuzzy matching runs on the main thread, the interface may freeze.

Web Workers allow expensive search calculations to run in the background.

Main UI Thread

User types company name

Web Worker

Index lookup + fuzzy matching + ranking

Search results returned

Main thread updates the results

Benefit: The user can continue typing, scrolling and interacting while search calculations happen in the background.

E. Implement Debouncing
Debouncing prevents the search algorithm from executing after every individual keystroke.

For example, if the user types Tata Motors, the application waits until typing stops for approximately 200–300 milliseconds before starting the search.

Without debounce

With debounce

T → Search

T

Ta → Search

Ta

Tat → Search

Tat

Tata → Search

Tata → Search after pause

Benefit: Reduces unnecessary search executions.

F. Use caching
Store previously calculated search results.

Example:

Search query

Cached result

Tata

120 companies

Infosys

45 companies

Reliance

80 companies

When the user searches for the same query again, the application retrieves the cached results rather than repeating the complete calculation.

Use an LRU (Least Recently Used) cache to remove older, less frequently accessed results when memory is limited.

Benefit: Faster repeated searches.

G. Use virtual scrolling
Displaying 100,000 records simultaneously is unnecessary.

Instead, display only the visible results.

For example:

Total database: 100,000 companies

Matching records: 2,000

Currently rendered: 20–50 records

As the user scrolls, the application renders additional records.

Benefit: Reduces DOM elements, memory consumption and rendering time.

3. Recommended search architecture
I recommend a five-stage search pipeline.

100,000+ Company Records

1. Data preprocessing

Normalisation and tokenisation

2. Search indexing

Trie, token index and exact-match hash map

3. Candidate retrieval

Retrieve a smaller relevant company list

4. Hybrid fuzzy matching

Levenshtein + token similarity + exact matching

5. Ranking and filtering

Registration number, location and legal status

Display top 20–50 results

4. Recommended technology stack
For a browser-based client-side application:

Component

Recommended technology

Frontend

React or Vue

Search indexing

MiniSearch or FlexSearch

Fuzzy matching

Fuse.js or RapidFuzz compiled to WebAssembly

Background processing

Web Workers

Caching

LRU Cache

Data storage

IndexedDB

Result rendering

Virtual scrolling

Performance monitoring

Performance API

Some useful libraries:

Fuse.js – Flexible fuzzy search.

FlexSearch – Fast indexed text searching.

MiniSearch – Lightweight client-side search.

IndexedDB – Persistent browser-side data storage.

5. Example implementation
The following example demonstrates a basic client-side search architecture using a Web Worker and Fuse.js.

Main application (main.js)


const worker = new Worker(
  "./search-worker.js"
);

let timer;

function searchCompanies(query) {
  clearTimeout(timer);

  timer = setTimeout(() => {
    worker.postMessage({
      type: "SEARCH",
      query: query
    });
  }, 250);
}

worker.onmessage = (event) => {
  const results = event.data.results;

  console.log("Search results:", results);
};

Background search (search-worker.js)


importScripts(
  "https://cdn.jsdelivr.net/npm/fuse.js/dist/fuse.js"
);

let fuse;

self.onmessage = (event) => {
  const { type, query, companies } = event.data;

  if (type === "INIT") {
    fuse = new Fuse(companies, {
      keys: [
        "company_name",
        "registration_number"
      ],
      threshold: 0.3,
      ignoreLocation: true,
      includeScore: true
    });
  }

  if (type === "SEARCH" && fuse) {
    const results = fuse.search(query, {
      limit: 30
    });

    self.postMessage({
      results: results.map(item => item.item)
    });
  }
};

This is a basic demonstration. In a production implementation, initialise the worker with the dataset, build indexes once, and send only search queries afterwards. The example also needs result-state handling and error handling.

6. Performance optimisation comparison
Technique

Main benefit

Hash indexing

Fast exact lookup

Trie

Fast prefix lookup

Token indexing

Reduces candidate records

Bounded Levenshtein

Reduces fuzzy-comparison cost

Web Workers

Prevents UI blocking

Debouncing

Reduces repeated searches

LRU caching

Speeds up repeated queries

Virtual scrolling

Reduces rendering overhead

IndexedDB

Avoids reloading the full dataset

7. Suggested performance targets
These are engineering targets to benchmark, not guaranteed results.

100k+
Supported company records

250 ms
Debounce interval

20–50
Visible result items

<200 ms
Target search latency after debounce

Actual performance depends on device hardware, dataset size, company-name length, index design and fuzzy-search settings. Benchmark on low-end devices as well as desktops.

8. My recommended optimisation strategy
For your 100,000+ company search application, I would prioritise these five improvements:

FlexSearch or MiniSearch indexing to avoid scanning the entire dataset.

Web Workers to keep the interface responsive.

Hybrid fuzzy matching only on shortlisted candidate companies.

LRU caching and debouncing to minimise repeated work.

Virtual scrolling to display results efficiently.

One additional important point: preserve registration-number verification as a separate identity check. Similar company names should not cause different legal entities to be merged.

Final conclusion: The best approach is not to run a more expensive fuzzy algorithm against all 100,000 records. It is to retrieve a small set of likely candidates using indexes, perform accurate fuzzy matching on those candidates in a background worker, and display the highest-ranked results efficiently.

Act as a senior software engineer evaluating my FileSure assessment. Challenge my technical decisions, identify hidden weaknesses, test whether every requirement is satisfied, and provide a prioritised improvement plan
FileSure assessment – Senior Software Engineer Review
I'll evaluate your approach as if I were conducting a technical design review before approving it for production.

My review will focus on five things:

Whether your technical decisions are correct.

Whether your architecture can handle real-world company data.

Whether your search algorithm prevents incorrect company matches.

Whether your application can scale to 100,000+ records.

Whether your implementation actually satisfies the requirements, rather than simply describing a solution.

My initial assessment: Your approach has a good foundation, but there are several weaknesses that I would challenge in a technical interview or production code review.

One limitation: I currently have your design discussions, but not the complete FileSure assessment brief, submitted source code or actual 600-company CSV. Therefore, this is a provisional engineering review, not a certification that every assessment requirement has been satisfied.

1. Executive technical assessment
Initial architecture review
Hybrid fuzzy search

Good foundation
Company identity verification

Needs refinement
Data cleaning and preservation

Not yet demonstrated
100k+ scalability

Design proposed, untested
Performance optimisation

Needs benchmarking
These are review findings based on the design discussed, not measured implementation results.

My biggest concern is that your current design concentrates heavily on matching company names but does not yet establish a sufficiently rigorous distinction between:

Finding a similar company.

Identifying the correct legal entity.

Confirming that the company's information is trustworthy.

These are three different engineering problems.

2. Challenge your technical decisions
Challenge 1: Are your fuzzy-search weights reliable?
Your proposed formula:

S
=
0.5
E
+
0.3
L
+
0.2
T
S=0.5E+0.3L+0.2T
Where:

E = Exact matching

L = Levenshtein similarity

T = Token similarity

My challenge: Why did you choose 50%, 30% and 20%?

Did you test these weights against correctly labelled company-search examples, or did you select them based on intuition?

A production system should not assume that manually selected weights produce the best ranking.

Hidden weaknesses:

Exact matching may fail because of harmless formatting differences.

Token similarity may overvalue common words such as Technologies, India and Limited.

Levenshtein distance is sensitive to word order.

Long company names and short company names behave differently.

Similar names can belong to entirely different registered companies.

My recommendation:

Use a staged ranking system:

Normalise names.

Retrieve candidate companies.

Calculate exact, character and token similarities.

Apply identity-conflict checks.

Rank candidates using calibrated weights.

Evaluate ranking quality using Precision@5, Recall@10 and Mean Reciprocal Rank (MRR).

Do not optimise only for a high similarity score.

Challenge 2: Can a company with a different registration number become the top match?
Your previous formula assigns 35% to registration number.

Consider:

Field

Company A

Company B

Name

ABC Technologies

ABC Technologies

Registration number

TN12345

KA98765

Location

Chennai

Bangalore

Status

Active

Active

Both companies have identical names.

My question: Should the system merge these records?

Absolutely not.

A known registration-number mismatch should be an identity conflict, not something that can be compensated for by a high name similarity score.

I would also challenge your use of legal status as a similarity factor. An active company and a dissolved company may still be the same legal entity at different points in time.

Improvement: Separate identity verification from relevance ranking.

Challenge 3: Is Levenshtein suitable for 100,000 records?
You proposed calculating fuzzy similarity after candidate retrieval.

That is the right direction, but your candidate retrieval strategy needs more detail.

For example, if your search index returns 20,000 candidates, calculating Levenshtein distance on all 20,000 for every query may still be expensive.

I would ask:

How are candidates retrieved?

How do you handle transposed characters?

How do you handle abbreviations?

How do you handle missing words?

How do you avoid missing a correct candidate during pre-filtering?

Improvement: Consider a combination of token inverted indexes, prefix indexes, bounded edit distance and character n-gram indexes.

Do not depend entirely on a Trie. A Trie is useful for prefix searches but does not independently solve typo-tolerant retrieval.

Challenge 4: Is your client-side architecture genuinely scalable?
You suggested:

FlexSearch or MiniSearch

Web Workers

IndexedDB

LRU caching

Virtual scrolling

These are sensible components, but listing technologies is not the same as designing an architecture.

For 100,000+ companies, I would ask:

How large is the dataset in memory?

Are all company fields loaded into the browser?

Are indexes built every time the application starts?

What happens when the dataset is updated?

How do you handle two simultaneous search requests?

How do you cancel an outdated search?

What happens on low-memory mobile devices?

Improvement: Store the original dataset in IndexedDB, load or build a compact search index, and run search operations in a dedicated worker.

For larger datasets, evaluate a prebuilt index or incremental index updates rather than rebuilding everything at startup.

3. Critical implementation weaknesses
There is an important problem in the sample code previously proposed.

Problem A: Worker initialisation is incomplete
Your main application sends:

worker.postMessage({
  type: "SEARCH",
  query: query
});

But your worker expects an initialisation message:

if (type === "INIT") {
  fuse = new Fuse(companies, options);
}

The main application never sends this INIT message or the company dataset.

As a result, fuse remains undefined and the search operation cannot work.

Required correction:

Load the company dataset.

Send it to the worker once using INIT.

Build the search index once.

Wait for an INDEX_READY response.

Only then enable searching.

This is exactly the type of integration bug I would expect a senior reviewer to identify.

Problem B: Your search worker needs request management
Imagine this sequence:

User types T.

Search starts.

User types Ta.

Another search starts.

The first search finishes after the second.

Your application might display outdated results.

Solution: Assign every request an ID and discard responses that do not correspond to the latest request.

Also consider cancellation or cooperative interruption for expensive searches.

Problem C: Fuzzy matching registration numbers is dangerous
Your example included:

keys: [
  "company_name",
  "registration_number"
]

This is a questionable design decision.

Registration numbers should generally be checked through exact, normalised identifier matching, not fuzzy name matching.

A one-character registration-number difference can represent an entirely different legal entity.

I would remove registration numbers from the fuzzy name-search index and handle them in a separate verification stage.

Problem D: External CDN dependency
Your worker loads Fuse.js from an external CDN.

This creates potential problems:

Search may fail without internet access.

CDN availability becomes an application dependency.

Content Security Policy may block the script.

Version changes may introduce unexpected behaviour.

Bundle a pinned, tested version locally.

4. Data cleaning: What is missing from your approach?
Your discussion identified four important problems:

Duplicate records.

Missing values.

Inconsistent formats.

Conflicting previous company names.

However, I would expect a stronger data-governance design.

Consider this example:

Record

Company name

Registration

Previous name

1

ABC Technologies Ltd

TN12345

XYZ Technologies

2

ABC Technology Limited

TN12345

ABC Solutions

3

ABC Technologies

TN67890

XYZ Technologies

You cannot safely merge these records just because their names or previous names overlap.

I recommend a separate company-name history structure.

Suggested database structure:


{
  "company_id": "COMP001",
  "current_name": "ABC Technologies Ltd",
  "registration_number": "TN12345",
  "registered_location": "Chennai",
  "legal_status": "ACTIVE",
  "name_history": [
    {
      "name": "XYZ Technologies",
      "valid_from": "2020-01-01",
      "valid_to": "2023-06-30",
      "source": "Official registry"
    }
  ],
  "original_record_id": "CSV_ROW_001",
  "verification_status": "VERIFIED"
}

This structure helps preserve historical information without confusing previous names with separate companies.

Additional requirements I would introduce:

Preserve every original CSV row.

Generate a stable internal record ID.

Record data provenance and source.

Track when information was last verified.

Keep conflicting values instead of silently overwriting them.

Maintain a reversible change log.

Distinguish duplicate records from different legal entities.

5. Requirements coverage audit
Here is how I would evaluate the work against the requirements discussed so far.

Requirement

Current evidence

Review

Exact company matching

Algorithm proposed

Partially addressed

Typo-tolerant search

Levenshtein proposed

Partially addressed

Token similarity

Jaccard proposed

Addressed conceptually

Ranking weights

Formula proposed

Needs validation

Duplicate detection

Strategy discussed

Not demonstrated

Missing-value handling

Strategy discussed

Not demonstrated

Format standardisation

Strategy discussed

Not demonstrated

Previous-name conflicts

History structure proposed

Needs implementation

Registration verification

Hard conflict rule proposed

Needs testing

Location verification

Scoring proposed

Needs refinement

Legal-status verification

Scoring proposed

Needs temporal logic

100k+ performance

Architecture proposed

Not benchmarked

Responsive filtering

Debouncing and workers proposed

Needs testing

Data preservation

Original-copy strategy proposed

Needs audit evidence

The key distinction is between proposed, implemented and verified.

You should never claim a requirement is completed simply because you have described a solution.

6. My proposed improved architecture
I would reorganise the application into six independent components.

Company Data Layer

100,000+ original records

Data Quality Layer

Validation · Normalisation · Duplicate detection · History

Search Index Layer

Exact hash index · Token index · N-gram index

Search Engine – Web Worker

Candidate retrieval · Fuzzy matching · Ranking

Entity Verification Layer

Registration · Location · Legal identity conflicts

User Interface

Ranked results · Filters · Verification indicators

The advantage is that each component has a clearly defined responsibility.

For example, the search engine finds likely candidates, but the entity verification layer decides whether they can be treated as the same legal entity.

7. Prioritised improvement plan
I would not try to improve everything simultaneously. I would work in the following order.

Priority 1 – Critical

Do first
Correct company identity verification

Separate company-name matching from legal-entity identification.

Add exact registration-number verification.

Prevent incorrect duplicate merging.

Preserve historical company names.

Priority 2 – High

Next
Fix the search implementation

Correct worker initialisation.

Add request IDs and stale-response handling.

Remove registration numbers from fuzzy name matching.

Add error handling and loading states.

Priority 3 – High

Next
Improve search performance

Build indexes before searching.

Reduce candidate count.

Implement bounded edit distance.

Add caching and virtual scrolling.

Priority 4 – Medium

Then
Improve data quality

Add missing-value reports.

Create a duplicate-review workflow.

Add previous-name history.

Implement reversible cleaning and audit logs.

Priority 5 – Medium

Final validation
Testing and benchmarking

Test spelling mistakes.

Test duplicate company names.

Test registration conflicts.

Test 100,000+ records.

Measure latency and memory usage.

Test on low-end devices.

8. Technical tests I would expect you to pass
These are the test cases I would use before approving the application.

Test scenario

Expected behaviour

Exact company name

Exact match first

One spelling mistake

Correct company appears prominently

Reversed word order

Relevant company is found

Two companies with identical names

Both remain separate

Different registration numbers

No identity merge

Missing registration number

Mark as unverified

Previous company name

Find historical association

Inactive company

Preserve and show its status

Empty search

Do not execute expensive matching

Rapid typing

Only latest results displayed

100k records

Interface remains responsive

Duplicate CSV rows

Preserve originals and flag duplicates

9. Questions I would ask you in a technical interview
I want you to be able to defend your design, not simply repeat the technologies you selected.

Senior engineer interview challenge

0/6 explored
1. Why did you select Levenshtein distance instead of Jaro-Winkler or character n-gram similarity?

2. How will you prove that your application can search 100,000 records within your performance target?

3. What happens when two companies have identical names but different registration numbers?

4. How will you prevent a previous company name from being incorrectly assigned to another company?

5. What happens if the company dataset changes while the user is searching?

6. How will you measure whether your fuzzy-search ranking is accurate?

10. What I need to complete the actual assessment review
To move from this provisional design review to a proper code-level evaluation, please provide these materials:

Assessment materials


FileSure assessment instructions / requirements

Your actual source code or GitHub repository

600-company CSV dataset

Application screenshots or demo
Once you provide the actual materials, I can produce:

Requirement-by-requirement pass/fail evaluation.

Code-level bugs and architectural weaknesses.

Actual CSV quality statistics.

Performance bottleneck analysis.

Security and data-integrity review.

Corrected implementation recommendations.

A prioritised list of changes before submission.

My final advice: Don't spend your time adding more libraries yet. First prove that your company identification is correct, your data is preserved, and your search implementation actually works. Performance optimisation comes after correctness.

That is the standard I would apply when reviewing a real software engineer's work.
=======
https://claude.ai/share/4d54c642-448a-4
https://chatgpt.com/share/6b365f5c-8860-83ee-8bd2-acfa256b72e254c-bf52-64b8be9b5135
>>>>>>> 6dbb1e4 (Add original AI chat transcripts)
