# UI/UX Design System Specification - Sehat360

This document defines the design guidelines, components, typography, layout, and visual interactions for the **Sehat360 - AI Healthcare Platform**.

---

## 1. Design Philosophy
Sehat360 is built as a premium SaaS dashboard targeting Indian Tier-2/Tier-3 hospital settings. The interface prioritizes:
- **High Readability**: High-contrast text and clear layout boundaries to support medical professionals working in high-pressure environments.
- **Trustworthiness**: A clean blue/white/teal color palette signaling cleanliness, professionalism, and care.
- **Responsiveness**: Mobile-first designs, as many patients and field staff access dashboards on mobile or tablet devices.
- **Micro-Animations**: Smooth transitions on tab switches, hover actions, chat responses, and success indicators to elevate the experience.

---

## 2. Visual Palette (Color Tokens)

We define a tailwind-compatible color theme tailored for healthcare.

| Role | HEX | Tailwind Name | Purpose |
|---|---|---|---|
| **Primary** | `#0E7490` | `cyan-700` | Main Brand, Active Headers, Buttons, Sidebar backgrounds |
| **Secondary** | `#0284C7` | `sky-600` | Support actions, links, navigation items, secondary states |
| **Success** | `#16A34A` | `green-600` | Confirmed Appointments, Checked out states, Low urgency indicators |
| **Warning** | `#F59E0B` | `amber-500` | Pending reviews, Moderate urgency indicators |
| **Danger** | `#DC2626` | `red-600` | Critical alerts, emergency room actions, high/critical urgency levels |
| **Background** | `#F8FAFC` | `slate-50` | Body background, dashboard panels background |
| **Surface** | `#FFFFFF` | `white` | Cards, tables, modal backgrounds |
| **Text Primary** | `#0F172A` | `slate-900` | Headings, high priority labels |
| **Text Secondary** | `#475569` | `slate-600` | Body text, sub-headings, placeholders |
| **Border** | `#E2E8F0` | `slate-200` | Table cell dividers, card outlines |

---

## 3. Typography
- **Primary Font**: `Inter` (Sans-serif) sourced from Google Fonts.
- **Scale**:
  - `h1`: 1.875rem (30px) - Main headers
  - `h2`: 1.5rem (24px) - Section headers, card groups
  - `h3`: 1.25rem (20px) - Dialog headers, cards titles
  - `body`: 1rem (16px) - Data text, descriptions, chat bubbles
  - `caption`: 0.875rem (14px) - Table headers, timestamp, footnotes

---

## 4. Key Component Designs

### 4.1 Sidebars & Navigation
- **Desktop Sidebar**: Fixed width (260px) panel on the left. Background colored in `slate-900` or `cyan-950` with subtle contrast. Navigation items are clean icons with labels. Selected item has an active state highlight (`cyan-700` background or border left).
- **Mobile Navigation**: Bottom tab bar for patients, top drawer menu for doctors/admins.
- **Top Header**: White surface bar with path title, bell icon for notification center, and user profile avatar with dropdown role switcher.

### 4.2 Interactive Cards
- **Stats Card**: Large colored metrics, small trend indicator, and a bottom description.
- **Status Cards**: Visual trackers showing active items. Hover effect zooms card slightly (`scale-102`).

### 4.3 AI Chat Bubble Layouts
- **User input**: Align right, background is `cyan-700`, text is `white`, rounded corners.
- **AI response**: Align left, background is `white` with a light border, rounded corners, preceded by an avatar icon. Contains a bold warning label at the top or bottom of every response.

### 4.4 Modals (e.g. SOAP Notes & View Patient)
- Smooth opacity overlay with sliding panel (`scale-95` to `scale-100`).
- Headers contain a close ("X") button. Buttons are aligned right at the footer.

---

## 5. Interaction States and Toasts
- **Active / Focus**: Outline focus ring in `sky-400`.
- **Loading states**: Pulsing skeletons for dashboard metrics and typing animations for the triage bot (3 pulsing dots).
- **Toasts**: Auto-dismissing banners with icon, title, and message, appearing in top-right or bottom-right corner. Green for success (e.g., appointment scheduled), red for error.
