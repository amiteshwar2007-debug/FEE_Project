# QuizMaster

Timed technical and aptitude practice quiz built with React, Vite, Redux Toolkit, and React Router.
Quiz data and accounts are stored in the browser (`localStorage`); there is no custom backend server.

## Quick start

```bash
npm install
npm run dev
```

## Scripts

```bash
npm run dev         # start local dev server
npm run test        # run test suite (Vitest + React Testing Library)
npm run lint        # run oxlint on src/
npm run build       # build production bundle to dist/
npm run preview     # preview production build
```

## Project structure

```text
public/
  favicon.svg
  online_self_assessment.jpg
src/
  components/
    Layout.jsx          # Navbar, Footer, ToastProvider, and <Outlet />
    UI.jsx              # FormInput, Modal, Tabs, Dropdown, ToastProvider
  pages/
    Home.jsx            # Landing page & practice tracks
    StudyNotes.jsx      # Preparation notes with keyword search & subject tabs
    QuizConfig.jsx      # Assessment setup
    Arena.jsx           # Timed quiz runner & results review
    History.jsx         # Attempt logs with search, filter, sort & summary
    Leaderboard.jsx     # Local top-10 leaderboard
    QuestionExplorer.jsx # Open Trivia DB browser & Custom Question Bank (CRUD)
    Login.jsx           # Sign in / quick signup / guest mode
    Register.jsx        # Dedicated registration form
  App.jsx               # Routes & lazy-loaded pages
  App.test.jsx          # Unit, UI, and integration tests (18 test cases)
  context.jsx           # AuthProvider, ThemeProvider, CustomBankProvider
  index.css             # App styling & light/dark theme tokens
  main.jsx              # App entry point
  quizquestions.js      # Offline question bank
  store.js              # Redux store, quiz thunk, and history slice
  utils.js              # Form validation rules & useDebounce hook
```

## localStorage keys

`qm_users`, `qm_session`, `qm_history`, `qm_theme`, `qm_custom_questions`.

## Project presentation

[QuizMaster presentation](docs/QuizMaster_Presentation.pptx)
