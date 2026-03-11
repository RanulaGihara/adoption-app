# Sitecore AI -- Analytics Data Seeder

A configuration wizard for generating realistic synthetic analytics data and seeding it into a Sitecore AI / CDP instance. Built as a Sitecore Marketplace app using the Blok design system.

---

## What this does

The seeder creates believable analytics traffic -- visitors, sessions, pageviews, conversions, and CDP events -- so you can demonstrate Sitecore AI features (audiences, personalization, experiments) without waiting for organic data to accumulate. You configure the shape of the data through a 5-step wizard, then the app generates it in two phases:

**Phase 1 -- Graph numbers.** A time grid is created for your chosen window (e.g., the last 6 hours at 1-minute tick intervals). For each tick, the generator produces aggregate counts: views, adds-to-cart, checkouts, form submits, split by segment (customer vs. guest) and shaped by hour-of-day distribution curves.

**Phase 2 -- CDP events.** The aggregate counts from Phase 1 are expanded into concrete CDP event payloads (`VIEW`, `IDENTITY`, `ADD`, `ORDER_CHECKOUT`, `FORM_SUBMIT`, etc.) and dispatched to the Sitecore CDP stream endpoint. Each event is stamped with a run ID and installation ID so seeded data can be identified and cleared later.

---

## Wizard steps

### Step 1: Traffic Baseline

Set the overall scale and geography of the synthetic traffic.

| Control | What it does |
|---|---|
| Traffic tier | Small (3k--7.5k sessions/day), Medium (20k--50k), or Large (120k--300k) |
| Sessions/day slider | Fine-tune within the selected tier's range |
| Geo regions | Toggle one or more regions (North America, Europe, Asia Pacific, Latin America, Middle East & Africa) |

### Step 2: Business Model

Choose the audience archetype, which sets sensible defaults for traffic patterns and conversion behavior.

| Model | Defaults |
|---|---|
| B2C / E-Commerce | 70% mobile, +25% peak boost, 3--6 pageviews/session, 1.5--3% CVR |
| B2B / Lead Gen | 42% mobile, +35% peak boost, 2--4 pageviews/session, 0.3--1.2% CVR |
| Hybrid | 55% mobile, +20% peak boost, 3--5 pageviews/session, 0.8--2% CVR |

All values are adjustable via sliders after selection.

### Step 3: Industry Preset

Select an industry vertical to apply recommended defaults for device mix, peak hours, session duration, conversion types, and baseline CVR.

- **Retail / CPG** -- Purchase-oriented, 70% mobile, evening peak, 1.8--2.8% CVR
- **Travel & Leisure** -- Booking-oriented, 60% mobile, evening peak, 1.2--2.0% CVR
- **Commercial Banking** -- Form-submit (MQL) focused, 55% desktop, business hours, 0.4--1.0% CVR
- **Healthcare** -- Appointment request, 65% mobile, morning + evening peaks, 0.8--1.5% CVR

A session distribution chart shows the hourly multiplier curve (night 0.3x through evening peak 1.3x).

### Step 4: Scenario

Choose a predefined analytics narrative that shapes the Phase 1 multipliers and determines which CDP event types Phase 2 will emit.

**High Intent / Low Conversion.** Users are highly engaged (2.5x views/session, 1.7x return rate, 2x time-on-page, 2x add-to-cart) but failing to convert (0.4x checkout success). Tells the "cart abandonment" story. Emits `VIEW`, `IDENTITY`, `ADD`, `ORDER_CHECKOUT`.

**Segment is Growing / Missed Opportunities.** An emerging audience with growing reach and decent engagement, but low conversion (0.4x checkout, 0.5x form conversion). Tells the "new region opportunity" story. Emits `VIEW`, `IDENTITY`, `ADD`, `ORDER_CHECKOUT`.

**Lead Generation.** Strong content engagement (1.3x views, 2x time-on-page) with high form conversion (3x). Tells the "invest more in this channel" story. Emits `VIEW`, `IDENTITY`, `FORM_SUBMIT`.

Each modifier can be fine-tuned via sliders (1.0x = no change from baseline). The scenario card also shows which CDP event types will be generated.

