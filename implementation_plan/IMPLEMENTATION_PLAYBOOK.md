# IMPLEMENTATION_PLAYBOOK.md — INFORSA STORE

Operating manual for an agent who builds **one** phase of this prototype. Scope of the session is the id Aris names, from `IMPLEMENTATION_PHASES.md`. Architecture is `ARCHITECTURE.md`. Visual contract is `DESIGN.md` (the copy in `implementation_plan/` is the same text). Words are `COPY_GUIDE.md`. Screen behavior is `microplans/`.

Do not create a second guide. Update this file, the phase status, or the one handoff note.

Host, checked 4 Dec 2026: Windows 11, PowerShell, Node `v24.12.0`, npm `11.6.2`, Python `3.13.11`. `psql` is not on `PATH`. Workspace root is `d:\Kuliah\asah_dicoding`. The app root is `d:\Kuliah\asah_dicoding\CAPSTONE_PROJECT\inforsa_store\`. The Impeccable working directory is `d:\Kuliah\asah_dicoding\CAPSTONE_PROJECT`, because the parent folder is not a monorepo.

## 1. Before writing code

1. Read `CONCEPT.md`, then the phase block, then `ARCHITECTURE.md` sections the phase touches.
2. If the phase touches a screen, read `DESIGN.md` and the microplans the phase is allowed to touch. Do not open the ones it must not.
3. Read `COPY_GUIDE.md` before typing a Bahasa Indonesia string. Copy the sentence. Do not rephrase an error.
4. Read the latest `inforsa_store/handoff/HANDOFF.md` if it exists.
5. Confirm `node -v` and `python --version`. If the phase needs PostgreSQL and the server is not installed, mark the phase `blocked` and tell Aris. Do not install it yourself and do not switch to MySQL, SQLite, or Flask.
6. Symbol preflight, before a whole-file Read of code. `GetDynamicTools` on `user-serena` only when that schema is not already in the session. `initial_instructions` once if you have no session id, then `activate_project` for `d:\Kuliah\asah_dicoding\CAPSTONE_PROJECT`. Use `get_symbols_overview` or `find_symbol` on the files this phase will change. Then `GetDynamicTools` on `user-codegraph` and use its query tools when they are listed. If that namespace says the workspace is not indexed, tell Aris. Do not run `codegraph init` unless he asks. Do not use the browser to find code.

`reference_docs/` is a slide deck from another project. Do not copy its stack, its glass recipe, or its export pipeline. `implementation_plan/VISUAL_HUNT.md` is archived and wrong about the logo. Do not follow it. The kanban note, if a phase needs the board’s structure, is `implementation_plan/uiux-references/kanban4.md`. Take the board, the drag, and the side panel. Do not copy story points, avatars, or an activity feed.

## 2. Skill matrix

Read the skill in the same session you use it. Do not work from memory of an older version.

| Skill | Path | When | When not |
|---|---|---|---|
| Ponytail | `C:\Users\LENOVO\.cursor\skills\ponytail\SKILL.md` | Any change that becomes code, a dependency, a folder, or a refactor. Climb the ladder and stop at the first rung that holds. | A phase that only edits `PANDUAN.md` or the PIC note and adds no folder and no package. |
| Impeccable 4.13.1 | `C:\Users\LENOVO\.cursor\skills\impeccable\SKILL.md` | Any change a person sees: layout, color, type, motion, components, empty / error / loading, on-screen copy. | Schema, seed, or an API phase with no screen. Do not load it to invent a visual world other than the one in `DESIGN.md`. |
| Karpathy guidelines | `C:\Users\LENOVO\.agents\skills\karpathy-guidelines\SKILL.md` | The phase touches more than one file. Surface assumptions, keep the diff surgical, use the phase’s failing check as the goal. | A one-file typo that the phase check still covers. |
| Browser | MCP `cursor-ide-browser` | Never, unless Aris says "open the browser" in that message. | Every phase. A click path is written for him under Not checked. |
| Context7 | MCP `user-context7` | The phase depends on a current library API: React, Vite, Express, `pg`, FastAPI. `resolve-library-id`, then `query-docs`. | Copy, tokens, or SQL that `ARCHITECTURE.md` already states. Do not browse the web to imitate a docs site when Context7 can answer. |
| Serena | MCP `user-serena` | Symbol preflight in §1. `activate_project`, then `get_symbols_overview` / `find_symbol`. | A phase that edits no source file. |
| Codegraph | MCP `user-codegraph` | After Serena, when the namespace lists query tools. Query the symbols this phase will edit. | The namespace says the workspace is not indexed. Tell Aris. Do not init unless he asks. |

Impeccable, when it is in play:

- Run `C:\Users\LENOVO\.cursor\skills\impeccable\scripts\impeccable.cmd context` with the working directory at `d:\Kuliah\asah_dicoding\CAPSTONE_PROJECT`. Do not pass `--target` from `asah_dicoding`. That parent does not see `PRODUCT.md`.
- Mark colors stay `#F1CC01` and `#444BA3`, and they are not component fills. The rest of the palette, the type, and the material are `DESIGN.md`. The mark on a dark theme is passed to the metallic logo as `/assets/instore_dark.svg`. The mark on a light theme is `/assets/instore_light.svg`, with the light treatment. Do not load the mark from `active_docs`. Do not inline the SVG. Do not run `palette.mjs` to replace the colors. Do not compact `DESIGN.md` unless Aris agrees.
- App screens are Operate. The visual world is the glass-and-metal system in `DESIGN.md`: Schibsted Grotesk, JetBrains Mono for the order code and prices, liquid glass on bone, liquid metal on graphite, one specular primary, the metallic logo, and the home aurora. Do not open another visual world. Do not restore IBM Plex, Zilla Slab, Archivo, the 72px logo, theme-colored lane plates, offset shadows, or a drawing per catalog row.
- `PRODUCT.md` still has a `## Register` heading. Nothing in Impeccable 4.13.1 reads it. Do not let that heading choose a brand-versus-product split.
- If context prints a stale-setup notice, do not rewrite `PRODUCT.md` or `DESIGN.md` inside a build phase unless Aris asks.

