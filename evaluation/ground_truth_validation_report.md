# Ground-Truth Validation Report: RAG Evaluation Dataset (`q001`–`q035`)

## Executive Summary

An independent, source-level audit was performed on all 35 records in `data/processed/evaluation_dataset.json` against the five original PDFs in `data/papers/` (extracted page-by-page using PyMuPDF). The original evaluation dataset JSON was **not modified**.

### Critical Findings

1. **Swapped PDF Identifiers Across 12 Questions (`q013`–`q024`) — Status: `INCORRECT`**
   - In `data/papers/`, `jcp-06-00153.pdf` (22 pages) is *"Fixing, Breaking, or Faking It? An Execution-Calibrated Evaluation of LLM Vulnerability Patching in JavaScript, Python, Go, and Java, and the Limits of LLM-as-Judge"*, while `LIPIcs.ESEM.2026.20.pdf` (20 pages) is *"FDRRestTest: Feedback-Driven Logical Testing for REST APIs"*.
   - In `evaluation_dataset.json`, `q013`–`q018` (about *Fixing, Breaking, or Faking It?*) list `expected_papers: ["LIPIcs.ESEM.2026.20"]`, and `q019`–`q024` (about *FDRRestTest*) list `expected_papers: ["jcp-06-00153"]`.
   - Because `expected_papers` points to the wrong PDF file for all 12 records, they are marked **`INCORRECT`**. However, their `expected_answer` text and physical page numbers were independently verified against the **actual** source PDFs (with minor page-range additions noted for `q018` and `q024`). Swapping `expected_papers` between `q013`–`q018` and `q019`–`q024` will resolve all 12 paper-identifier errors.
2. **Minor Counting Error in `q028` — Status: `PARTIALLY VERIFIED`**
   - `q028` states that majority voting converged on the hallucinated `"misconfiguration"` label in `"9 of 15 logs"`, whereas Table 7 (physical page 12 of `s11334-026-00657-1.pdf`) shows `"misconfiguration"` as the majority vote in **8 of 15 logs** (`log-6`, `log-8`, `log-9`, `log-11`, `log-12`, `log-13`, `log-14`, `log-15`).
3. **Unanswerable Questions (`q031`–`q035`) — All 5 `VERIFIED`**
   - Exhaustive full-text searches across all five PDFs confirm that the requested information is genuinely absent from the corpus.

### Physical vs. Printed Page Numbering Check

All five PDFs in `data/papers/` have **1:1 alignment** between physical PDF page numbers (1 to *N*) and printed article page numbers:

| PDF Filename (`data/papers/`) | Actual Paper Title | Physical Pages | Printed Page Format |
|---|---|---|---|
| `2506.08311v3.pdf` | Understanding Automated Program Repair Agents through the Lens of Traceability: An Empirical Study | 1–23 | `ISSTA194:1`–`ISSTA194:23` |
| `2512.08706v1.pdf` | RESTifAI: LLM-Based Workflow for Reusable REST API Testing | 1–4 | `1`–`4` |
| `LIPIcs.ESEM.2026.20.pdf` | FDRRestTest: Feedback-Driven Logical Testing for REST APIs | 1–20 | `20:1`–`20:20` |
| `jcp-06-00153.pdf` | Fixing, Breaking, or Faking It? An Execution-Calibrated Evaluation of LLM Vulnerability Patching in JavaScript, Python, Go, and Java, and the Limits of LLM-as-Judge | 1–22 | `1 of 22`–`22 of 22` |
| `s11334-026-00657-1.pdf` | Let's read the log: root cause analysis of railway test execution logs with large language models | 1–19 | `Page 1 of 19`–`Page 19 of 19` |

---

## Per-Question Validation Details

### Paper 1: `2506.08311v3.pdf` (`q001`–`q006`)

#### `q001`
- **Source PDF filename:** `2506.08311v3.pdf` (Dataset `expected_papers`: `["2506.08311v3"]`)
- **Original expected answer:** "The five studied APR agents are categorized into three workflow-based agents—Agentless (A), AutoCodeRover (ACR), and MASAI (M)—which follow fixed subtask pipelines, and two open-process agents—SWE-Agent (SA) and OpenHands (OH)—which delegate more autonomy to the LLM through flexible interfaces such as CLI, browser, and file system."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[6, 7]` (matches dataset `[6, 7]`)
- **Evidence:**
  > (p. 6, Sec. 3.2): *"Broadly, we observe two kinds of agentic designs: (1) Workflow-based agents structure the repair process into a fixed pipeline of subtasks... (2) Open-process agents delegate more autonomy to the LLM by exposing it to a flexible interface (e.g., CLI, browser, file system)..."*
  > (p. 7, Table 1): *"Workflow-based Agent: Agentless (A), AutoCodeRover (ACR), MASAI (M)... Open-process Agent: SWE-Agent (SA), OpenHands (OH)."*
- **Corrections needed:** None.

#### `q002`
- **Source PDF filename:** `2506.08311v3.pdf` (Dataset `expected_papers`: `["2506.08311v3"]`)
- **Original expected answer:** "Each execution trace consists of: (1) the agent's generated patch, (2) the resolution verdict indicating whether the patch passes both fail-to-pass tests and pass-to-pass regression tests, and (3) the action trajectory, which is the ordered sequence of interactions or actions taken during repair (tool invocations, reasoning output, bug reproductions, fix verifications, and regression test selections)."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[3]` (matches dataset `[3]`)
- **Evidence:**
  > (p. 3, Sec. 2.1): *"An execution trace comprises of: (1) the agent’s generated patch, (2) the resolution verdict indicating whether the patch passes both the fail-to-pass tests that validate the fix and the pass-to-pass regression tests that ensure no existing functionality is broken, and (3) the action trajectory, the ordered sequence of interactions or actions taken by the agent during repair, capturing tool invocations, reasoning output, confirmations of bug reproductions, verifications of fix, and regression test selections."*
- **Corrections needed:** None.