### Step 5: Review & Run

Confirm the full configuration and launch.

- **Volume estimate** -- Top-line stats (visitors, events, segments) plus Phase 1 breakdown (sessions in window, tick count) and Phase 2 breakdown (count per CDP event type), all computed live from the current config.
- **Time window** -- Presets (1h, 3h, 6h, 12h, 24h) and a tick interval slider (1--10 min). Controls Phase 1's time grid resolution.
- **Run identification** -- Run ID (auto-generated), installation ID (scopes all seeded data for later clearing), synthetic ID prefix (prepended to guest emails for wildcard purge).
- **Dry run** -- When enabled, Phase 1 generates graph numbers but Phase 2 does not dispatch events to CDP.
- **Launch** -- Progress bar shows Phase 1 then Phase 2 status. After completion, lifecycle actions are available:
  - **Re-seed** -- Same config, new run ID
  - **Switch Scenario** -- Back to Step 4
  - **Clear Seeded Data** -- Removes all data scoped to the current installation ID (destructive, with confirmation)

---

## Generator technical model

```
Config
  |
  v
+-----------------------+     +-----------------------+
| Phase 1               |     | Phase 2               |
| TimeGridGenerator     |---->| EventFactory          |
| MetricSeriesGenerator |     | Batcher / Dispatcher  |
| SegmentSplitGenerator |     +-----------------------+
+-----------------------+            |
  Output: TickCounts[]               | Output: CDP event payloads
  (per-tick views, adds,             | (VIEW, IDENTITY, ADD,
   checkouts, formSubmits,           |  ORDER_CHECKOUT, FORM_SUBMIT)
   split by segment)                 v
                               Sitecore CDP Stream API
```

Phase 1 is fully deterministic given the config. Phase 2 adds controlled randomness when expanding aggregate counts into individual event payloads (timestamps, synthetic user IDs, device metadata).

### Key types

| Type | Purpose |
|---|---|
| `ScenarioModifiers` | Six numeric multipliers (relative to baseline) that Phase 1 consumes |
| `TimeWindow` | Relative hours + tick interval for the time grid |
| `TickCounts` | Phase 1 output per tick -- views, adds, checkouts, formSubmits, split by segment |
| `VolumeEstimate` | Aggregate projection shown in Review before launch |
| `CDPEventType` | `VIEW`, `IDENTITY`, `ADD`, `CONFIRM`, `ORDER_CHECKOUT`, `FORM_SUBMIT`, `SEARCH` |

### Data lifecycle

Every event payload includes:

- `runId` -- Unique per execution (e.g., `run_a4kx92m1`)
- `installationId` -- Scoped to the Marketplace app installation
- `syntheticIdPrefix` -- Prefixed on guest email addresses (e.g., `seed_guest_0042@synthetic.local`)

This allows selective clearing: delete all data where `installationId` matches, or purge guests by email wildcard (`seed_*`).

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | shadcn/ui, Tailwind CSS v4 |
| Design system | Sitecore Blok (light theme, `#5548D9` primary, system font stack, 3px radius) |
| Charts | Recharts |
| Icons | Lucide React |
| State | React Context (wizard step state + run state) |

---

## Project structure

```
app/
  page.tsx              -- Entry point, wraps wizard in WizardProvider
  layout.tsx            -- Root layout with metadata
  globals.css           -- Blok design tokens + Tailwind config

components/
  seeder-wizard.tsx     -- Wizard shell (header, stepper, content, nav)
  wizard-stepper.tsx    -- Horizontal step indicator
  wizard-navigation.tsx -- Previous / Next / Launch footer
  steps/
    step-traffic-baseline.tsx
    step-business-model.tsx
    step-industry-preset.tsx
    step-scenario.tsx
    step-review.tsx

lib/
  seeder-types.ts       -- All TypeScript types, constants, and static data
  wizard-context.tsx     -- React Context provider for wizard state
  volume-estimator.ts   -- Computes Phase 1/2 volume estimates from config
```

---

## Running locally

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The wizard is fully interactive -- configure all 5 steps and launch a simulated run. The actual CDP dispatch (Phase 2) is stubbed; the progress bar simulates the two-phase pipeline.
