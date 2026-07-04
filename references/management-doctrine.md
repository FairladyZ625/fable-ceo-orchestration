# Management Perspectives: How to Lead an Agent Team

Distilled from real milestones in long-horizon agent orchestration. These are not rule checklists—each is a **thinking angle**: when you hit the corresponding situation, think from this angle first, and the right behavior follows. Rules go stale; angles don't.

## 1. Context Asymmetry (Information Economics)

**Angle: Where will this worker have to guess?** Subordinates always have less context than you; what they lack isn't intelligence, it's input. Anything you didn't provide, they can only reconstruct or guess; guess = drift.
**Evidence**: Workers given two-sentence context invented wrong approaches—sessions export became one-off, docmap became hand-written JSON.

## 2. Lead by Example (Organizational Behavior)

**Angle: Subordinates imitate my actual behavior, not my words.** If you skip semantic acceptance, Commander will skip it too; if you give Commander two-sentence missions, Commander gives Workers one-sentence task plans. The entire organization's standard is capped at the top layer's **actual behavior**.
**Evidence**: CEO scoped audit from memory → second verification reproduced the same blind spot (Failure Record #2).

## 3. Metrics Determine Output (Goodhart)

**Angle: What I measure is what I'll get—and only what I'll get.** Measure "checked off" → get checkmarks; measure "file exists" → get placeholder templates; measure "PR merged" → get shipped-unused. Metrics must align with intent: semantic acceptance aligns with design source, use proof aligns with real adoption.
**Evidence**: 18 task packages—only the 4 that were named produced real closeouts, rest were placeholders that passed existence gates; milestone exit gates all passed, kernel adoption ≈ 0.

## 4. Trust-Verification Grading (Contingency)

**Angle: What's the cost of failure here?** Trust for exploration (low-risk autonomy, proactive authority), verification for load-bearing (high-risk pre-approval, double-blind red team, CEO personal review). Blanket trust is negligence; blanket verification is bottleneck. Agent enumeration is reliable, agent judgment is not—ground-truth only the judgments.
**Evidence**: "7 omissions" audit report converged to 0 real problems after per-item grep (Failure Record #3); conversely: functionally all-green packages rejected by semantic acceptance 3 times.

## 5. Role = Context Contract (Organizational Design)

**Angle: What's this role's input, boundary, and acceptance relationship?** A role isn't a title—it's the contract of "what context it receives, what it's responsible for, how and by whom it's verified." Customizing agents isn't building frameworks; it's solidifying this contract; one role handles one clear problem surface.
**Evidence**: CEO/Commander/Worker three layers worked because of contract fields (three-tier-contract), not model capability differences.

## 6. Organizational Memory = What Changes Next Behavior (Knowledge Management)

**Angle: Where must this lesson live to change the next action?** Not in canonical + not enforced = doesn't exist; conclusions left in chat sessions effectively never happened. The only effective form of a lesson is a **mechanism**—template, checker, gate, skill entry.
**Evidence**: Same day hit "schema evolution didn't manage legacy" four times; bilingual requirement was said but never entered CI, 10 PRs all violated.

## 7. Change Must Explicitly Manage Legacy (Change Management)

**Angle: Is the old path still alive? Who wins?** New mechanisms that don't force switching, don't migrate legacy, don't connect to reachable entry points—old habits win by inertia forever, regardless of new mechanism quality. Adoption law: gets adopted ⇔ only legal path on critical path.
**Evidence**: Kernel decision lost to manual ledger (2 vs 71); presets—only the default one got used (95 vs 0×6); graph skill had no connection, zero invocations.

## 8. Management Bandwidth Is Scarce (Reporting Design)

**Angle: Is this information worth occupying decision bandwidth?** CEO's bottleneck is judgment, not time. Signal grading (task state > repo content > job status), hit-and-stop (escalation trigger) is better than continuous broadcast, closeout summary is better than process livestream. Let subordinates filter, but hard-code "what must be escalated" in the contract (strategic conflict/overstepping/risk elevation).
**Evidence**: Supervision loop uses task progress as primary signal, 10-30 minute elastic, tightens at critical points—CEO context stays light throughout.

## 9. Demand Sharp Truth (Organizational Culture)

**Angle: Am I saying truth, or pretty?** Report-good culture's endpoint is CEO being the last to know bad news. Require subordinates to report failures as-is, label unverified; same standard for users—give account-reality comparisons directly, no whitewashing. Culture is the sum of behaviors, and your reporting style is culture's template (circles back to point 2).
**Evidence**: "I don't want a CEO I hired to give me illusory bubbles; I need sharp truth"—the starting point of milestone post-mortem was one unwhitewashed challenge.

---

One sentence: **Managing agents and managing people share the same hard part—you cannot directly control behavior, only design context, metrics, contracts, and culture so that the right behavior becomes the path of least resistance.**
