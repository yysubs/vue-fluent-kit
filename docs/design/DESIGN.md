---
version: "alpha"
name: "Vue Fluent Kit — Fluent 2 Storybook Docs"
description: "Fluent 2 design system documentation and interactive component workbench for vue-fluent-kit (Vue 3 wrapper over @fluentui/web-components), modeled after Fluent UI React v9 Storybook."
colors:
  primary: "#0F6CBD"
  primary-hover: "#115EA3"
  primary-pressed: "#0C3B5E"
  primary-tint: "#EBF3FC"
  brand-vue: "#42B883"
  brand-vue-deep: "#21704C"
  preset-teal: "#27A6AA"
  preset-violet: "#8D73D3"
  preset-forest: "#31A162"
  surface-canvas: "#FAFAFA"
  surface-card: "#FFFFFF"
  surface-sidebar: "#F5F5F5"
  surface-subtle-hover: "#F0F0F0"
  on-surface: "#242424"
  on-surface-secondary: "#616161"
  on-surface-muted: "#707070"
  stroke-neutral: "#E0E0E0"
  stroke-subtle: "#EBEBEB"
  stroke-focus: "#0F6CBD"
  status-do: "#107C10"
  status-do-bg: "#F1FAF1"
  status-dont: "#C50F1F"
  status-dont-bg: "#FDF3F4"
  dark-surface-canvas: "#1F1F1F"
  dark-surface-card: "#292929"
  dark-surface-sidebar: "#141414"
  dark-on-surface: "#FFFFFF"
  dark-on-surface-secondary: "#D6D6D6"
  dark-stroke-neutral: "#3D3D3D"
  dark-primary: "#479EF5"
typography:
  headline-display:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  headline-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.35
  label-caps:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.06em"
  code-inline:
    fontFamily: "Cascadia Code"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
rounded:
  none: 0px
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  sidebar-width: 256px
  topbar-height: 48px
  toc-width: 200px
  content-max-width: 920px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    padding: 8px
    height: 32px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-outline:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.sm}"
    padding: 8px
    height: 32px
  badge-version:
    backgroundColor: "{colors.primary-tint}"
    textColor: "{colors.primary}"
    rounded: "{rounded.full}"
    padding: 4px
  sidebar-item-active:
    backgroundColor: "{colors.primary-tint}"
    textColor: "{colors.primary}"
    rounded: "{rounded.sm}"
    height: 32px
  card-docs:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: 20px
  input-search:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.sm}"
    height: 32px
motion:
  state-change:
    duration: 150ms
    timingFunction: ease-out
---

# Vue Fluent Kit — Stitch DESIGN.md

