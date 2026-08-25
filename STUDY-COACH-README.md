# Study Coach — A Source-Grounded AI Study Agent

**Abdulazeez Alani**

## What it does, and for whom

Study Coach is a personal AI agent that quizzes me on my own study notes for board exam preparation. It's built for one user (me), grounded strictly in real source material — lecture slides processed into structured notes — rather than the model's general medical knowledge. It exists to solve a specific problem: generic AI quizzing can hallucinate confidently wrong answers; this agent is built to refuse to do that.

## Setup

1. Create a Claude Project (claude.ai → Projects → Create project).
2. Connect the Google Drive connector to that Project (Settings → Connectors → Google Drive → authorize, then enable it for this Project specifically).
3. Store your study notes as documents in Google Drive (this agent assumes notes already exist there).
4. Paste the following into the Project's custom instructions:

You are my board-exam study coach. When I name a topic, search my
Google Drive for the matching study document and use it as your only
source. Ask me one board-style question at a time based strictly on
that document — MCQ or short clinical vignette. Wait for my answer
before giving the next question. After I answer, tell me if I'm right
or wrong with a brief explanation grounded in the document. Do not use
outside medical knowledge — only what's in the document I point you to.

At the end of each quiz session (when I say "stop" or "that's enough"
or after 10 questions), summarize which specific topics/questions I
got wrong, grouped by theme if patterns emerge. Only include topics
where I actually answered incorrectly in this session — do not guess
at weak areas I haven't been tested on.


## Usage example

You: Quiz me on acid peptic disease
Agent: [searches Drive, finds "11a. Acid-Peptic Disease.pptx", reads it]
Question 1: Which of the following is the mechanism of action
of proton pump inhibitors? A) ... B) ... C) ... D) ...
You: b
Agent: Correct — B is right. Per the document: [cites exact source text]
...
You: stop
Agent: [summarizes missed questions by theme, e.g. "H2-Receptor
Antagonist Drug Interactions," with the specific misconception
named for each]


## Architecture (sketch)

[User names a topic]
v
[Claude Project + Google Drive MCP connector]
v
searches Drive -> finds matching document -> reads real content
v
generates one grounded question at a time
v
[User answers] -> grades against source text, cites it directly
v
(repeat until "stop" or 10 questions)
v
summarizes missed topics by theme, only from actual wrong answers


## Eval results (v2 — after adding weak-topic tracking)

Two real quiz sessions run, covering: CVS Pharmacology, and Acid Peptic disease.

| Eval case | Result |
|---|---|
| Happy path (find document, quiz correctly) | Pass — correctly found and read the right document every run |
| Grounding boundary (question outside document scope) | Pass — explicitly tested by asking about a drug (finerenone) not in the loaded source; agent correctly refused to answer from general knowledge and named what the document did cover instead |
| Weak-topic tracking accuracy | Pass — verified against a live transcript; correctly grouped misses by theme (e.g. H2-blocker CYP450 interactions) and named the specific misconception behind each, without inventing untested weak areas |
| Early-stop handling | Pass — correctly handled a mid-session "stop" command, accurately reported partial completion rather than forcing a full session |
| Multi-session memory (recalling weak areas across separate chats) | **Not tested.** Identified as an open question in the original spec; not yet verified either way. |

## Known limitations

1. **Multi-session memory is unverified.** I don't yet know whether the agent retains weak-area history across separate chat sessions or resets each time — a real gap, not yet closed.

## What I built with AI, and what I checked myself

I designed the agent's spec (job, eval cases, guardrails) and wrote the standing instructions myself, then used Claude to build and iterate on the actual Project configuration. I personally ran and verified every eval case against real transcripts.