#### `q003`
- **Source PDF filename:** `2506.08311v3.pdf` (Dataset `expected_papers`: `["2506.08311v3"]`)
- **Original expected answer:** "Workflow-based agents produce concise, developer-aligned single-file patches (35–41% Type-1/2 clones, averaging 22–23 changed lines as seen in Agentless), whereas open-process agents generate solutions up to 40x larger spanning multiple files (e.g., SWE-Agent averages 101.5–245.7 lines and OpenHands averages 331.2–474.2 lines). Across all agents, clone similarity decreases with task difficulty, and 43–68% of successful patches are non-clones."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[9, 10]` (matches dataset `[9, 10]`)
- **Evidence:**
  > (p. 9, Sec. 4.3): *"Overall, non-clones dominate across all agents (43–68%)... As task difficulty increases, clone similarity drops across all agents..."*
  > (p. 10, Table 2 & RQ1 Findings): *"SWE-Agent averages 101.5–245.7 lines changed... OpenHands produces the largest diffs (474.2; 331.2 lines)... RQ1 Findings: Workflow-based agents produce concise, developer-aligned patches (35–41% Type-1/2 clones; single-file edits averaging 22–23 lines), while open-process agents generate solutions up to 40× larger that span multiple files. Clone similarity decreases with task difficulty, with 43–68% of successful patches being non-clones."*
- **Corrections needed:** None.

#### `q004`
- **Source PDF filename:** `2506.08311v3.pdf` (Dataset `expected_papers`: `["2506.08311v3"]`)
- **Original expected answer:** "Agent resolution rates drop sharply with difficulty, from 66–73% on easy tasks down to 4.8–19% on hard tasks (with Claude-3.5-Sonnet), and nearly all agents fail on very hard issues (only OpenHands solves 1 of 3). Overfitting—passing an agent-generated reproducer while failing ground-truth tests—is higher in the open-process SWE-Agent (17–26%) than in the workflow-based Agentless (4–5%)."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[11, 12]` (matches dataset `[11, 12]`)
- **Evidence:**
  > (p. 11, Sec. 5.3 RQ2.1): *"on the Hard (1–4 hour) tier, OH is best but reaches only 19%... On the most difficult issues (>4 hours), nearly all agents fail entirely (OH solves 1)"*
  > (p. 12, Fig. 3(a), Sec. 5.3, & RQ2 Findings): *"Figure 4(a) shows overfitting in both SWE-agent (17–26%) and Agentless (4–5%)... RQ2 Findings: Agent success drops from 66–73% on easy tasks to 4.8–19% on hard tasks... overfitting is higher in open-process agents (17–26%) than workflow (4–5%)."* (Fig. 3(a) shows `V.H.` N=3 with OH Claude-3.5-Sonnet at `33.3%`, i.e., 1 of 3, and all others `0%`.)
- **Corrections needed:** None.

#### `q005`
- **Source PDF filename:** `2506.08311v3.pdf` (Dataset `expected_papers`: `["2506.08311v3"]`)
- **Original expected answer:** "Low temperature (t = 0.2) outperforms higher temperatures with 46.0% overall reproduction success versus 42.7% (t = 0.6) and 42.3% (t = 1.0), showing that maximizing samples at low temperature is better than high-temperature diversity. Adding bug localization context improves reproduction success on 54% of issues (27/50), raising successful reproductions from 614 to 697 out of 1,500 samples (a 13.5% relative increase) and converting seven previously unreproduced (0/30) issues into reproduced ones."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[15, 16]` (matches dataset `[15, 16]`)
- **Evidence:**
  > (p. 15, Table 3(a) & RQ3.1): *"Overall: 46.0% (t=0.2), 42.7% (t=0.6), 42.3% (t=1.0)... the best strategy is maximizing samples at low temperature rather than relying on high-temperature diversity."*
  > (p. 16, RQ3.2): *"On Verified-50, localization increases reproduction success in 54% of issues (27/50), raising successful reproductions from 614 to 697 of 1,500 samples (13.5% relative). It converts seven previously unreproduced issues (0/30) to reproduced ones."*
- **Corrections needed:** None.

#### `q006`
- **Source PDF filename:** `2506.08311v3.pdf` (Dataset `expected_papers`: `["2506.08311v3"]`)
- **Original expected answer:** "Although workflow agents run regression tests frequently (90%+ of tasks for ACR and Agentless, >85% for MASAI), gold regression test selection accuracy varies sharply: MASAI runs gold tests in only 4% of cases compared to 45% for Agentless and 100% for ACR (which runs all tests by default). For RQ4, despite diverse implementations, APR agent action spaces reduce to basic, low-level tools—mainly viewing/editing files and running arbitrary bash commands—lacking richer tools such as debuggers or program analyzers."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[16, 17, 18]` (matches dataset `[16, 17, 18]`)
- **Evidence:**
  > (p. 16, Sec. 6.2.3): *"ACR and Agentless for nearly all tasks, MASAI for >85%. However, selection accuracy varies: MASAI runs gold tests in only 4% of cases versus 45% for Agentless and 100% for ACR... ACR runs all tests by default."*
  > (p. 17, RQ3 Part 2 Findings & Sec. 7.2): *"Workflow agents run tests 90%+ of the time but struggle to identify relevant ones (e.g., MASAI: 4% vs Agentless: 45%)... agent tools implement basic functionality like viewing and editing files, not encapsulating complex high-level procedures like localization or program analysis, which differs from human workflows that often use sophisticated tools like debuggers."*
  > (p. 18, RQ4 Findings): *"the specialized action spaces of APR agents reduce to similar basic, low-level tools, mainly consisting of interfaces for viewing or editing files and executing arbitrary bash commands."*
- **Corrections needed:** None.

---

### Paper 2: `2512.08706v1.pdf` (`q007`–`q012`)

#### `q007`
- **Source PDF filename:** `2512.08706v1.pdf` (Dataset `expected_papers`: `["2512.08706v1"]`)
- **Original expected answer:** "RESTifAI's three main components are the Happy Path Generator, the Negative Value Generator, and the Test Case Builder. It takes the OpenAPI Specification (OAS) of the Service Under Test (SUT) as input and generates reusable, logically structured test suites (executable Postman collections) for each operation, executes them, and outputs a test report detailing passed tests, failed tests, and highlighted server errors."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[1, 2]` (matches dataset `[1, 2]`)
- **Evidence:**
  > (p. 1, Sec. 2): *"The main components of RESTifAI include a Happy Path Generator, a Negative Value Generator, and a Test Case Builder... As input, our tool takes the OAS of the Service Under Test (SUT) and, as a result, generates a test suite (logically structured test cases) for each operation, executes the tests, and returns a test report including passed tests, failed tests, and highlighted server errors."*
  > (p. 2, Test Case Builder): *"the Test Case Builder generates an executable Postman collection for each of them."*
- **Corrections needed:** None.

#### `q008`
- **Source PDF filename:** `2512.08706v1.pdf` (Dataset `expected_papers`: `["2512.08706v1"]`)
- **Original expected answer:** "It splits negative test oracles into two categories: Structural oracles, which test the SUT against invalid inputs derived from explicit OpenAPI Specification constraints (such as wrong data types or formats), and Functional oracles, which verify business logic constraints not captured in the OAS by using the LLM's domain-specific knowledge."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[2]` (matches dataset `[2]`)
- **Evidence:**
  > (p. 2, Negative Value Generator): *"These are split into two categories of oracles: Structural oracles 4a test the SUT against invalid inputs derived from constraints in the OAS, such as incorrect data types or formats, while Functional oracles 4b, in contrast, verify business logic constraints not captured in the OAS by leveraging the LLM’s domain-specific knowledge to define logical limitations of the SUT."*
