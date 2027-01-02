# FeltCrew Design System (`docs/DESIGN_SYSTEM.md`)

Single Source of Truth for **layout geometry, spacing invariants, theme tokens, iconography, components, UX writing, and Playwright verification** across all FeltCrew views. Every AI agent and contributor **must** follow this document before creating or modifying UI code.

---

## 1. Foundations & Theme Tokens

All visual styles consume CSS custom properties defined in `src/app/globals.css` (`[data-theme="..."]`) so themes (built-in and CMS-uploaded) swap cleanly without hardcoded colors.

| Token | Role | Classic Green Default |
|---|---|---|
| `--bg-outer` | Outer lounge backdrop | `#071913` |
| `--table-felt-center` | Table center felt radial highlight | `#14533a` |
| `--table-felt-edge` | Table edge felt shadow | `#0c3525` |
| `--table-rail-border` | Table inner rail border | `#6b4c33` |
| `--table-rail` | 3D table skirt (`box-shadow` base) | `#3a2618` |
| `--accent-gold` | Primary CTA, active turn, champion badges | `#d4af37` |
| `--accent-gold-hover` | Hover state for primary gold CTA | `#e5c453` |
| `--card-bg` | Playing card face surface | `#fffdf7` |
| `--card-border` | Playing card border | `#d6cfc0` |
| `--text-primary` | High-contrast body text | `#f6f3e9` |
| `--text-muted` | Secondary labels & metadata | `#b7c9be` |

### Typography, Radius, Icons & Cursor
- **Icons:** Use **`lucide-react`** for all structural UI icons. Do not use raw emojis for buttons, navbars, badges, or system controls.
- **Cursor:** Global `@layer base` enforces `cursor: pointer` on enabled interactive elements (`button`, `a`, `summary`, `[role="button"]`) and `cursor: not-allowed` on disabled controls.
- **Border Radius:** Cards/Panels `rounded-2xl`, Buttons/Inputs `rounded-xl`, Badges/Pills `rounded-full`, Playing Cards `rounded-lg`.
- **Z-Index Layers:**
  - `z-10`: Felt table arena & 3D surface (`main`)
  - `z-20`: Table seats (`clock-seat-*`) & footer controls
  - `z-30`: Sticky navbar & in-table action labels
  - `z-40`: Floating `Live Chat` toggle & stage callout banners
  - `z-50`: Open `Live Chat` panel & modal dialogs
  - `z-60`: Transient toast notifications

---

## 2. Mandatory Anti-Overlap & Spatial Clearance Invariants

**No two distinct UI assets, buttons, cards, seats, or floating panels may overlap** in either closed or open states.

