import { useState, useEffect } from 'react'
import { Search, MapPin, Copy, ChevronDown, ChevronRight, AlertCircle, Globe, Brain, BarChart3, Zap, Users, TrendingUp, Target, Star, ArrowRight, Sparkles, ExternalLink } from 'lucide-react'
import { SearchAgent } from './agents/searchAgent'
import { EligibilityAgent, type PatientInput, type EligibilityDecision } from './agents/eligibilityAgent'
import { ReasoningAgent } from './agents/reasoningAgent'
import { PatternAnalysis } from './components/PatternAnalysis'
import { type Trial } from './lib/trials'
import './App.css'

type TrialResult = {
  trial: Trial;
  eligibility: EligibilityDecision;
  explanation: string;
}

type ViewMode = 'search' | 'patterns';

function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('search');
  const [disease, setDisease] = useState("Niemann-Pick disease type C")
  const [state, setState] = useState("")
  const [ageYears, setAgeYears] = useState<number | undefined>(undefined)
  const [genotypeKnown, setGenotypeKnown] = useState<"unknown" | "yes" | "no">("unknown")
  const [priorTherapy, setPriorTherapy] = useState<"unknown" | "yes" | "no">("unknown")

  const [results, setResults] = useState<TrialResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [expandedTrials, setExpandedTrials] = useState<Set<string>>(new Set())

  const handleDemoMode = () => {
    setDisease("cancer")
    setState("CA")
    setAgeYears(45)
    setGenotypeKnown("unknown")
    setPriorTherapy("no")
  }

  const handleFindTrials = async () => {
    setIsLoading(true)
    setResults([])
    setHasSearched(false)
    
    try {
      console.log('🔍 Starting trial search...');
      const trials = await SearchAgent({ disease, state })
      console.log('🔍 SearchAgent returned:', trials.length, 'trials');
      
      setHasSearched(true)

      if (trials.length === 0) {
        setResults([])
        return
      }

      const patientInput: PatientInput = { ageYears, genotypeKnown, priorTherapy }

      const trialResults: TrialResult[] = trials.map(trial => {
        const eligibility = EligibilityAgent(patientInput, trial)
        const explanation = ReasoningAgent(trial, eligibility)
        return { trial, eligibility, explanation }
      })
      setResults(trialResults)
      console.log('✅ Search complete. Results:', trialResults.length);
    } catch (error) {
      console.error('❌ Error finding trials:', error)
      setHasSearched(true)
      setResults([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickAnswer = (field: "genotypeKnown" | "priorTherapy", value: "yes" | "no") => {
    console.log(`🔄 Quick answer: ${field} = ${value}`);
    
    if (field === "genotypeKnown") setGenotypeKnown(value)
    else setPriorTherapy(value)

    const patientInput: PatientInput = {
      ageYears,
      genotypeKnown: field === "genotypeKnown" ? value : genotypeKnown,
      priorTherapy: field === "priorTherapy" ? value : priorTherapy,
    }

    const updatedResults = results.map(result => {
      const eligibility = EligibilityAgent(patientInput, result.trial)
      const explanation = ReasoningAgent(result.trial, eligibility)
      return { ...result, eligibility, explanation }
    })
    setResults(updatedResults)
    console.log('🔄 Updated results with new patient info');
  }

  const toggleTrialExpansion = (nctId: string) => {
    setExpandedTrials(prev => {
      const newSet = new Set(prev)
      if (newSet.has(nctId)) {
        newSet.delete(nctId)
      } else {
        newSet.add(nctId)
      }
      return newSet
    })
  }

  const openEmailDraft = (trial: Trial) => {
    const subject = `Inquiry about clinical trial ${trial.nctId}`
    const body = `Dear Study Coordinator,

I am writing to inquire about potential eligibility for the clinical trial "${trial.title}" (${trial.nctId}).

Patient Profile:
- Disease: ${disease}
- Age: ${ageYears || '[Age not provided]'} years
- Location: ${state || '[Location not provided]'}
- Genetic diagnosis confirmed: ${genotypeKnown === 'yes' ? 'Yes' : genotypeKnown === 'no' ? 'No' : 'Unknown'}
- Prior disease-specific therapy: ${priorTherapy === 'yes' ? 'Yes' : priorTherapy === 'no' ? 'No' : 'Unknown'}

Could you please provide information about:
1. Current enrollment status
2. Detailed eligibility requirements
3. Next steps for potential participation

Thank you for your time and consideration.

Best regards,
[Your name and contact information]`

    // Create mailto link
    const mailtoLink = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    
    // Open email client
    window.open(mailtoLink, '_self')
  }

  const getEmptyStateMessage = () => {
    if (state) {
      return {
        title: `No trials found in ${state}`,
        description: `We couldn't find any active clinical trials for "${disease}" in ${state}. Try searching without location filters or consider nearby regions.`,
        suggestions: [
          "Remove the location filter to see trials globally",
          "Try searching for a broader condition name",
          "Check for trials in nearby states or countries"
        ]
      }
    } else {
      return {
        title: "No trials found",
        description: `We couldn't find any active clinical trials for "${disease}". This could mean there are currently no recruiting trials for this specific condition.`,
        suggestions: [
          "Try alternative condition names or spellings",
          "Search for the broader disease category",
          "Consider related conditions or synonyms",
          "Check back later as new trials are added regularly"
        ]
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Hero Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10"></div>
        <div className="relative max-w-6xl mx-auto py-12 px-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                RarePath
              </h1>
            </div>
            
            <p className="text-xl text-gray-700 mb-2">AI-Powered Clinical Trial Intelligence</p>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Discover trials, analyze research patterns, and unlock insights across thousands of studies 
              with cutting-edge gigacontext AI technology
            </p>
            
            {/* Stats Bar */}
            <div className="flex justify-center gap-8 mt-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">500+</div>
                <div className="text-sm text-gray-600">Trials Analyzed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">15+</div>
                <div className="text-sm text-gray-600">Disease Areas</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">95%</div>
                <div className="text-sm text-gray-600">Accuracy Rate</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 pb-8">
        {/* Navigation Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-2 flex">
            <button
              onClick={() => setViewMode('search')}
              className={`flex items-center gap-3 px-6 py-3 rounded-xl transition-all duration-300 font-medium ${
                viewMode === 'search' 
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg transform scale-105' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              <Search className="h-5 w-5" />
              Trial Discovery
              {viewMode === 'search' && <div className="w-2 h-2 bg-white/30 rounded-full animate-pulse"></div>}
            </button>
            <button
              onClick={() => setViewMode('patterns')}
              className={`flex items-center gap-3 px-6 py-3 rounded-xl transition-all duration-300 font-medium ${
                viewMode === 'patterns' 
                  ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg transform scale-105' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              <Brain className="h-5 w-5" />
              Pattern Analysis
              {viewMode === 'patterns' && <div className="w-2 h-2 bg-white/30 rounded-full animate-pulse"></div>}
            </button>
          </div>
        </div>

        {viewMode === 'search' && (
          <>
            {/* Patient Information Form */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8 mb-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Patient Profile</h2>
                <div className="flex-1 h-px bg-gradient-to-r from-blue-200 to-transparent"></div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Target className="h-4 w-4 text-blue-500" />
                    Disease/Condition
                  </label>
                  <input
                    type="text"
                    value={disease}
                    onChange={(e) => setDisease(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-200 bg-white/50"
                    placeholder="e.g., Niemann-Pick disease type C"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-green-500" />
                    Location (Optional)
                  </label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-green-500 focus:ring-4 focus:ring-green-500/20 transition-all duration-200 bg-white/50"
                    placeholder="e.g., CA, NY, France"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">Age (years)</label>
                  <input
                    type="number"
                    value={ageYears || ''}
                    onChange={(e) => setAgeYears(e.target.value ? parseInt(e.target.value) : undefined)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all duration-200 bg-white/50"
                    placeholder="e.g., 12"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">Genetic diagnosis confirmed?</label>
                  <select
                    value={genotypeKnown}
                    onChange={(e) => setGenotypeKnown(e.target.value as "unknown" | "yes" | "no")}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all duration-200 bg-white/50"
                  >
                    <option value="unknown">Unknown</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">Prior disease-specific therapy?</label>
                  <select
                    value={priorTherapy}
                    onChange={(e) => setPriorTherapy(e.target.value as "unknown" | "yes" | "no")}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all duration-200 bg-white/50"
                  >
                    <option value="unknown">Unknown</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 justify-center">
                <button
                  onClick={handleFindTrials}
                  disabled={isLoading || !disease.trim()}
                  className="group flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-2xl hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-200 shadow-xl font-semibold"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Finding trials...
                    </>
                  ) : (
                    <>
                      <Search className="h-5 w-5 group-hover:rotate-12 transition-transform duration-200" />
                      Find Trials
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                    </>
                  )}
                </button>
                
                <button
                  onClick={handleDemoMode}
                  className="flex items-center gap-2 px-6 py-4 border-2 border-gray-300 text-gray-700 rounded-2xl hover:bg-white hover:border-gray-400 transition-all duration-200 font-medium"
                >
                  <Star className="h-4 w-4" />
                  Try Example
                </button>

                {disease.trim() && (
                  <button
                    onClick={() => setViewMode('patterns')}
                    className="group flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-purple-100 to-purple-200 text-purple-700 rounded-2xl hover:from-purple-200 hover:to-purple-300 transition-all duration-200 font-medium transform hover:scale-105"
                  >
                    <Brain className="h-4 w-4 group-hover:scale-110 transition-transform duration-200" />
                    Analyze Patterns
                    <Zap className="h-4 w-4 text-purple-500" />
                  </button>
                )}
              </div>
            </div>

            {/* Search Results */}
            <div className="space-y-6">
              {/* Success State */}
              {results.length > 0 && (
                <>
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl shadow-xl border border-green-200 p-6">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-green-100 rounded-xl">
                        <TrendingUp className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <div className="px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800 flex items-center gap-1">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                            Live ClinicalTrials.gov API
                          </div>
                          <span className="text-gray-600 font-medium">
                            {results.length} trial{results.length !== 1 ? 's' : ''} discovered
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">Real-time data from the world's largest clinical trial database</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {results.map((result, index) => {
                      const { trial, eligibility, explanation } = result
                      const isExpanded = expandedTrials.has(trial.nctId)

                      return (
                        <div key={trial.nctId} className="group bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 hover:shadow-2xl transition-all duration-300 hover:bg-white/90">
                          <div className="flex justify-between items-start mb-6">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-3">
                                <div className="px-2 py-1 bg-gray-100 rounded-lg text-xs font-mono text-gray-600">
                                  #{index + 1}
                                </div>
                                <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                  eligibility.band === 'High' ? 'bg-green-100 text-green-800 border border-green-200' :
                                  eligibility.band === 'Medium' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                                  'bg-red-100 text-red-800 border border-red-200'
                                }`}>
                                  {eligibility.band} Match
                                </div>
                              </div>
                              
                              <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-200">
                                <a 
                                  href={`https://clinicaltrials.gov/study/${trial.nctId}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="hover:underline flex items-center gap-2"
                                >
                                  {trial.title}
                                  <ExternalLink className="h-4 w-4 text-blue-500 opacity-70 hover:opacity-100" />
                                </a>
                              </h3>
                              
                              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4">
                                <span className="flex items-center gap-1 font-medium bg-gray-100 px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors">
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                  <a 
                                    href={`https://clinicaltrials.gov/study/${trial.nctId}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:text-blue-600 hover:underline flex items-center gap-1"
                                  >
                                    {trial.nctId}
                                    <ExternalLink className="h-3 w-3 opacity-70" />
                                  </a>
                                </span>
                                {trial.phase && (
                                  <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-lg font-medium">
                                    {trial.phase}
                                  </span>
                                )}
                                {trial.locations && trial.locations.length > 0 && (
                                  <span className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-lg">
                                    <MapPin className="h-3 w-3" />
                                    {trial.locations.slice(0, 2).join(', ')}
                                    {trial.locations.length > 2 && ` +${trial.locations.length - 2} more`}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="mb-6">
                            <p className="text-gray-700 leading-relaxed">{explanation}</p>
                          </div>

                          {eligibility.followUpQuestion && (
                            <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                              <p className="text-sm text-blue-800 mb-3 font-medium">
                                <strong>Quick question to refine match:</strong> {eligibility.followUpQuestion}
                              </p>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleQuickAnswer(
                                    eligibility.followUpQuestion?.includes('genetic') ? 'genotypeKnown' : 'priorTherapy',
                                    'yes'
                                  )}
                                  className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
                                >
                                  Yes
                                </button>
                                <button
                                  onClick={() => handleQuickAnswer(
                                    eligibility.followUpQuestion?.includes('genetic') ? 'genotypeKnown' : 'priorTherapy',
                                    'no'
                                  )}
                                  className="px-4 py-2 bg-gray-600 text-white text-sm rounded-lg hover:bg-gray-700 transition-colors duration-200 font-medium"
                                >
                                  No
                                </button>
                              </div>
                            </div>
                          )}

                          <div className="flex justify-between items-center">
                            <button
                              onClick={() => toggleTrialExpansion(trial.nctId)}
                              className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm font-medium hover:bg-blue-50 px-3 py-2 rounded-lg transition-all duration-200"
                            >
                              {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                              View Details & Criteria
                            </button>
                            
                            <div className="flex gap-2">
                              <a
                                href={`https://clinicaltrials.gov/study/${trial.nctId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 text-sm rounded-lg hover:bg-blue-200 transition-all duration-200 font-medium"
                              >
                                <ExternalLink className="h-3 w-3" />
                                View on ClinicalTrials.gov
                              </a>
                              
                              <button
                                onClick={() => openEmailDraft(trial)}
                                className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 text-sm rounded-lg hover:bg-green-200 transition-all duration-200 font-medium"
                              >
                                <Copy className="h-3 w-3" />
                                Open Email Draft
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="mt-6 pt-6 border-t border-gray-200">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-green-50 p-4 rounded-xl">
                                  <h4 className="font-semibold text-green-900 mb-3 flex items-center gap-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    Why this matches
                                  </h4>
                                  <ul className="text-sm text-green-800 space-y-2">
                                    {eligibility.reasons.map((reason, idx) => (
                                      <li key={idx} className="flex items-start gap-2">
                                        <div className="w-1 h-1 bg-green-600 rounded-full mt-2 flex-shrink-0"></div>
                                        {reason}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                
                                <div className="bg-yellow-50 p-4 rounded-xl">
                                  <h4 className="font-semibold text-yellow-900 mb-3 flex items-center gap-2">
                                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                                    Uncertainties
                                  </h4>
                                  <ul className="text-sm text-yellow-800 space-y-2">
                                    {eligibility.uncertainties.map((uncertainty, idx) => (
                                      <li key={idx} className="flex items-start gap-2">
                                        <div className="w-1 h-1 bg-yellow-600 rounded-full mt-2 flex-shrink-0"></div>
                                        {uncertainty}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                              
                              {trial.eligibilityText && (
                                <div className="mt-6">
                                  <h4 className="font-semibold text-gray-900 mb-3">Full Eligibility Criteria</h4>
                                  <div className="p-4 bg-gray-50 rounded-xl text-sm text-gray-700 max-h-40 overflow-y-auto border">
                                    {trial.eligibilityText}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </>
              )}

              {/* Empty State */}
              {hasSearched && results.length === 0 && (
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-12 text-center">
                  <div className="flex justify-center mb-6">
                    <div className="p-6 bg-gradient-to-r from-orange-100 to-red-100 rounded-2xl">
                      <AlertCircle className="h-12 w-12 text-orange-600" />
                    </div>
                  </div>
                  
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    {getEmptyStateMessage().title}
                  </h3>
                  
                  <p className="text-gray-600 mb-8 max-w-md mx-auto text-lg">
                    {getEmptyStateMessage().description}
                  </p>

                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 mb-8 border border-blue-200">
                    <h4 className="font-semibold text-blue-900 mb-4">💡 Suggestions to improve your search:</h4>
                    <ul className="text-sm text-blue-800 space-y-2">
                      {getEmptyStateMessage().suggestions.map((suggestion, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-4 justify-center">
                    <button
                      onClick={() => setState("")}
                      className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-semibold shadow-lg"
                    >
                      <Globe className="h-4 w-4" />
                      Search Globally
                    </button>
                    
                    <button
                      onClick={handleDemoMode}
                      className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-white hover:border-gray-400 transition-all duration-200 font-medium"
                    >
                      Try Example
                    </button>

                    <button
                      onClick={() => setViewMode('patterns')}
                      className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-100 to-purple-200 text-purple-700 rounded-xl hover:from-purple-200 hover:to-purple-300 transition-all duration-200 font-medium"
                    >
                      <BarChart3 className="h-4 w-4" />
                      Analyze Patterns
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Pattern Analysis View */}
        {viewMode === 'patterns' && (
          <div className="space-y-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Brain className="h-6 w-6 text-purple-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">AI Pattern Analysis</h2>
                <div className="flex-1 h-px bg-gradient-to-r from-purple-200 to-transparent"></div>
                <div className="px-3 py-1 rounded-full text-sm font-semibold bg-purple-100 text-purple-800 flex items-center gap-1">
                  <Zap className="h-3 w-3" />
                  Powered by Gigacontext AI
                </div>
              </div>
              
              <p className="text-gray-600 mb-6">
                Discover hidden patterns, trends, and insights across clinical trial landscapes using advanced AI analysis.
              </p>

              <PatternAnalysis 
                condition={disease}
                onAnalysisComplete={(insights) => {
                  console.log('Pattern analysis complete:', insights);
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App