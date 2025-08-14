# RarePath - AI-Powered Clinical Trial Intelligence

**Multi-agent system transforming how rare disease families navigate clinical trial opportunities**

---
## Live Demo

**Deployed:** [https://rarepath-clinical-trials-5yyk.vercel.app](https://rarepath-clinical-trials-5yyk.vercel.app)

**GitHub:** [https://github.com/loubabaelayoubi/rarepath-clinical-trials](https://github.com/loubabaelayoubi/rarepath-clinical-trials)

---

## Problem Statement

Families navigating rare diseases face an overwhelming challenge: scattered clinical trial information across multiple databases, complex eligibility criteria, and time-sensitive decisions that could change their loved one's outcome. Current tools either dump raw search results or provide oversimplified chatbot responses that lack clinical rigor.

**RarePath bridges this gap** with an intelligent assistant that plans, searches, evaluates, and explains—then adapts based on family responses.

---

## Multi-Agent Architecture

RarePath implements a sophisticated **Search → Evaluate → Reason → Adapt** pipeline:

### 🔍 **SearchAgent** (`src/agents/searchAgent.ts`)
- **Live API Integration**: Real-time queries to ClinicalTrials.gov v2 API
- **Geographic Intelligence**: Prioritizes trials by state/location proximity
- **Relevance Scoring**: Ranks trials by condition match and accessibility
- **Graceful Fallback**: Handles API failures with informative messaging

### ⚖️ **EligibilityAgent** (`src/agents/eligibilityAgent.ts`)
- **Structured Assessment**: Evaluates age ranges, genetic requirements, prior therapy exclusions
- **Confidence Bands**: High/Medium/Low classifications with detailed reasoning
- **Uncertainty Tracking**: Identifies missing information gaps
- **Adaptive Questioning**: Generates targeted follow-up questions for maximum impact

### 🧭 **ReasoningAgent** (`src/agents/reasoningAgent.ts`)
- **Plain-Language Explanations**: Translates complex eligibility criteria into family-friendly language
- **Evidence Attribution**: Links decisions back to specific trial requirements
- **Multi-Factor Synthesis**: Combines age, genetics, geography, and medical history

### 📊 **Enhanced Features**
- **Knowledge Graph Visualization**: D3.js-powered network showing trial relationships
- **Research Context Integration**: PubMed integration for latest scientific evidence
- **Pattern Analysis**: Statistical insights across trial portfolios
- **Watchlist & Alerts**: Save trials and track status changes

---

## Technical Implementation

### **Frontend Stack**
- **React 18** + **TypeScript** + **Vite** for modern development
- **Tailwind CSS** + **Radix UI** for professional clinical interface
- **D3.js** for knowledge graph visualization
- **Lucide React** for consistent iconography

### **Agent Architecture**
```typescript
// Deterministic, testable agents with typed outputs
interface EligibilityDecision {
  band: 'High' | 'Medium' | 'Low'
  reasons: string[]
  uncertainties: string[]
  followUpQuestion?: string
  confidence: number
}
```

### **API Integration**
- **Primary**: ClinicalTrials.gov v2 API via Vercel proxy
- **Research**: PubMed integration for scientific context
- **Proxy Configuration**: Seamless CORS handling in production

### **Deployment**
- **Vercel**: Production deployment with API proxying
- **GitHub**: Source control with automated deployments
- **Environment Agnostic**: Works locally and in production

---

## Quick Start

```bash
# Clone and install
git clone https://github.com/loubabaelayoubi/rarepath-clinical-trials
cd rarepath-clinical-trials
npm install

# Local development
npm run dev
# Open http://localhost:5173

# Production build
npm run build
```

---

## Project Structure

```
src/
├── agents/
│   ├── searchAgent.ts           # Live trial discovery & scoring
│   ├── eligibilityAgent.ts      # Patient-trial matching & questions
│   ├── reasoningAgent.ts        # Human-readable explanations
│   ├── pubmedAgent.ts          # Research context integration
│   └── watchlistAgent.ts       # Save trials & alerts
├── components/
│   ├── KnowledgeGraph.tsx      # D3.js network visualization  
│   ├── PatternAnalysis.tsx     # Statistical insights
│   ├── EnhancedIntakeForm.tsx  # Advanced patient profiling
│   ├── EnhancedTrialCard.tsx   # Rich trial presentation
│   └── ui/                     # Reusable UI components
├── lib/
│   └── trials.ts              # Data fetching & normalization
├── types/
│   └── clinicalProfile.ts     # TypeScript interfaces
└── App.tsx                    # Main application orchestration
```

---