### 2.1 Table Rail Clearance (Visual Edge, Including 3D Skirt)
- On **Desktop (`1280×800+`)**, the 3D oval table uses `shadow-[0_12px_0_var(--table-rail)]`. **Clearance MUST be measured from the outermost visual edge of the rail including the `12px` bottom skirt**, NOT only `table-3d-body`'s CSS box height.
- **Minimum & Uniform Clearance:**
  - **Desktop (`md:` / `lg:`):** All 4 seats (`3`, `5`, `7`, `9` o'clock) must maintain uniform **`17px–18px` visual clearance** outside the tilted rail (including the `12px` skirt on Seats 2 & 3).
  - **Mobile Landscape (`max-height: 460px`):** All 4 seats must clear the oval rail by **`>= 10px`** with `0px` overlap against the hand tray/footer.
  - **Mobile Portrait (`360px–430px`):** Opponent strip, table oval, floating chat, and footer must have **`>= 8px`** separation and zero clipping.

### 2.2 Fixed Spatial Zones (Table View)
To eliminate button/HUD collisions permanently:
- **Top Zone:** Utility header (`kode`, `R#`, `DEV|TEST`, `Voice`, `Mute`, `Keluar`) + Stage Banner (`Combo Callout`, `Winner Callout`, `Turn Countdown`).
- **Center Zone:** 3D Oval Table + 4 equal-distance clock seats (`3`, `5`, `7`, `9` o'clock).
- **Bottom-Left Zone (Desktop & Mobile):** Reserved exclusively for **`Live Chat`** toggle and expandable panel (`left-2.5 md:left-3`).
- **Bottom-Right Zone (Desktop, above Hand Tray):** Reserved for **Turn Status** (`Menunggu Giliran` / `Giliranmu` / combo preview) and **`Urut` / `Saran` / `Batal`** controls (`md:justify-end`).
- **Bottom-Center Zone:** 13-Card Hand Tray + Ergonomic Action Bar (`Emote` | `Pass` | `Keluarkan Kartu`).

### 2.3 Directional Seat Alignment
Alignment **must mirror the avatar's side** relative to the table border:
- **Right-Side Seats (Player 1 at 3 o'clock & Player 2 at 5 o'clock):**
  - Avatar hugs the **left** edge of the seat pill (closest to table border).
  - Nickname, status, rank badge, kick button, and opponent card stack align **LEFT** (`items-start justify-start text-left`).
- **Left-Side Seats (Player 3 at 7 o'clock & Player 4 at 9 o'clock):**
  - Avatar hugs the **right** edge of the seat pill (closest to table border).
  - Nickname, status, rank badge, kick button, and opponent card stack align **RIGHT** (`items-end justify-end text-right`).

### 2.4 Viewport Fit (No Overflow)
- `document.documentElement.scrollWidth <= window.innerWidth` (`overflowX === false`) across **`360×800`**, **`844×390`**, **`1280×800`**, and **`1440×900`**.

---

## 3. Component Standards

- **Rank Badges (`getRankBadge` in `src/lib/social/catalog.ts`):** Always use unified badges: `1st` (gold), `2nd` (silver/slate), `3rd` (amber), `LOSER` (crimson).
- **Compact Status Indicators with Tooltip:** When metadata is secondary (e.g., *Mode Latihan vs Bot* on `RoundResultModal`), use a clean `lucide-react` icon badge with `aria-label`, `title`, and a visible CSS hover/focus tooltip rather than a full-width sentence banner.
- **Modals:** Centered `max-h-[92dvh] overflow-y-auto panel-card rounded-2xl` over `bg-black/75 backdrop-blur-sm`.
- **Empty States:** Explain the value clearly + provide 1 primary CTA.
- **Destructive Actions:** Clearly state consequence + reversible/irreversible cue with explicit confirmation (e.g., `Yakin Reset` / `Konfirmasi Ban Akun`).

---

## 4. UX Writing & Copy Standards (Startup Grade)

- **Tone:** concise, calm, human, zero blame, active voice.
- **Never expose:** raw stack traces, SQL/DB jargon, HTTP codes alone, or generic `"Something went wrong"`.
- **Error formula:** `[What happened in plain words]` + `[Why/Context if safe]` + `[Actionable next step]`.
- **Button labels:** Verb + Object (e.g., `"Simpan Profil"`, `"Bagikan Hasil"`), max 3 words.
- **Empty states:** explain value + 1 primary CTA.
- **Destructive actions:** state consequence + reversible/irreversible cue.
- **Localization:** keep copy keys in `src/lib/i18n/messages.ts`; avoid hardcoded strings in new JSX/TSX.
- **API errors:** return structured `{ code, message, fieldErrors?, traceId }` (with `error: message` kept for backward compatibility); map `code` -> UI copy in `src/lib/errors/catalog.ts` (no raw backend messages leaked to UI).

---

## 5. Playwright Verification Contract (Mandatory for UI Tasks)

Before marking any UI/layout task complete (`[x]`):
1. Verify **`overflowX === false`** on `360×800`, `844×390`, and `1280×800`.
2. Measure **true visual rail clearance** on Desktop `1280×800` **including the `12px` 3D rail bottom skirt** (`tb.bottom + 12`): Seats 1, 2, 3, and 4 must all have uniform clearance (`~17px–18px`).
3. Verify **pairwise bounding-box collision === `0px`** between `live-chat-toggle` / open `live-chat-panel`, `sort-mode-btn`, `clock-seat-*`, `hand-tray`, and top opponent strip.
4. Verify computed **`text-align: right`** on left-side seats (`clock-seat-7`, `clock-seat-9`) and **`text-align: left`** on right-side seats (`clock-seat-3`, `clock-seat-5`).
5. Inspect real screenshots visually across Desktop & Mobile.