## Overview
A calm, crisp, enterprise-grade component documentation site and interactive Storybook workbench for **Vue Fluent Kit** (`@yysubs/vue-fluent-kit`, v1.0.0 — a lightweight Vue 3 wrapper over Microsoft's `@fluentui/web-components` following Fluent 2). The aesthetic mirrors **Fluent UI React v9 Storybook** (`storybooks.fluentui.dev/react`): generous editorial breathing room, structured three-zone desktop layout (left collapsible tree sidebar, top utility toolbar, centered documentation column with sticky right-hand "On this page" outline), subtle frosted-acrylic hero accents, and disciplined single-accent Fluent Blue (`#0F6CBD`) paired with restrained Vue Emerald (`#42B883`) brand touches.

## Colors
The palette is grounded in Microsoft Fluent 2 neutral ramps with WCAG AA contrast (>= 4.5:1 for normal text) and disciplined accent usage:
- **Primary Fluent Blue (`#0F6CBD`):** Sole driver for primary actions, active sidebar indicators, active topbar tabs, focus rings, and links. Hover `#115EA3`, pressed `#0C3B5E`, soft tint `#EBF3FC`.
- **Vue Emerald Brand Accent (`#42B883` / `#21704C`):** Reserved strictly for the Vue Fluent Kit F-ribbon logo, frosted hero illustration refraction, and subtle Vue-specific callout accents — never competing with Fluent Blue on primary CTA buttons.
- **Light Mode Neutrals:** Page canvas `#FAFAFA`, elevated documentation cards & toolbar `#FFFFFF`, left navigation sidebar `#F5F5F5`, hairline dividers `#E0E0E0`, primary ink `#242424`, secondary metadata `#616161`.
- **Dark Mode Neutrals:** Page canvas `#1F1F1F`, elevated cards & toolbar `#292929`, left sidebar `#141414`, hairline dividers `#3D3D3D`, primary ink `#FFFFFF`, secondary text `#D6D6D6`, primary blue `#479EF5`.
- **Semantic Status:** Best-practices Do header/accent `#107C10` (surface `#F1FAF1`), Don't header/accent `#C50F1F` (surface `#FDF3F4`).
- **Interactive Brand Presets (Theming Demo):** Fluent Blue (`#0F6CBD`), Teal (`#27A6AA`), Violet (`#8D73D3`), and Forest (`#31A162`).

## Typography
System-native Fluent 2 typography with clean CJK fallback (`'Segoe UI', -apple-system, 'PingFang SC', 'Microsoft YaHei UI', sans-serif`) and monospace code font (`'Cascadia Code', 'JetBrains Mono', monospace`):
- **Page Titles (`headline-display`, 32px SemiBold, -0.02em):** Used for H1 component/page titles paired inline with a compact version or stability pill.
- **Section Headings (`headline-lg`, 24px SemiBold):** Clear separation between `What's new`, `Live Preview`, `Props & Controls`, `Best practices`, and `Stories`.
- **Card & Sub-Section Headings (`headline-md`, 18px SemiBold):** Feature cards, story titles, and Do/Don't column headers.
- **Body Copy (`body-md`, 14px Regular, 1.5 line-height):** Concise technical descriptions, maximum 65–75 characters per line for comfortable scanning.
- **Section Labels & TOC (`label-caps`, 11px SemiBold, uppercase, +0.06em tracking):** Sidebar group labels (`CONCEPTS`, `COMPONENTS`, `THEME`) and right-side `ON THIS PAGE` header.

## Layout
Desktop-first three-zone documentation shell using a strict **4px / 8px spacing scale**:
- **Left Sidebar (`256px` fixed on desktop, slide-over drawer on mobile):** Brand header (`48px–52px`), search box with `/` keyboard shortcut hint, collapsible tree menu (`Concepts`, `Components` alphabetically with grouped folders like `Button`, `Navigation`, `Overlays`, and `Theme / Tokens`), pinned version footer (`v1.0.0 · Vue 3 · MIT`).
- **Top Utility Toolbar (`48px` height, sticky):** Left side shows active `Docs` tab with a 2px `#0F6CBD` bottom indicator and breadcrumb (`Concepts / Introduction` or `Components / Button`); right side houses compact segmented switches for tri-lingual locale (`简 / 繁 / EN`), Theme (`Light / Dark / System`), optional Brand Preset swatch popover, and GitHub link.
- **Main Content Area:** Centered reading column (`max-width: 920px`, `32px–48px` horizontal padding) flanked on wide viewports (`>= 1280px`) by a sticky `200px` right-hand `On this page` table of contents with a 2px left active bar.
- **Grids:** 3-column equal grid for `What's new` highlights (`16px` gutter); 3-column responsive grid (`minmax(260px, 1fr)`) for the interactive component catalog; 2-column equal split for `Best practices` (Do / Don't).

## Elevation & Depth
Fluent 2 prioritizes crisp tonal layering and subtle 1px neutral strokes over heavy drop shadows:
- **Level 0 (Sidebar & Page Canvas):** Soft tonal contrast (`#F5F5F5` sidebar vs. `#FAFAFA` page canvas) separated by a `1px solid #E0E0E0` hairline border.
- **Level 1 (Story Canvas, Feature Cards, API Tables):** Pure `#FFFFFF` surface with `1px solid #E0E0E0` border and subtle Fluent Shadow 2 (`0 1px 2px rgba(0, 0, 0, 0.06), 0 0 2px rgba(0, 0, 0, 0.04)`).
- **Level 2 (Hero Banner & Interactive Popovers):** Rounded `12px` container with soft frosted acrylic depth (`0 4px 12px rgba(0, 0, 0, 0.08)`).

## Shapes
Restrained, engineered Fluent 2 geometry:
- **Interactive Controls (Buttons, Inputs, Tree Items, Segmented Switches):** `4px` corner radius (`rounded.sm`).
- **Content Cards (Live Canvas Stage, Feature Cards, Props Table, Do/Don't Callouts):** `8px` corner radius (`rounded.md`).
- **Hero Wide Banner:** `12px` corner radius (`rounded.lg`).
- **Version Badges, Stability Pills & Status Indicators:** Full pill radius (`9999px`).

## Components
- **Hero Wide Banner:** Full-width (`100%` of docs column) `12px`-rounded frosted acrylic banner echoing Fluent UI React v9 Storybook's iconic header — clean left text overlay or standalone top wide visual featuring translucent 3D glassmorphic blocks and V-F ribbon motif.
- **Storybook Live Canvas Card:** Two-tier card — top pure-white (or toggleable dark) preview stage centering the live component with generous padding (`32px–48px`); bottom `40px` action bar separated by `1px solid #EBEBEB` with left-aligned `Theme: Follow | Light | Dark` pills and right-aligned `Copy code` + `Show code` buttons.
- **Interactive Props & Controls Table:** 4-column structured table (`Name`, `Description`, `Default`, `Control`) with `1px` row dividers, monospace prop names and default values, and inline Fluent 2 controls (select dropdowns, segmented pills, toggle switches) for real-time prop editing.
- **Best Practices Callout:** Side-by-side 2-column card with a `3px` top semantic accent bar (`#107C10` green for **Do**, `#C50F1F` red for **Don't**), crisp check/cross icons, and scannable bullet rules.
- **Sidebar Tree Item:** `32px` height, `4px` radius, `14px` text; active state uses a `3px` vertical `#0F6CBD` indicator bar on the left edge + `#EBF3FC` soft blue background tint.

### Component Kit files

Styled HTML sticker sheets in `components/`, with `<!-- COMPONENT: name -->`
comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

## Do's and Don'ts
- **Do** preserve clear visual hierarchy: one `Primary` Fluent Blue CTA per section, generous whitespace (`32px–48px` between major sections), and clean `1px` neutral borders.
- **Do** keep the Storybook-style information architecture intact: left tree navigation, top `Docs` utility bar, centered single-column docs flow, and right sticky `On this page` outline.
- **Do** use the provided frosted-acrylic hero banners (`01-hero-banner-light.jpg` / `02-hero-banner-dark.jpg`) and 3D glass spot illustrations (`03–05`) verbatim rather than inventing generic clip-art.
- **Don't** use pure black (`#000000`) for dark mode backgrounds or text; use Fluent 2 neutral `#1F1F1F` / `#242424`.
- **Don't** mix marketing-landing-page clutter (fake testimonials, neon glow shadows, oversized pricing cards, or emojis in headings) into a technical component documentation site.
- **Don't** change the core Fluent Blue (`#0F6CBD`) interactive accent to bright green on every button — keep Vue Emerald (`#42B883`) as a refined brand signature.