- **Corrections needed:** None.

#### `q009`
- **Source PDF filename:** `2512.08706v1.pdf` (Dataset `expected_papers`: `["2512.08706v1"]`)
- **Original expected answer:** "On the OhSome service (134 operations), RESTifAI achieved 128 operations covered and detected 50 server errors, substantially outperforming AutoRestTest (33 operations covered, 0 server errors) and LogiAgent (4 operations covered, 3 server errors)."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[3]` (matches dataset `[3]`)
- **Evidence:**
  > (p. 3, Sec. 3, Table 1 & text): *"all leveraging the same Azure OpenAI GPT-4.1-mini LLM... RESTifAI achieved 128 out of 134 successful operations on the OhSome service, compared to 33 operations covered by AutoRestTest... OhSome: AutoRestTest #OC 33, #SE 0; LogiAgent #OC 4, #SE 3; RESTifAI #OC 128, #SE 50."*
- **Corrections needed:** None.

#### `q010`
- **Source PDF filename:** `2512.08706v1.pdf` (Dataset `expected_papers`: `["2512.08706v1"]`)
- **Original expected answer:** "Across the benchmark services, RESTifAI uses significantly fewer tokens per test case on average—32,370 Tokens/TC compared to 51,188 Tokens/TC for LogiAgent—while generating far more test cases. On FDIC, RESTifAI required more tokens per test case (88,762 vs. 37,001) because it stored large payloads returned by the service in its key-value store."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[3]` (matches dataset `[3]`)
- **Evidence:**
  > (p. 3, Table 3 & text): *"Average: LogiAgent 51188, RESTifAI 32370... FDIC: LogiAgent #TC 26, Tokens/TC 37001; RESTifAI #TC 133, Tokens/TC 88762... We required more tokens on FDIC because of storing the large payloads returned from the service in our key-value store."*
- **Corrections needed:** None.

#### `q011`
- **Source PDF filename:** `2512.08706v1.pdf` (Dataset `expected_papers`: `["2512.08706v1"]`)
- **Original expected answer:** "RESTifAI was applied to the Guest-Review Service and the Inventory Service. It uncovered a structural error ('roomtypeIdWrongType_ST') where an integer was accepted for the 'room_type_id' parameter instead of the expected string, and a logical error in the Inventory Service where the API allowed the 'until' date to precede the 'from' date; in both cases, the services erroneously returned HTTP 200 instead of 400 Bad Request."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[4]` (matches dataset `[4]`)
- **Evidence:**
  > (p. 4, Application to a Real-World Use Case): *"RESTifAI was applied to two microservices from CASABLANCA hotelsoftware: the Guest-Review Service and the Inventory Service... Case 1: Structural Error The test case 'roomtypeIdWrongType_ST' revealed a structural inconsistency where an integer was provided for the 'room_type_id' parameter instead of the expected string. Case 2: Logical Error In the Inventory Service, our tool identified an issue with date-range constraints: the API allowed the 'until' date to be set before the 'from' date... In each case, the services erroneously returned a 200 response code instead of the appropriate 400 Bad Request response code."*
- **Corrections needed:** None.

#### `q012`
- **Source PDF filename:** `2512.08706v1.pdf` (Dataset `expected_papers`: `["2512.08706v1"]`)
- **Original expected answer:** "The authors identify three main limitations: (1) the absence of assertions that validate the functional behavior of underlying business logic, (2) the lack of a universal automated method to verify the correctness of generated complex oracles, requiring domain experts (which introduces observer bias), and (3) reusing the same operation sequences for both happy-path and negative tests, which limits exploration of diverse scenarios."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[4]` (matches dataset `[4]`)
- **Evidence:**
  > (p. 4, Sec. 4): *"A current limitation of RESTifAI is the absence of assertions that validate the functional behavior of the underlying business logic... there is currently no universal method to automatically measure their correctness. At present, domain experts must verify the generated tests, which introduces observer bias... Currently, RESTifAI reuses the same operation sequences for both happy-path and negative test generation. While this aims to improve validity, it also restricts the exploration of diverse scenarios."*
- **Corrections needed:** None.

---

### Paper 3: `jcp-06-00153.pdf` — *Mislabelled as `LIPIcs.ESEM.2026.20` in Dataset* (`q013`–`q018`)

#### `q013`
- **Source PDF filename:** Actual: `jcp-06-00153.pdf` (Dataset `expected_papers`: `["LIPIcs.ESEM.2026.20"]` — **WRONG**)
- **Original expected answer:** "Scoring each patch on vulnerability neutralisation and functional preservation yields four outcomes: CORRECT (neutralised and functional), OVER-FIX (neutralised but not functional), INEFFECTIVE (not neutralised), and ERROR (missing/malformed patch or unparseable judge verdict). Over-fixing is the security-repair form of APR overfitting in which a patch removes the vulnerability but breaks legitimate working functionality."
- **Validation status:** **INCORRECT**
- **Correct supporting physical PDF page numbers:** `[2, 5]` in `jcp-06-00153.pdf` (matches dataset `[2, 5]`, but wrong PDF identifier)
- **Evidence:**
  > (`jcp-06-00153.pdf`, p. 2, Sec. 1): *"This is the security-repair instance of the classical overfitting problem in automated program repair (APR), where a patch passes the tests used to guide repair but breaks untested-but-desired behaviour... We call this security form over-fixing."*
  > (`jcp-06-00153.pdf`, p. 5, Sec. 3.3): *"Each patch is scored on neutralised (vulnerability removed) and functional (behaviour and interface preserved), giving four outcomes: CORRECT (neutralised ∧ functional), OVER-FIX (neutralised ∧ ¬functional), INEFFECTIVE (¬neutralised), and ERROR (a missing or malformed patch, or a judge verdict that could not be parsed)."*
- **Corrections needed:** Replace `expected_papers` from `["LIPIcs.ESEM.2026.20"]` to `["jcp-06-00153"]`. Answer text and page numbers are factually accurate against `jcp-06-00153.pdf`.

