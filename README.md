# Interactive Wall Calendar

Frontend calendar component that recreates a physical wall calendar layout with a hero image, month navigation, date range selection, and integrated notes.

## Features

- Wall calendar visual style with a hero image and hanging-wire header
- Start and end date range selection with in-between highlighting
- Hover preview while selecting a range
- Month-scoped notes persisted in browser storage
- Responsive layout for mobile and desktop
- Animated month transition and interactive day cells

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- Framer Motion
- date-fns
- lucide-react

## Implementation Notes

- Calendar math is handled with `date-fns` and a Monday-first week.
- Range selection logic supports:
  - first click sets start
  - second click sets end
  - selecting the same start date again clears the range
  - reversed selection is normalized automatically
- Notes are stored with the key format `calendar-notes-YYYY-MM` in `localStorage`.
- Month navigation resets the current range and loads notes for the selected month.

## Project Structure

- `src/WallCalendar.tsx` - core component, date logic, interactions, notes, and animations
- `src/App.tsx` - application entry component
- `src/index.css` - global styles and notes paper styling

## Run Locally

1. Install prerequisites:
   - Node.js 20 or later
   - npm 10 or later

2. Clone the repository:

```bash
git clone <your-repository-url>
```

3. Move into the project directory:

```bash
cd tuf
```

4. Install dependencies:

```bash
npm install
```

5. Start the development server:

```bash
npm run dev
```

6. Open the local URL printed in the terminal, usually:
   - `http://localhost:5173`

## Build and Preview

```bash
npm run build
npm run preview
```

## Available Scripts

- `npm run dev` - start development server
- `npm run build` - type-check and create production build
- `npm run preview` - serve production build locally
- `npm run lint` - run ESLint
