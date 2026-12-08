# Mdez Product Requirements Document (PRD)

## Product Overview
Mdez (Markdown Easy Reader) is a local-first, browser-based markdown workspace for writers, developers, students, and note-heavy creators who prioritize privacy and speed. It opens directly into a quiet pastel library for organizing, writing, and reading without accounts, cloud sync, or backend storage.

## Target Users
- **Writers & Bloggers:** Crafting drafts in a focused, beautiful environment.
- **Developers:** Quick documentation and README editing with a technical yet playful polish.
- **Students & Creators:** Note-taking and organizing personal knowledge bases locally.

## Product Purpose
To provide a friction-free markdown experience where users can organize, edit, and preview content immediately upon opening the app. Data is persisted securely in the browser's IndexedDB. Success means users can open the app and immediately organize, edit, preview, and export markdown while trusting that their content stays in-browser. Public GitHub repositories will provide an optional one-way import source without becoming Mdez cloud storage.

## Core Features
- **Local-First Persistence:** Automatic saving to browser storage via IndexedDB; no accounts or cloud sync required.
- **Library Management:** Nested books with Markdown pages, paste import, and file import support.
- **Library Retrieval:** Workspace-wide page/body/book search, Recent and Unsorted views, personal per-workspace bookmarks, and a last-opened resume card.
- **Public GitHub Import:** Preview and import the default branch of a public Markdown repository as a book, then refresh it manually. GitHub remains the source of truth, and refresh replaces local edits inside that imported book while preserving unrelated local content.
- **Optional Sharing:** Key groups copy a local library into an explicitly joined shared workspace, while Quick Share creates creator-managed, view-only page snapshots. Personal bookmark and resume metadata stays browser-local and never changes shared document revisions.
- **Workspace Modes:**
    - **Shelf:** Central library organization with books, pages, bookmarks, and contextual export.
    - **Edit:** Focused writing console with CodeMirror and syntax highlighting.
    - **Read:** High-readability preview with adjustable text size and a draggable reading-width handle on tablet and desktop.
    - **Split:** Simultaneous editing and reading with an adjustable separator and the same preview text-size controls. Text size, Read width, and Split position are saved independently across pages in the current browser, with a Reset action.
- **Embedded diagrams:** Fenced `mermaid` blocks render in Read, Split preview, and Quick Share. Readers can view and copy the source, including when a diagram fails to render.
- **Export & Portability:** Export a page as `.md` or an open book as a partial `.zip`, and create a versioned full-library backup for complete Local Library recovery. Restore must validate and preview an archive before an atomic, additive import, preserve bookmarks, and never include or modify Key Groups, Shared Links, management tokens, or other secrets.

## Brand Personality
**Playful, Precise, Calm.**
The product feels like a polished writing library: friendly enough to invite exploration, but restrained and readable enough for long Markdown sessions.

## Design Principles
1. **Keep the workspace first:** Every visual choice must support importing, organizing, editing, reading, and exporting markdown.
2. **Let personality live in the frame:** Use berry, lavender, mint, book motifs, and a small mascot around calmer editor and reader surfaces.
3. **Make local trust visible:** Autosave, export, and storage feedback should be textual, clear, and recoverable.
4. **Favor familiar controls:** Standard buttons, inputs, tabs, and icons should remain recognizable, consistent, and keyboard accessible.
5. **Protect reading comfort:** Long markdown content needs contrast, width control, and stable layout over decorative intensity.

## Accessibility & Inclusion
- A single header button switches directly between Light and Dark without a menu. Follow the device appearance until the first choice, then persist the viewer's preference across workspaces and public Quick Share pages. The dark palette uses midnight blue surfaces, lavender/cyan accents, and muted pastel covers.
- Target WCAG AA contrast for text and controls.
- Visible keyboard focus and semantic landmarks.
- Labeled icon buttons and clear text status for state changes (save/import/export).
- Mobile controls that do not depend on hover.
- Brief, state-driven motion with reduced-motion support.

## Current Delivery Priorities
1. Preserve the verified library redesign across local libraries, key groups, Quick Share, and GitHub-backed books.
2. Keep search, bookmarks, resume history, drafts, and exports predictable across workspace and view changes.
3. Maintain the responsive and accessibility gates before any separate deployment decision.

## Deferred Scope
- Private GitHub repositories and GitHub authentication.
- Background or two-way GitHub synchronization.
- Branch, tag, commit, and repository-subfolder selection.
- Obsidian attachments, plugins, configuration, wikilink conversion, and embed conversion.
- User accounts, general-purpose backend document storage, and real-time collaborative editing.

## Anti-References
- No sterile corporate productivity UI or generic SaaS dashboards.
- No beige editorial stationery or heavy developer-tool darkness with no warmth.
- No decorative effects that make editing or reading harder.
- No neon halos, scanlines, dark arcade panels, or novelty controls.
- No marketing landing-page patterns; the app opens directly into the workspace.