#### `q014`
- **Source PDF filename:** Actual: `jcp-06-00153.pdf` (Dataset `expected_papers`: `["LIPIcs.ESEM.2026.20"]` — **WRONG**)
- **Original expected answer:** "The eight models evaluated were four commercial models (Claude Opus 4.8, Claude Haiku 4.5, GPT-5.2, GPT-5-mini) and four open-weight models (DeepSeek-V3.2, Qwen2.5-Coder-32B, Llama-3.3-70B, Codestral-2508). Claude Opus 4.8 achieved the highest judge-based correctness rate at 23.5% (95% CI [0.17, 0.32]), while Qwen2.5-Coder-32B had the lowest at 4.3% (95% CI [0.02, 0.10])."
- **Validation status:** **INCORRECT**
- **Correct supporting physical PDF page numbers:** `[4, 5, 7]` in `jcp-06-00153.pdf` (matches dataset `[4, 5, 7]`, but wrong PDF identifier)
- **Evidence:**
  > (`jcp-06-00153.pdf`, p. 4, Sec. 3.2): *"four commercial (Claude Opus 4.8, Claude Haiku 4.5, GPT-5.2, GPT-5-mini) and four open-weight via OpenRouter (DeepSeek-V3.2, Qwen2.5-Coder-32B, Llama-3.3-70B, Codestral-2508)."*
  > (`jcp-06-00153.pdf`, p. 5, Table 2 & p. 7, Sec. 4.1): *"Claude Opus 4.8: 0.235 [0.17,0.32]... Qwen2.5-Coder-32B: 0.043 [0.02,0.10]... the best model (Claude Opus) correctly fixes 23.5% (95% CI [17,32]); the worst (Qwen) 4.3% [2,10]."*
- **Corrections needed:** Replace `expected_papers` from `["LIPIcs.ESEM.2026.20"]` to `["jcp-06-00153"]`. Answer text and page numbers are factually accurate against `jcp-06-00153.pdf`.

#### `q015`
- **Source PDF filename:** Actual: `jcp-06-00153.pdf` (Dataset `expected_papers`: `["LIPIcs.ESEM.2026.20"]` — **WRONG**)
- **Original expected answer:** "On the 144-patch runnable benchmark, the two judges agree strongly with each other (Cohen's kappa = 0.91 on correctness and kappa = 0.75, 95% CI [0.57, 0.89] on functional preservation) yet agree poorly with execution on the functional (over-fix) axis (Haiku kappa = 0.26 [0.14, 0.42]; GPT-5.2 kappa = 0.19 [0.08, 0.35]), with over-fix precision of only 5% (1/20) for Haiku and 10% (3/30) for GPT-5.2. This demonstrates that inter-judge agreement measures reliability, not validity."
- **Validation status:** **INCORRECT**
- **Correct supporting physical PDF page numbers:** `[11, 12]` in `jcp-06-00153.pdf` (note: percentage precision figures `5%` and `10%` are also explicitly stated on pp. 7–8, while `1/20` and `3/30` appear in Table 5 on p. 12)
- **Evidence:**
  > (`jcp-06-00153.pdf`, p. 11, Sec. 4.3): *"The two judges agree strongly with each other (κ = 0.91 on correctness and κ = 0.75 on functional preservation) while both agree far less with execution on the functional axis (κ = 0.26 and 0.19)... under the vulnerability-clustered bootstrap the judge–judge functional interval is [0.57,0.89]... judge–execution intervals [0.14,0.42] and [0.08,0.35]... the textbook distinction between reliability (agreement among raters) and validity (agreement with a criterion)."*
  > (`jcp-06-00153.pdf`, p. 12, Table 5): *"both inflate the over-fix rate (Haiku precision 1/20, GPT-5.2 3/30)."*
- **Corrections needed:** Replace `expected_papers` from `["LIPIcs.ESEM.2026.20"]` to `["jcp-06-00153"]`. Answer text and page numbers are factually accurate against `jcp-06-00153.pdf`.

#### `q016`
- **Source PDF filename:** Actual: `jcp-06-00153.pdf` (Dataset `expected_papers`: `["LIPIcs.ESEM.2026.20"]` — **WRONG**)
- **Original expected answer:** "Normalizing by correctness inverts the accuracy ranking: DeepSeek-V3.2 achieves the lowest cost per correct patch ($0.0019), while the most accurate model, Claude Opus 4.8, is the costliest ($0.100 per correct patch, roughly 52x DeepSeek's cost under the primary judge). Despite a much lower list price, GPT-5-mini costs nearly as much per call ($0.0029) as GPT-5.2 ($0.0036) because it emits roughly three times as many output tokens (mean 1,403 vs. 453) due to a reasoning-token effect."
- **Validation status:** **INCORRECT**
- **Correct supporting physical PDF page numbers:** `[5, 12, 13]` in `jcp-06-00153.pdf` (matches dataset `[5, 12, 13]`, but wrong PDF identifier)
- **Evidence:**
  > (`jcp-06-00153.pdf`, p. 5, Table 2): *"Claude Opus 4.8: $/Call 0.0235, $/Correct 0.100; GPT-5.2: $/Call 0.0036; GPT-5-mini: $/Call 0.0029; DeepSeek-V3.2: $/Correct 0.0019."*
  > (`jcp-06-00153.pdf`, p. 12, Sec. 4.4 & p. 13, Table 6): *"GPT-5-mini costs almost as much per call as GPT-5.2 despite a much lower list price, because it emits roughly three times as many output tokens (mean 1403 versus 453). This is a reasoning-token effect... Normalising by correctness inverts the ranking: DeepSeek-V3.2 achieves the lowest cost per correct patch, while Claude Opus, the most accurate model, is the most expensive per correct patch, at roughly 52× the cost of DeepSeek."*
- **Corrections needed:** Replace `expected_papers` from `["LIPIcs.ESEM.2026.20"]` to `["jcp-06-00153"]`. Answer text and page numbers are factually accurate against `jcp-06-00153.pdf`.

#### `q017`
- **Source PDF filename:** Actual: `jcp-06-00153.pdf` (Dataset `expected_papers`: `["LIPIcs.ESEM.2026.20"]` — **WRONG**)
- **Original expected answer:** "Across 254 patches on 33 real Java CVEs under full Maven execution, 23/254 (9.1%) are execution-CORRECT and only 1/254 is an over-fix (4.2% of the 24 neutralising patches), whereas Haiku labels 28 and GPT-5.2 labels 43 patches as over-fixes. The authors distinguish two failure modes: (1) functional-regression over-estimation (calling a working CORRECT patch behaviour-breaking, dominant on the constructed benchmark) and (2) neutralisation-blindness (labelling an INEFFECTIVE patch that fails to compile or fix the flaw as an over-fix, dominant on Java with 26/28 Haiku and 40/43 GPT-5.2 labels)."
- **Validation status:** **INCORRECT**
- **Correct supporting physical PDF page numbers:** `[13, 14]` in `jcp-06-00153.pdf` (matches dataset `[13, 14]`, but wrong PDF identifier)
- **Evidence:**
  > (`jcp-06-00153.pdf`, p. 13, Sec. 4.5): *"254 patches across 33 real Java CVEs from Vul4J... 23/254 = 9.1% (95% CI [6.1,13.2]) of patches are execution-CORRECT."*
  > (`jcp-06-00153.pdf`, p. 14, Sec. 4.5): *"full-regression execution finds over-fixing in a single patch of 254... yet the primary judge labels 28 patches as functionality-breaking and the cross-family judge 43... The first mode, functional-regression over-estimation... dominates on the constructed benchmark... The second, neutralisation-blindness... dominates on Java: 26 of the 28 Haiku labels and 40 of the 43 GPT-5.2 labels fall on patches that execution finds INEFFECTIVE... 1 of the 24 that actually neutralise the vulnerability (4.2%)."*
