<<<<<<< HEAD
# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type aware lint rules:

- Configure the top-level `parserOptions` property like this:

```js
export default tseslint.config({
  languageOptions: {
    // other options...
    parserOptions: {
      project: ['./tsconfig.node.json', './tsconfig.app.json'],
      tsconfigRootDir: import.meta.dirname,
    },
  },
})
```

- Replace `tseslint.configs.recommended` to `tseslint.configs.recommendedTypeChecked` or `tseslint.configs.strictTypeChecked`
- Optionally add `...tseslint.configs.stylisticTypeChecked`
- Install [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react) and update the config:

```js
// eslint.config.js
import react from 'eslint-plugin-react'

export default tseslint.config({
  // Set the react version
  settings: { react: { version: '18.3' } },
  plugins: {
    // Add the react plugin
    react,
  },
  rules: {
    // other rules...
    // Enable its recommended rules
    ...react.configs.recommended.rules,
    ...react.configs['jsx-runtime'].rules,
  },
})
```
||||||| (empty tree)
=======
# RarePath - Reasoning Assistant for Rare-Disease Families

A multi-agent clinical trials search system that helps rare disease families find and evaluate clinical trial opportunities.

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173 to view the app.

## What Makes This "Agentic"

RarePath implements a multi-agent architecture where three specialized agents work together:

1. **SearchAgent** (`src/agents/searchAgent.ts`)
   - Finds relevant clinical trials using ClinicalTrials.gov API
   - Scores trials based on geographic proximity (state matching)
   - Returns top 5 ranked results

2. **EligibilityAgent** (`src/agents/eligibilityAgent.ts`) 
   - Evaluates patient eligibility for each trial
   - Assigns confidence bands: High/Medium/Low
   - **Adaptive behavior**: Generates follow-up questions when critical information is missing
   - Re-evaluates decisions when new information is provided

3. **ReasoningAgent** (`src/agents/reasoningAgent.ts`)
   - Produces human-readable explanations for each eligibility decision
   - Synthesizes reasoning from multiple factors (age, genetics, prior therapy)

## Key Agentic Behaviors

- **Follow-up Questions**: When EligibilityAgent detects missing critical information (e.g., genetic diagnosis status), it generates targeted questions
- **Dynamic Re-computation**: Answering follow-up questions triggers re-evaluation of all trials without requiring a new search
- **Multi-factor Reasoning**: Each agent contributes specialized knowledge that gets combined into final recommendations

## How to Switch Diseases

1. Change the default disease in the input field
2. Click "Find trials" to search for new condition
3. The system will automatically adapt eligibility criteria based on the new disease context

## Architecture

```
src/
├── agents/
│   ├── searchAgent.ts      # Trial discovery & geographic scoring
│   ├── eligibilityAgent.ts # Patient-trial matching & follow-ups  
│   └── reasoningAgent.ts   # Human-readable explanations
├── lib/
│   └── trials.ts          # Data fetching & normalization
└── App.tsx                # Two-column UI with adaptive behavior
```

## Data Sources

- **Primary**: ClinicalTrials.gov v2 API
- **Fallback**: CORS proxy for API access issues
- **Demo**: Seed trials for Niemann-Pick disease type C

## Build & Deploy

```bash
npm run build
# Deploy the dist/ folder to your hosting platform
```

The app is client-only and can be deployed to any static hosting service.
>>>>>>> fbeb204 (rarepath-app from Devin)
