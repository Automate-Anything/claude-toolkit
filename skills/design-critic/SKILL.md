---
name: design-critic
description: The owner's design critic. A separate, read-only agent that challenges the implementer until a product's screens look excellent and unmistakably its own, every button works, and no text leaves its frame at any of five sizes (1920, 1366, 768, 390, 320). It reviews, measures and taps everything itself; you fix; it re-reviews until it passes. Works in any repository on this PC. Use when the owner says "send the critic", "run the design critic", "the critic prompt", "make it look really good / not like an AI website", "check every button", "nothing should overflow at any size", or when you finish building or redesigning anything a user sees.
---

# Design critic

A second agent, with fresh eyes and no stake in your work, reviews what you built. It never edits
code. It reports; you fix every line; it re-checks. This is how the first critic run found serious
problems that loading pages and running scripts had missed (menus that would not close, a player
that ignored taps, buttons hidden behind other layers).

If the owner asks for **"the critic prompt"**, print `CRITIC-PROMPT.md` (this folder) exactly, in one
code block, and `REREVIEW-PROMPT.md` after it if they want the follow-up too. Never rewrite them from
memory.

## Files

| File | What it is |
|---|---|
| `CRITIC-PROMPT.md` | The first-round brief. Fill every `{{...}}` for this product, delete the brackets |
| `REREVIEW-PROMPT.md` | The message for round 2, 3, ... sent to the SAME critic |
| `lenses/apple-hig-review/METHOD.md` + `references/hig/*.md` | Design-review method on Apple's guidelines (MIT, github.com/dickwu/apple-design-skill) |
| `lenses/apple-motion-for-web.md` | Apple's feel and motion, translated for the web (an "apple-design" skill from WWDC talks; author not recorded) |
| `tools/overflow-check.js` | Paste into a page (evaluate_script or Playwright). Lists sideways scrolling, elements off screen, clipped text, overflowing text. Set `window.__W = <width>` first when emulating |

## How to run it

1. **Have the app running locally** (all its dev servers) and a throwaway test account. Put its sign-in
   in a JSON file (`{"email": ..., "password": ...}`) under `%TEMP%` and give the critic only the
   path. Never put a password in a prompt.
2. **Fill `CRITIC-PROMPT.md` from the repository, not from memory.** Replace `{{SKILL_DIR}}` with the
   absolute path of this skill's folder (wherever it is installed, for example
   `C:\Users\<you>\.claude\skills\design-critic` or `<repo>\.claude\skills\design-critic`). Then fill
   the product and audience (README,
   CLAUDE.md, design docs), the brand as it is in the code (colors with hex, fonts, logo, the file with
   the tokens), every page and what to try on it, what is expected to be off, the one thing it may
   delete (or nothing), the code paths. Keep the owner's brief and the "How to look" section as they
   are.
3. **Do not hand the critic your opinions.** No "I suspect the look is a template", no "I think it's
   done". Give it the product and the code and let it judge. (The first run was told the owner's
   colors were a template; it agreed, proposed a new look, and the brand changed without the
   owner being asked. Never again.)
4. **Launch it** with the Agent tool: `subagent_type: "general-purpose"`, a fresh agent (not a fork),
   description "Adversarial UI design critic", the filled prompt. It runs in the background; keep
   working or wait for its report. Write down its agent id: re-reviews go to the same agent.
5. **Act on the report.** Fix every bug and craft finding, then verify each fix yourself (screenshots
   at the five sizes, `tools/overflow-check.js`, tapping the thing). **Ask the owner first, one
   question at a time,** about anything that is theirs to decide: brand look (colors, fonts, logo),
   pricing, legal or policy wording, removing a feature. List those as "waiting for you".
6. **Re-review**: SendMessage to the critic's agent id with `REREVIEW-PROMPT.md` filled in (what you
   changed, what you left for the owner). Repeat until it says it passes at all five sizes. After
   four rounds that still fail, stop and show the owner what is left.
7. **Tell the owner in plain words**: the verdict, what was fixed, what waits for them, and anything
   the critic did by mistake (it must disclose that at the top of its report; pass it on).

## Not a web page?

Keep the prompt, replace "How to look" with how to see the real thing: an Android app on a real test phone (the
`android-phone-bridge` or `android-device-bridge` skill, whichever is installed), a desktop app by screenshots of the running window, a
staging or live site in the shared real Chrome (the `browser-verification` skill, never a fresh
automated browser for outside sites). The five sizes become the screen sizes that product really runs
on.

## Where it lives

The source is the shared toolkit, `Automate-Anything/claude-toolkit`, at `skills/design-critic/`
(installed with the `install-toolkit` skill). A backup copy is also in `Automate-Anything/yiddish` at
`tools/design-critic-skill/`. When you change this skill, update both and commit them in the same
piece of work.