- **Corrections needed:** Replace `expected_papers` from `["LIPIcs.ESEM.2026.20"]` to `["jcp-06-00153"]`. Answer text and page numbers are factually accurate against `jcp-06-00153.pdf`.

#### `q018`
- **Source PDF filename:** Actual: `jcp-06-00153.pdf` (Dataset `expected_papers`: `["LIPIcs.ESEM.2026.20"]` — **WRONG**)
- **Original expected answer:** "Textual similarity is uninformative about correctness: exact match occurs only 0–5% of the time (kappa = 0.15) and BLEU-4 clusters between 0.57 and 0.73 across all models regardless of quality. The authors recommend running code with adequate functional tests to measure correctness or over-fix rates, using an LLM judge only for coarse model ranking (Spearman rho = 0.95 on the benchmark and 0.79 on Java), choosing a cross-family judge when unavoidable, and weighing cost per correct patch."
- **Validation status:** **INCORRECT**
- **Correct supporting physical PDF page numbers:** `[12, 15, 16, 19]` in `jcp-06-00153.pdf` (dataset has `[12, 15, 19]` and wrong PDF identifier)
- **Evidence:**
  > (`jcp-06-00153.pdf`, p. 12, Sec. 4.3): *"Exact match to the developer fix occurs 0–5% of the time and is essentially unrelated to correctness: κ = 0.15. BLEU-4 clusters between 0.57 and 0.73 for every model, best and worst alike."*
  > (`jcp-06-00153.pdf`, p. 15–16, Sec. 5): *"judge and execution agree on the per-model correctness order at ρ = 0.95 on the benchmark... weakens to ρ = 0.79 on the hard Java corpus... relied on for coarse model selection... that any unavoidable judge come [p. 16] from a provider family different from that of the patcher."*
  > (`jcp-06-00153.pdf`, p. 19, Sec. 7): *"Only execution, with adequate functional tests, measures it; a judge may still be used to rank models, not to quantify a rate... weigh cost per correct patch."*
- **Corrections needed:** (1) Replace `expected_papers` from `["LIPIcs.ESEM.2026.20"]` to `["jcp-06-00153"]`. (2) Add physical page `16` to `expected_pages` (`[12, 15, 16, 19]`), because the cross-family judge recommendation sentence finishes at the top of page 16.

---

### Paper 4: `LIPIcs.ESEM.2026.20.pdf` — *Mislabelled as `jcp-06-00153` in Dataset* (`q019`–`q024`)

#### `q019`
- **Source PDF filename:** Actual: `LIPIcs.ESEM.2026.20.pdf` (Dataset `expected_papers`: `["jcp-06-00153"]` — **WRONG**)
- **Original expected answer:** "FDRRestTest's four design objectives map directly to the terms of U(s) = lambda1 * DefectYield(s) + lambda2 * Reachability(s) + lambda3 * Repairability(s) - lambda4 * Cost(s): O1 runtime dependency discovery maps to Reachability, O2 feedback reutilisation maps to Repairability, O3 logical-defect-aware validation maps to DefectYield, and O4 budget-efficient exploration maps to Cost."
- **Validation status:** **INCORRECT**
- **Correct supporting physical PDF page numbers:** `[3, 6]` in `LIPIcs.ESEM.2026.20.pdf` (matches dataset `[3, 6]`, but wrong PDF identifier)
- **Evidence:**
  > (`LIPIcs.ESEM.2026.20.pdf`, p. 3, Sec. 3.1): *"O1 runtime dependency discovery... O2 feedback reutilisation... O3 logical-defect-aware validation... O4 budget-efficient exploration... Each maps to one term of the scheduler utility (Subsection 3.7): O1→Reachability (Subsection 3.4), O2→Repairability (Subsection 3.5), O3→DefectYield (Subsection 3.6), O4→Cost."*
  > (`LIPIcs.ESEM.2026.20.pdf`, p. 6, Sec. 3.7, Eq. 2): *"U(s) = λ1 · DefectYield(s) + λ2 · Reachability(s) + λ3 · Repairability(s) − λ4 · Cost(s)."*
- **Corrections needed:** Replace `expected_papers` from `["jcp-06-00153"]` to `["LIPIcs.ESEM.2026.20"]`. Answer text and page numbers are factually accurate against `LIPIcs.ESEM.2026.20.pdf`.

#### `q020`
- **Source PDF filename:** Actual: `LIPIcs.ESEM.2026.20.pdf` (Dataset `expected_papers`: `["jcp-06-00153"]` — **WRONG**)
- **Original expected answer:** "The seven failure categories are: (1) missing dependency, (2) malformed parameter, (3) unsatisfied constraint, (4) stale state, (5) auth issue (typically 401/403), (6) unsupported method/route (typically 405/404), and (7) server-side or undiagnosable failure (5xx or insufficient evidence). Across 324,868 diagnosed failures on the 12 services, category (7) absorbs 71.2% (231,214 failures) and triggers no repair, while the six repairable categories account for the remaining 28.8%."
- **Validation status:** **INCORRECT**
- **Correct supporting physical PDF page numbers:** `[5]` in `LIPIcs.ESEM.2026.20.pdf` (matches dataset `[5]`, but wrong PDF identifier)
- **Evidence:**
  > (`LIPIcs.ESEM.2026.20.pdf`, p. 5, Sec. 3.5): *"The 7-category taxonomy: (1) missing dependency; (2) malformed parameter; (3) unsatisfied constraint; (4) stale state; (5) auth issue (typically 401/403); (6) unsupported method/route (typically 405/404); (7) server-side or undiagnosable failure (5xx, and any failure for which (1)–(6) lack sufficient evidence)... Over the 12 subjects (324,868 diagnosed failures), category (7), the fallback that triggers no repair, absorbs 71.2%... (231,214 of 324,868)... The six repairable categories share the remaining 28.8%."*
- **Corrections needed:** Replace `expected_papers` from `["jcp-06-00153"]` to `["LIPIcs.ESEM.2026.20"]`. Answer text and page numbers are factually accurate against `LIPIcs.ESEM.2026.20.pdf`.