Forbidden in this matrix:

- Installing or enabling an MCP server, including `npx -y @modelcontextprotocol/server-*`.
- Reading `.env` or any file that holds a password, a key, or the admin password.
- Calling `cursor-ide-browser`, a snapshot, a screenshot, CDP, `impeccable shot`, or `impeccable motion-capture`. Aris turned this off on 4 Dec 2026. A click path in a phase prompt does not override it.
- Calling the model from the browser.
- Copying React Bits story points, avatars, or a comment thread onto the board.
- Treating `VISUAL_HUNT.md` as current.
- Stacking another process pack on top of this playbook (Compound Engineering, superpowers, or pstack). Ponytail plus Impeccable plus the phase check is the whole method.
- After Effects, Liquid Glass, or a slide-export pipeline. Those belonged to a different project.

## 3. Gates

A phase is not done because it looks fine.

1. The phase’s **Done when** command or click path has been run, and it failed before the fix and passed after, or it passed on the first honest run. Record the command and the exit.
2. Do not open the browser. Verify with `node` or `curl` against the API. Write the phase's click path in the handoff under Not checked, including the width it names. That line overrides any "navigate, lock, snapshot" step in a phase prompt.
3. More than one code file: state the assumption you shipped and the check that would fail if it is wrong.
4. A new package that is not in `ARCHITECTURE.md` is a failed gate. Stop and say which ladder rung already did the job.
5. Do not commit, push, or open a PR unless Aris asks in that session.
6. Do not upload to the Asah or Dicoding portal.

Ponytail ceilings that are already accepted, so a later session does not “fix” them with a new service:

- Admin sessions live in the Express process. A restart logs out. No Redis.
- Search, filter, and summary run on the admin list in the browser. No extra endpoints.
- No ORM, no React Router, no Tailwind, no component library.

## 4. One phase

```text
1. Aris names one id. If he names two, do the first and stop.
2. Preflight above.
3. Build only that phase’s in-scope list.
4. Run that phase’s check.
5. Do not open the browser. Leave the click path in the handoff.
6. Overwrite the handoff. Set the phase status. Stop. The next id is a new chat. Do not keep going in this one.
```

Start commands, once those processes exist:

```text
web:  npm run dev          in inforsa_store/web     → http://localhost:5173
api:  node src/server.js   in inforsa_store/api     → http://127.0.0.1:3001
chat: python -m uvicorn main:app --host 127.0.0.1 --port 8000
      in inforsa_store/chat
```

`ADMIN_PASSWORD` and `DATABASE_URL` come from the shell for the seed, not from a committed file. Model variables may be absent. The order must still save.

## 5. Handoff

One file: `inforsa_store/handoff/HANDOFF.md`. Overwrite it. Do not add a dated twin.

```text
Phase:
Built:
How to run:
Checked:        (command or click path, and what it printed)
Not checked:
Next phase id:
```

`README.md` keeps the run commands. `PANDUAN.md` appears only in P15, for the student and the staff member, not for the agent. Test results and PIC notes go in `inforsa_store/CATATAN_UJI.md`, one file. That file is a record, not a second playbook.
