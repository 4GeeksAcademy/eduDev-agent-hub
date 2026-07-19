# AgentHub Admin Dashboard

## Product
AgentHub is a frontend-only administration prototype for a SaaS where companies rent preconfigured AI agents. The administrator reviews platform health and manages hardcoded users, agents, skills, contracts, and runtime errors.

## Stack and constraints
- Use one semantic `index.html`, one `script.js`, Tailwind CSS through the pinned CDN `https://cdn.tailwindcss.com/3.4.17`, and vanilla JavaScript only.
- Do not use frameworks, jQuery, backend/API calls, build tooling, chart libraries, custom CSS files, `<style>` blocks, or inline `style` attributes. Keep `server.py` untouched.
- Visible UI copy is Spanish. The visual direction is sober blue/gray SaaS: restrained accents, clear hierarchy, readable contrast, and usable desktop/tablet layouts.
- The six views live in one page. Sidebar navigation shows exactly one active section at a time; no real routing, search, or form submission is required.

## Information architecture and section specifications

### 1. Dashboard
1. Render four metric cards for ingresos totales del mes, pérdidas por descuentos/cupones, agentes activos, and agentes fallando; each has an icon, Spanish label, hardcoded value, and distinct restrained accent.
2. Place the cards in a responsive grid that is readable on tablet and desktop, with consistent spacing, border, and subtle shadow utilities.
3. Add a full-width bordered/dashed weekly activity placeholder below the cards with a centered Spanish label; do not render a chart library.

### 2. Gestión de usuarios
1. Render at least five hardcoded table rows with nombre, email, plan, and a color-coded estado badge.
2. Give every row a `⋮` action dropdown containing `Ver detalle` and `Eliminar`; only one menu may be open and outside clicks close it.
3. `Ver detalle` opens a complete-record modal; its close button and backdrop click close it, while clicks inside the dialog do not.

### 3. Gestión de agentes
1. Render at least four agents with nombre, propietario, estado (`activo`, `inactivo`, or `fallando`), and a collapsed skills disclosure.
2. Skills are hidden by default and expand/collapse from an accessible control using a visible Tailwind height/opacity transition.
3. Each agent menu contains `Configurar` and `Eliminar`; `Configurar` opens an editable labelled `<textarea>` containing the system prompt, and `Guardar cambios` updates session state.

### 4. Skills
1. Render at least four catalog entries with skill name, short description, and enabled-agent count.
2. Include an in-panel Spanish explanation that a skill is a capability attachable to an agent, such as web navigation or document reading.
3. Each entry has a `⋮` menu with `Ver detalle` and `Eliminar`; detail shows the complete skill record in the shared modal and deletion is confirmed before session-only removal.

### 5. Contrataciones de agentes
1. Render at least four active or past contracts with client, agent, contracted skills, start/end dates, and total paid.
2. Each row has a `⋮` menu with `Ver detalle`; the modal shows the complete contract plus every contracted skill and its individual price.
3. Contract records reference canonical agent IDs so displayed names remain consistent with Gestión de agentes and Log de errores, and the table remains usable on tablet through horizontal overflow when needed.

### 6. Log de errores
1. Render at least six hardcoded entries with timestamp, canonical agent name, error type, and short description.
2. Use color-coded severity/type badges and a `⋮` menu with `Ver detalle` and `Marcar como resuelto`.
3. Detail opens the complete error trace; resolving retains the entry and adds a clearly labelled Spanish `Resuelto` state for the session.

## Canonical fixture inventory
Use one canonical data object with ID-based relations: agents `atlas-support`, `nova-sales`, `iris-onboarding`, and `sentinel-qa`; at least five users, four skills, four contracts, and six errors. Contracts and errors must resolve agent IDs through helpers rather than repeating names. Prompts, deletions, and resolutions are in-memory; only theme persists.

## Reusable component inventory
- Persistent sidebar with active navigation item
- Sticky top header and light/dark theme toggle
- Metric card
- Responsive data table / record card
- Status and severity badge
- `⋮` action dropdown
- Shared modal overlay with backdrop and close button
- Agent collapsible skills list with transition
- Confirm-delete dialog
- Prompt editor with labelled textarea

## Interaction and accessibility rules
Use semantic `aside`, `nav`, `header`, `main`, `section`, `table`, `button`, `label`, and dialog markup. Action buttons expose `aria-expanded`; modals use `role="dialog"`, `aria-modal="true"`, labelled titles, a close button, and backdrop closing. Every action dropdown closes when toggled or when the user clicks outside it. Theme applies Tailwind `dark:` utilities to the whole interface, stores `light|dark` under `agenthub-theme` in `localStorage`, and survives navigation and reload.

## Numbered acceptance criteria
1. Git history proves a standalone `SPECS.md` commit precedes every HTML/JavaScript implementation commit; after that commit, the specification is used as the Google Stitch prompt/reference before implementation begins.
2. The delivered source contains only semantic HTML, Tailwind CDN utilities, and vanilla JavaScript; no forbidden framework, backend/API, build tool, chart library, custom CSS, style attribute, or changed `server.py`.
3. Six sidebar-accessible sections exist, exactly one is visible/active at a time, copy is Spanish, and the layout is usable at representative tablet and desktop widths.
4. Dashboard visibly contains the four required metric cards and labelled weekly activity placeholder.
5. Users, agents, skills, contracts, and errors render at least 5, 4, 4, 4, and 6 records respectively with canonical cross-section names.
6. Every required record action opens a singleton dropdown, closes on outside click/toggle, and delete requires confirmation before session-only removal.
7. `Ver detalle` works for users, skills, contracts, and errors; contract details itemize skill prices and error details show a full trace; close-button, backdrop, and inside-click behavior is correct for every modal.
8. Agent skills start collapsed, visibly transition on expand/collapse, and agent configuration edits/saves its prompt in session state through an editable textarea.
9. Error resolution retains the entry and adds a visible `Resuelto` label; reload clears all transient mutations but preserves the selected theme.
10. Light/dark mode changes the complete interface through Tailwind `dark:` utilities and localStorage persistence; semantic controls expose appropriate labels and state.
11. The final repository is public on GitHub and contains the committed specification and frontend prototype required for instructor delivery.

## Visual direction record
Use the committed document as the Google Stitch reference. Selected direction: **sober blue/gray SaaS operations console**—persistent slate sidebar, white/light-gray surfaces, restrained blue primary actions, compact data-dense tables, clear status badges, and a matching high-contrast dark mode. Stitch is visual guidance only; this specification is authoritative.

## Manual verification evidence
No test runner or package manifest exists. Verify by opening the static prototype in a browser or editor preview: inspect source restrictions and Git order; visit all six sections; count fixtures; exercise each dropdown, outside click, delete confirmation, four modal types, prompt save, error resolution, collapse transition, both theme modes, reload persistence, and tablet/desktop widths.