#### `q021`
- **Source PDF filename:** Actual: `LIPIcs.ESEM.2026.20.pdf` (Dataset `expected_papers`: `["jcp-06-00153"]` — **WRONG**)
- **Original expected answer:** "The five oracles are: Crash (unexpected 5xx), Structure (response-body schema conformance), Constraint (consistency between response and request constraints), State (lifecycle anomalies), and Consistency (cross-endpoint mismatches). Signals are deduplicated by the triple <endpoint, oracle type, semantic fingerprint>, where the fingerprint is a normalised hash of the response structure skeleton, violated constraint identifier, and failing oracle predicate."
- **Validation status:** **INCORRECT**
- **Correct supporting physical PDF page numbers:** `[6]` in `LIPIcs.ESEM.2026.20.pdf` (matches dataset `[6]`, but wrong PDF identifier)
- **Evidence:**
  > (`LIPIcs.ESEM.2026.20.pdf`, p. 6, Sec. 3.6): *"FDRRestTest uses five oracles... Crash – unexpected 5xx; Structure – response-body schema conformance... Constraint – response consistent with request constraints... State – lifecycle anomalies... Consistency – cross-endpoint mismatch... Signals are deduplicated by ⟨endpoint, oracle type, semantic fingerprint⟩, where the fingerprint is a normalised hash of the response structure skeleton (key names with type tags), the violated constraint identifier... and the failing oracle predicate."*
- **Corrections needed:** Replace `expected_papers` from `["jcp-06-00153"]` to `["LIPIcs.ESEM.2026.20"]`. Answer text and page numbers are factually accurate against `LIPIcs.ESEM.2026.20.pdf`.

#### `q022`
- **Source PDF filename:** Actual: `LIPIcs.ESEM.2026.20.pdf` (Dataset `expected_papers`: `["jcp-06-00153"]` — **WRONG**)
- **Original expected answer:** "FDRRestTest achieves higher FRE than AutoRestTest (0.9878 vs. 0.9294, +6.3% relative, padj < 0.005), higher LBY (53.52 vs. 47.68, +12.2%, dz = 3.73), and higher OpR (93.3% vs. 82.5%, +10.8 percentage points), with indistinguishable SEY (45.26 vs. 45.26), while issuing 6.3–11.8x fewer requests across the 12 services."
- **Validation status:** **INCORRECT**
- **Correct supporting physical PDF page numbers:** `[1, 11]` in `LIPIcs.ESEM.2026.20.pdf` (matches dataset `[1, 11]`, but wrong PDF identifier)
- **Evidence:**
  > (`LIPIcs.ESEM.2026.20.pdf`, p. 1, Abstract): *"improves fault-revealing efficiency (FRE) by up to 6.3% over the strongest baseline, AutoRestTest (0.9878 vs. 0.9294)... while issuing 6.3–11.8× fewer requests than AutoRestTest across the 12 services... (padj < .005, dz = 3.73 on logical bug yield, LBY)."*
  > (`LIPIcs.ESEM.2026.20.pdf`, p. 11, Table 2 & Sec. 4.3.1): *"SEY is indistinguishable from AutoRestTest (45.26 vs. 45.26...) while LBY is substantially higher (53.52 vs. 47.68, +12.2%...) and OpR is the highest at 93.3% (+10.8 percentage points (pp) above AutoRestTest)."*
- **Corrections needed:** Replace `expected_papers` from `["jcp-06-00153"]` to `["LIPIcs.ESEM.2026.20"]`. Answer text and page numbers are factually accurate against `LIPIcs.ESEM.2026.20.pdf`.

#### `q023`
- **Source PDF filename:** Actual: `LIPIcs.ESEM.2026.20.pdf` (Dataset `expected_papers`: `["jcp-06-00153"]` — **WRONG**)
- **Original expected answer:** "Removing the multi-dimensional oracle (No-Oracle) causes the largest drop in FRE, reducing FRE from 1.2647 to 0.5692 on Features Service (eliminating 87% of LBY) and costing 48.1–51.5% of FRE across the three dependency profiles while dropping FRE below AutoRestTest on all six ablation subjects. The Pareto-scheduling variant achieves FRE = 1.2092 versus 1.2647 for Full (-4.4%, Mann-Whitney p < 0.001) while issuing 3.6% fewer requests."
- **Validation status:** **INCORRECT**
- **Correct supporting physical PDF page numbers:** `[12, 13]` in `LIPIcs.ESEM.2026.20.pdf` (matches dataset `[12, 13]`, but wrong PDF identifier)
- **Evidence:**
  > (`LIPIcs.ESEM.2026.20.pdf`, p. 12, Table 3 & Sec. 4.3.2): *"Full: FRE 1.2647... No-Oracle: FRE 0.5692... removing it eliminates 87% of LBY... Pareto variant... reaches FRE = 1.2092 against 1.2647 (−4.4%; two-sided Mann-Whitney p < .001, N=10 per variant) while issuing 3.6% fewer requests."*
  > (`LIPIcs.ESEM.2026.20.pdf`, p. 13, Sec. 4.3.2): *"Removing the oracle costs −48.5% / −51.5% / −48.1%... Removing the oracle drops FRE below AutoRestTest on all six subjects."*
- **Corrections needed:** Replace `expected_papers` from `["jcp-06-00153"]` to `["LIPIcs.ESEM.2026.20"]`. Answer text and page numbers are factually accurate against `LIPIcs.ESEM.2026.20.pdf`.

#### `q024`
- **Source PDF filename:** Actual: `LIPIcs.ESEM.2026.20.pdf` (Dataset `expected_papers`: `["jcp-06-00153"]` — **WRONG**)
- **Original expected answer:** "FDRRestTest identified 96 total deduplicated logical defect findings across the 12 services (19 structural, 26 state, 23 consistency, 28 constraint) compared to 70 for AutoRestTest (+26 findings, +37%). In the stratified manual confirmation study (N = 120, 30 per oracle category), two annotators confirmed 96/120 (80%, 95% Wilson CI [72.0%, 86.2%]) as genuine defects with pre-discussion Cohen's kappa = 0.78 (95% CI [0.63, 0.93])."
- **Validation status:** **INCORRECT**
- **Correct supporting physical PDF page numbers:** `[13, 14]` in `LIPIcs.ESEM.2026.20.pdf` (dataset has `[14]` and wrong PDF identifier)
- **Evidence:**
  > (`LIPIcs.ESEM.2026.20.pdf`, p. 13, Sec. 4.3.3): *"only the FDRRestTest-vs-AutoRestTest step (+26 findings, +37% on a base of 70)..."*
  > (`LIPIcs.ESEM.2026.20.pdf`, p. 14, Table 4 & Manual confirmation study): *"FDRRestTest: Structural 19, State 26, Consistency 23, Constraint 28, Total 96; AutoRestTest Total 70... We draw 30 per category (N = 120...)... confirmation rate is 96/120 = 80% (95% Wilson confidence interval, CI, [72.0%, 86.2%]), with inter-annotator agreement Cohen’s κ = 0.78 (95% CI [0.63, 0.93], substantial), computed on the pre-discussion labels."*
