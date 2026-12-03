# SyncNotes

An offline-first notes app built with **React Native + TypeScript + Expo**. Every note lives in
local SQLite first; a simulated sync service lets you push/pull against a mock "cloud" and see
exactly how conflicting edits get resolved, without needing a real backend or account.

## Features

- **Notes** - create, view, edit and delete notes with a title, rich text content, an accent
  color, timestamps, pin and archive flags.
- **Organization** - folders (one per note) and tags (many-to-many), with filtering by either.
- **Search** - live search across title and content, combinable with folder/tag/archive filters.
- **Pin & archive** - pinned notes float to the top of every list; archived notes are hidden from
  the main list but never deleted.
- **Offline persistence** - notes, folders, tags and settings all survive app restarts via SQLite.
- **Trash** - deleting a note moves it to Trash first; restore it or empty the trash permanently.
- **Sync Center** - shows sync status, pending-change count, last sync time, and a manual "Sync
  now" action that pushes/pulls against a simulated remote store.
- **Conflict resolution** - a documented **last-updated-wins** strategy. Whichever side changed
  most recently wins; the losing version is never discarded - it's saved to **Conflict history**
  so you can always recover it.
- **Settings** - light/dark/system theme, and a one-tap way to clear the bundled sample content.

Empty states, input validation, delete confirmations and clear success/error feedback run
throughout the app.

## Architecture

```
src/
  types/        Domain models (Note, Folder, Tag, Settings, ConflictRecord, ...)
  storage/      SQLite schema + migrations, repositories, and the NoteStore interface
                the sync service depends on (so it can be swapped for a test double)
  services/     MockRemoteStore (the simulated "cloud") and SyncService (push/pull/conflict logic)
  utils/        Pure, framework-free business logic: validation, search/filter, conflict
                resolution, id generation, date formatting - the fully-tested core of the app
  state/        AppContext: a React Context + useReducer store wiring the repositories and
                SyncService to the UI (no external state-management library)
  components/   Reusable UI pieces (NoteCard, Chip, ConfirmDialog, SyncStatusBadge, ...)
  screens/      One file per screen
  navigation/   Bottom tabs (Notes / Search / Sync / Settings) + a stack for modals and
                sub-screens (note editor, folders, tags, trash, archive, conflict history)
  theme/        Design tokens and a light/dark palette, selected via Settings or the OS
  constants/    Sample "demo" content shown on first launch (clearable from Settings)
```

**Offline-first, by design.** The SQLite database is the only source of truth the UI ever reads
from. Every create/edit marks a note `pending`. Sync Center's "Sync now" button then:

1. **Pushes** every pending note. If the note's id doesn't exist in the mock remote yet, it's
   created there and marked `synced`. If it already exists *and* the remote copy has moved on
   independently since this device last saw it, that's a genuine conflict.
2. **Resolves conflicts** with last-updated-wins (`src/utils/conflict.ts`): the side with the
   later `updatedAt` wins and becomes the new local/remote record; the losing side is written to
   `conflict_records` in full, never dropped, and is browsable from Sync Center -> Conflict
   history.
3. **Pulls** any note that exists in the mock remote but not yet locally (simulating a note
   created on "another device").

The mock remote (`src/services/mockRemoteStore.ts`) is a plain in-memory store with no React
Native or SQLite dependency, so sync logic can be (and is) unit-tested with zero setup.

## Setup

```bash
npm install
npx expo start
```

Then press `a` for Android, `i` for iOS, or scan the QR code with Expo Go.

## Testing

```bash
npm test        # full Jest suite (components, repositories, AppContext integration)
npm run lint
npm run typecheck
```

### Verification note (honest status of this build)

This project was built in an environment with **no network access** to the npm registry, so
`npm install` could not run and therefore neither could the real Jest suite above, `expo-doctor`,
or an actual device/simulator build. Rather than claim things that were never executed, here is
exactly what *was* run for real, with the tools actually available:

- **`scripts/runLogicTests.ts`** (`npx tsx scripts/runLogicTests.ts`) - a zero-dependency
  describe/it/expect shim (`scripts/testShim.ts`) that really executes every test in
  `__tests__/logic/`: note/folder/tag validation, search & filtering, last-updated-wins conflict
  resolution, id generation, date formatting, and the full `SyncService` push/pull/conflict/error
  flow (against in-memory test doubles for both local storage and the remote store). **50/50
  passed.**
- **`tsconfig.logic.json`** (`npx tsc -p tsconfig.logic.json`) - strict TypeScript, 0 errors,
  across the entire framework-free logic layer (types, utils, services, the storage interfaces).
- **`scripts/sanityCheck.ts`** - every `.ts`/`.tsx` file in the project (40 files: screens,
  components, navigation, state, SQLite repositories) was parsed with the real TypeScript parser
  and had every relative import resolved against the filesystem. **0 syntax errors, 0 unresolved
  imports.**

What was **not** run, because it genuinely requires `node_modules` (React Native, Expo, SQLite
native bindings, Jest, jest-expo) that could not be installed here:

- `npm install`, `npx expo start`, or any real device/simulator launch.
- The Jest suite in `__tests__/components/`, `__tests__/storage/` and `__tests__/state/` - these
  are written against real `expo-sqlite` and `@testing-library/react-native` APIs and should run
  unmodified once dependencies are installed, but have never actually been executed.
  `__tests__/storage/notesRepository.test.ts` and `foldersAndTagsRepository.test.ts` in particular
  exercise real SQLite CRUD/trash/restore/folder-tag behavior end to end; `AppContext.test.tsx`
  exercises the same through the full app state layer the UI uses.
- ESLint/Prettier (configs are included but never actually invoked).

If you have the Expo/React Native toolchain locally, running `npm install && npm test` is the next
step to turn "written" into "verified" for the remaining suites.

## Tech stack

- React Native 0.74 (Expo SDK 51), TypeScript (strict mode)
- expo-sqlite for local persistence
- React Navigation (bottom tabs + native stack)
- React Context + useReducer for state (no Redux/Zustand/MobX)
- Jest + jest-expo + @testing-library/react-native for component/integration tests