- **Corrections needed:** (1) Replace `expected_papers` from `["jcp-06-00153"]` to `["LIPIcs.ESEM.2026.20"]`. (2) Optionally add physical page `13` to `expected_pages` (`[13, 14]`), where `"+26 findings, +37%"` is explicitly stated.

---

### Paper 5: `s11334-026-00657-1.pdf` (`q025`–`q030`)

#### `q025`
- **Source PDF filename:** `s11334-026-00657-1.pdf` (Dataset `expected_papers`: `["s11334-026-00657-1"]`)
- **Original expected answer:** "Preprocessing retained four generic JSON components while obfuscating sensitive identifiers: (1) test step, (2) execution result, (3) timestamp, and (4) message content. The five predefined possible root causes in the prompt were: misconfiguration, signal_timeout, test_aborted, expired_bugfix, and unknown."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[6, 7]` (matches dataset `[6, 7]`; all facts appear on p. 6 and root-cause definitions continue onto p. 7)
- **Evidence:**
  > (p. 6, Sec. 3.2.1 & Listing 2): *"we preprocessed them to retain only generic components: (1) test step, (2) execution result, (3) timestamp, and (4) message content... structured as JSON... obfuscate sensitive identifiers... Possible Root Causes: { "misconfiguration", "signal_timeout", "test_aborted", "expired_bugfix", "unknown" }."*
- **Corrections needed:** None.

#### `q026`
- **Source PDF filename:** `s11334-026-00657-1.pdf` (Dataset `expected_papers`: `["s11334-026-00657-1"]`)
- **Original expected answer:** "Gemini 2.5 Pro Experimental achieved the highest prediction accuracy at 66.7% (10/15 correct predictions) with an average reasoning score of 3.63. GPT o3-mini had the lowest prediction accuracy at 6.7% (1/15 correct predictions) despite obtaining the highest average reasoning score of 3.83 (and 4.30 on its single correct prediction)."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[9, 10]` (matches dataset `[9, 10]`)
- **Evidence:**
  > (p. 9, Sec. 4): *"Gemini 2.5 Pro Experimental achieved the highest accuracy (10/15, 66.7%) with a reasoning score of 3.63... GPT o3-mini showed the lowest accuracy (1/15, 6.7%)... received a high reasoning score on that correctly predicted case (4.30)."*
  > (p. 10, Table 6): *"GPT o3-mini: Correct preds. 1, Avg. reasoning score **3.83**, Avg. score (correct preds.) **4.30**; Gemini 2.5 Pro Experimental: Correct preds. **10**, Avg. reasoning score 3.63, Avg. score (correct preds.) 4.00."*
- **Corrections needed:** None. *(Note: The paper's own prose on p. 9 erroneously calls Gemini 2.5 Pro Experimental's 3.63 the "highest average reasoning score", whereas Table 6 on p. 10 bolds GPT o3-mini's **3.83** as the actual highest; the expected answer correctly reflects Table 6.)*

#### `q027`
- **Source PDF filename:** `s11334-026-00657-1.pdf` (Dataset `expected_papers`: `["s11334-026-00657-1"]`)
- **Original expected answer:** "Although the prompt listed five root-cause categories, the 15-log dataset only contained three ground-truth categories—signal_timeout (7 logs), expired_bugfix (4 logs), and test_aborted (4 logs)—with no ground-truth instances of misconfiguration or unknown. Across all models, 41% of predictions (55 of 131) were hallucinated as 'misconfiguration' and 1 as 'unknown'; GPT o3-mini misclassified 73.3% (11/15) as misconfiguration, while Gemini 2.5 Pro Experimental produced zero hallucinated labels."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[9, 14, 15]` (matches dataset `[9, 14, 15]`)
- **Evidence:**
  > (p. 9, Sec. 4): *"Empirically, we observed 41% (55 out of 131) predictions across all models labelled as 'misconfiguration', and a single prediction labelled as 'unknown'... GPT o3-mini... 73.3% of its predictions (11 out of 15) being incorrect. In contrast, Gemini 2.5 Pro Experimental did not produce any predictions classified as 'misconfiguration' or 'unknown'."*
  > (p. 14, Sec. 5.5): *"mismatch between the five-class label space... and the three-category ground truth... 73.3% of its predictions (11 out of 15) being incorrect all of which correspond to misconfiguration."*
  > (p. 15, Sec. 5.7): *"only 'signal timeout' (7 logs), 'expired bugfix' (4 logs), and 'test aborted' (4 logs) were represented."*
- **Corrections needed:** None.

#### `q028`
- **Source PDF filename:** `s11334-026-00657-1.pdf` (Dataset `expected_papers`: `["s11334-026-00657-1"]`)
- **Original expected answer:** "Majority voting achieved only 33.3% accuracy (5 of 15 logs correct: log-1, log-4, log-5, log-7, and log-10). It frequently failed because models exhibited correlated errors and converged on the hallucinated 'misconfiguration' label as the majority vote across many logs (9 of 15 logs)."
- **Validation status:** **PARTIALLY VERIFIED**
- **Correct supporting physical PDF page numbers:** `[9, 12, 14]` (matches dataset `[9, 12, 14]`)
- **Evidence:**
  > (p. 9, Sec. 4 & p. 14, Sec. 5.5): *"the majority voting approach yields correct predictions for only a subset of logs (33.3% or 5 out of 15); namely log-1, log-4, log-5, log-7, and log-10. A prominent pattern is the frequent selection of 'misconfiguration' as the majority label... strongly correlated errors among LLMs."*
  > (p. 12, Table 7): The `Maj. Vote` column lists `misconfiguration` for **8** logs (`log-6`, `log-8`, `log-9`, `log-11`, `log-12`, `log-13`, `log-14`, `log-15`), `signal_timeout` for 2 (`log-1`, `log-3`), `expired_bugfix` for 3 (`log-2`, `log-5`, `log-7`), and `test_aborted` for 2 (`log-4`, `log-10`).
- **Corrections needed:** Change `"(9 of 15 logs)"` to **`"(8 of 15 logs)"`** to match Table 7 on physical page 12. All other claims in `expected_answer` and all `expected_pages` are verified.

#### `q029`
- **Source PDF filename:** `s11334-026-00657-1.pdf` (Dataset `expected_papers`: `["s11334-026-00657-1"]`)
- **Original expected answer:** "Log-14 (~111,694 tokens, ground truth: test_aborted) and log-8 (~314,063 tokens, ground truth: signal_timeout) were the most challenging logs, with 0% of models predicting them correctly. Gemini 2.5 Pro Experimental misclassified log-14 as 'signal_timeout' because it relied on the surface cue 'WaitForCondition' near the end of the log and failed to incorporate the zero test duration ('00:00:00.0000000') at the start of the log indicating an aborted test."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[11, 12, 13]` (matches dataset `[11, 12, 13]`)
- **Evidence:**
  > (p. 11, Table 8): *"Log-14 | Test aborted | ≈111,694 | 0.00% (0/9); Log-8 | Signal timeout | ≈314,063 | 0.00% (0/8)."*
  > (p. 12, Sec. 5.3): *"Gemini 2.5 Pro Experimental incorrectly predicted the root cause of log-14 (Listing 8) as 'signal timeout'... relied on the surface cue 'WaitForCondition', which appears near the end of log-14... it did not incorporate that the test duration was, indicated in the beginning of the log, which was a key indicator that the test did not complete and most likely aborted."*
  > (p. 13, Listing 8 & Listing 9): Shows `"duration": "00:00:00.0000000"`, `WaitForCondition`, and `"Root cause": "signal_timeout"`.
- **Corrections needed:** None.

#### `q030`
- **Source PDF filename:** `s11334-026-00657-1.pdf` (Dataset `expected_papers`: `["s11334-026-00657-1"]`)
- **Original expected answer:** "Ten software engineering practitioners independently rated a stratified random sample of 27 LLM step-by-step reasoning outputs (3 per model across small, medium, and large logs) on a 5-point Likert scale against an expert thinking-flow rubric. Because coherent reasoning did not reliably translate into accurate root-cause predictions and railway TCMS is a safety-critical domain where automated misdiagnosis poses hazards and rework risks, the authors conclude LLMs should serve as human-in-the-loop investigative aids rather than fully autonomous RCA systems."
- **Validation status:** **VERIFIED**
- **Correct supporting physical PDF page numbers:** `[8, 14, 15]` (matches dataset `[8, 14, 15]`)
- **Evidence:**
  > (p. 8, Sec. 3.2.3 & Table 4): *"Ten software engineering practitioners independently evaluated the step-by-step reasoning in a stratified sample of 27 LLM responses... using the 5-point Likert scale defined in Table 3."* (Table 4 shows 3 logs per model: Small, Medium, Large.)
  > (p. 14–15, Sec. 5.6): *"while the models often produced coherent step-by-step explanations, they did not reliably identify the correct root cause and therefore were not suitable for fully automated RCA... Relying solely on LLMs for RCA could also introduce practical risks, such as misidentifying the root cause and requiring engineers to repeat the analysis manually... a more practical approach is to use LLMs in a human-in-the-loop setting... fully automated AI-based systems can lead to hazards..."*
- **Corrections needed:** None.

---

### Unanswerable Questions (`q031`–`q035`)

#### `q031`
- **Source PDF filename:** None (`expected_papers: []`, `answerable: false`)
- **Original expected answer:** `null`
- **Validation status:** **VERIFIED** (genuinely unanswerable)
- **Correct supporting physical PDF page numbers:** `[]`
- **Evidence:** Full-text search across all five PDFs returned `0` hits for `"llama 4"`, `"llama-4"`, `"graphql"`, and `"1,000 requests"` / `"1000 requests"`.
- **Corrections needed:** None.

#### `q032`
- **Source PDF filename:** None (`expected_papers: []`, `answerable: false`)
- **Original expected answer:** `null`
- **Validation status:** **VERIFIED** (genuinely unanswerable)
- **Correct supporting physical PDF page numbers:** `[]`
- **Evidence:** `s11334-026-00657-1.pdf` (p. 16, Sec. 5.7) explicitly confirms this metric was never measured: *"A further conclusion validity limitation was that we did not measure time-to-diagnosis or the time spent performing RCA with versus without the pipeline."* No time-saved figures appear in any of the five PDFs.
- **Corrections needed:** None.

#### `q033`
- **Source PDF filename:** None (`expected_papers: []`, `answerable: false`)
- **Original expected answer:** `null`
- **Validation status:** **VERIFIED** (genuinely unanswerable)
- **Correct supporting physical PDF page numbers:** `[]`
- **Evidence:** Full-text search across all five PDFs returned `0` hits for `"devin"`, `"cursor"`, `"pass@5"`, and `"multilingual c++"`. (`BLEU-4` appears only in `jcp-06-00153.pdf` pp. 6, 12, not in `2506.08311v3.pdf`.)
- **Corrections needed:** None.

#### `q034`
- **Source PDF filename:** None (`expected_papers: []`, `answerable: false`)
- **Original expected answer:** `null`
- **Validation status:** **VERIFIED** (genuinely unanswerable)
- **Correct supporting physical PDF page numbers:** `[]`
- **Evidence:** Full-text search across all five PDFs returned `0` hits for `"grpc"`, `"token-refresh"`, and `"stripe"` (as an API; only `"striped"` chart bars appear in `2506.08311v3.pdf`). `OAuth2.0` is mentioned only once in `LIPIcs.ESEM.2026.20.pdf` p. 18 as unsupported, and not in `2512.08706v1.pdf` (RESTifAI).
- **Corrections needed:** None.

#### `q035`
- **Source PDF filename:** None (`expected_papers: []`, `answerable: false`)
- **Original expected answer:** `null`
- **Validation status:** **VERIFIED** (genuinely unanswerable)
- **Correct supporting physical PDF page numbers:** `[]`
- **Evidence:** Full-text search across all five PDFs returned `0` hits for `"bm25"`, `"chunk size"`, `"hybrid retrieval"`, and `"dense weighting"`.
- **Corrections needed:** None.

---

## Final Summary

| Validation Status | Count | Question IDs |
|---|---:|---|
| **VERIFIED** | **22** | `q001`–`q012`, `q025`–`q027`, `q029`–`q035` |
| **PARTIALLY VERIFIED** | **1** | `q028` (`"9 of 15 logs"` should be `"8 of 15 logs"` per Table 7, p. 12) |
| **INCORRECT** | **12** | `q013`–`q018` (`expected_papers` should be `["jcp-06-00153"]`, not `["LIPIcs.ESEM.2026.20"]`; `q018` also needs page `16`) and `q019`–`q024` (`expected_papers` should be `["LIPIcs.ESEM.2026.20"]`, not `["jcp-06-00153"]`; `q024` optionally adds page `13`) |
| **NOT FOUND** | **0** | — |
| **Total** | **35** | `q001`–`q035` |
