import { useState, useEffect } from 'react'
import { Search, MapPin, Copy, ChevronDown, ChevronRight } from 'lucide-react'
import { SearchAgent } from './agents/searchAgent'
import { EligibilityAgent, type PatientInput, type EligibilityDecision } from './agents/eligibilityAgent'
import { ReasoningAgent } from './agents/reasoningAgent'
import { SEED_TRIALS, type Trial } from './lib/trials'
import './App.css'

type TrialResult = {
  trial: Trial;
  eligibility: EligibilityDecision;
  explanation: string;
}

function App() {
  const [disease, setDisease] = useState("Niemann-Pick disease type C")
  const [state, setState] = useState("")
  const [ageYears, setAgeYears] = useState<number | undefined>(undefined)
  const [genotypeKnown, setGenotypeKnown] = useState<"unknown" | "yes" | "no">("unknown")
  const [priorTherapy, setPriorTherapy] = useState<"unknown" | "yes" | "no">("unknown")

  const [results, setResults] = useState<TrialResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [dataSource, setDataSource] = useState<"api" | "seed" | null>(null)
  const [expandedTrials, setExpandedTrials] = useState<Set<string>>(new Set())

  const handleDemoMode = () => {
    setDisease("Niemann-Pick disease type C")
    setState("NY")
    setAgeYears(12)
    setGenotypeKnown("yes")
    setPriorTherapy("no")
  }

  const handleFindTrials = async () => {
    setIsLoading(true)
    setResults([])
    try {
      const trials = await SearchAgent({ disease, state })
      const source =
        trials.length > 0 &&
        trials[0].nctId.startsWith("NCT") &&
        !SEED_TRIALS.some(s => s.nctId === trials[0].nctId)
          ? "api"
          : "seed"
      setDataSource(source)

      const patientInput: PatientInput = { ageYears, genotypeKnown, priorTherapy }

      const trialResults: TrialResult[] = trials.map(trial => {
        const eligibility = EligibilityAgent(patientInput, trial)
        const explanation = ReasoningAgent(trial, eligibility)
        return { trial, eligibility, explanation }
      })
      setResults(trialResults)
    } catch (error) {
      console.error('Error finding trials:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickAnswer = (field: "genotypeKnown" | "priorTherapy", value: "yes" | "no") => {
    if (field === "genotypeKnown") setGenotypeKnown(value)
    else setPriorTherapy(value)

    const patientInput: PatientInput = {
      ageYears,
      genotypeKnown: field === "genotypeKnown" ? value : genotypeKnown,
      priorTherapy: field === "priorTherapy" ? value : priorTherapy
    }

    const updated = results.map(result => {
      const eligibility = EligibilityAgent(patientInput, result.trial)
      const explanation = ReasoningAgent(result.trial, eligibility)
      return { trial: result.trial, eligibility, explanation }
    })
    setResults(updated)
  }

  useEffect(() => {
    if (results.length === 0) return
    const patientInput: PatientInput = { ageYears, genotypeKnown, priorTherapy }
    const updated = results.map(result => {
      const eligibility = EligibilityAgent(patientInput, result.trial)
      const explanation = ReasoningAgent(result.trial, eligibility)
      return { trial: result.trial, eligibility, explanation }
    })
    setResults(updated)
  }, [ageYears, genotypeKnown, priorTherapy])

  const getBandColor = (band: string) => {
    switch (band) {
      case 'High': return 'bg-green-100 text-green-800 border-green-200'
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'Low': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const toggleTrialExpansion = (nctId: string) => {
    const next = new Set(expandedTrials)
    next.has(nctId) ? next.delete(nctId) : next.add(nctId)
    setExpandedTrials(next)
  }

  const generateDraftEmail = (result: TrialResult) => {
    const { trial, eligibility } = result
    const subject = `Inquiry about ${trial.nctId}: ${trial.title}`
    const body = `Dear Study Coordinator,

I am writing to inquire about potential participation in your clinical trial "${trial.title}" (${trial.nctId}).

Patient Information:
- Condition: ${disease}
- Age: ${ageYears || 'Not specified'} years
- Genetic diagnosis confirmed: ${genotypeKnown === 'yes' ? 'Yes' : genotypeKnown === 'no' ? 'No' : 'Unknown'}
- Prior disease-specific therapy: ${priorTherapy === 'yes' ? 'Yes' : priorTherapy === 'no' ? 'No' : 'Unknown'}

Based on our preliminary review, this trial appears to have ${eligibility.band.toLowerCase()} suitability for our situation. We would appreciate the opportunity to discuss eligibility requirements and next steps.

Thank you for your time and consideration.

Best regards,
[Your name]
[Your contact information]`
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Search className="h-8 w-8 text-blue-600" />
            RarePath
          </h1>
          <p className="mt-2 text-gray-600">Reasoning assistant for rare-disease families</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Inputs */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Patient Information</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Disease</label>
                  <input
                    type="text"
                    value={disease}
                    onChange={(e) => setDisease(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Niemann-Pick disease type C"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">State (2-letter code)</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value.toUpperCase().slice(0, 2))}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., NY"
                    maxLength={2}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Age (years)</label>
                  <input
                    type="number"
                    value={ageYears ?? ''}
                    onChange={(e) => setAgeYears(e.target.value ? parseInt(e.target.value) : undefined)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 12"
                    min={0}
                    max={120}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Genetic diagnosis confirmed?</label>
                  <select
                    value={genotypeKnown}
                    onChange={(e) => setGenotypeKnown(e.target.value as "unknown" | "yes" | "no")}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="unknown">Unknown</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Prior disease-specific therapy?</label>
                  <select
                    value={priorTherapy}
                    onChange={(e) => setPriorTherapy(e.target.value as "unknown" | "yes" | "no")}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="unknown">Unknown</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={handleDemoMode}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Demo mode (prefill)
                </button>
                <button
                  onClick={handleFindTrials}
                  disabled={isLoading || !disease.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Finding trials...' : 'Find trials'}
                </button>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-6">
            {dataSource && (
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center gap-2">
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    dataSource === 'api' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    Source: {dataSource === 'api' ? 'Live API' : 'Demo seeds'}
                  </div>
                  <span className="text-sm text-gray-600">
                    {results.length} trial{results.length !== 1 ? 's' : ''} found
                  </span>
                </div>
              </div>
            )}

            {results.length > 0 && (
              <div className="space-y-4">
                {results.map((result) => {
                  const { trial, eligibility, explanation } = result
                  const isExpanded = expandedTrials.has(trial.nctId)

                  return (
                    <div key={trial.nctId} className="bg-white rounded-lg shadow p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">{trial.title}</h3>
                          <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                            <span className="font-medium">{trial.nctId}</span>
                            {trial.phase && <span>{trial.phase}</span>}
                            {trial.locations && (
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {trial.locations.slice(0, 2).join(', ')}
                                {trial.locations.length > 2 && ` +${trial.locations.length - 2} more`}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getBandColor(eligibility.band)}`}>
                          {eligibility.band}
                        </div>
                      </div>

                      {eligibility.reasons.length > 0 && (
                        <div className="mb-3">
                          <h4 className="text-sm font-medium text-gray-900 mb-1">Why this matches</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {eligibility.reasons.map((reason, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-green-500 mt-0.5">•</span>
                                {reason}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {eligibility.uncertainties.length > 0 && (
                        <div className="mb-3">
                          <h4 className="text-sm font-medium text-gray-900 mb-1">Uncertainties</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {eligibility.uncertainties.map((uncertainty, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-yellow-500 mt-0.5">•</span>
                                {uncertainty}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-gray-900 mb-1">Explanation</h4>
                        <p className="text-sm text-gray-600">{explanation}</p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t">
                        <button
                          onClick={() => toggleTrialExpansion(trial.nctId)}
                          className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
                        >
                          {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                          View eligibility excerpt
                        </button>
                        <button
                          onClick={() => generateDraftEmail(result)}
                          className="flex items-center gap-1 px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                        >
                          <Copy className="h-3 w-3" />
                          Copy draft email
                        </button>
                      </div>

                      {isExpanded && trial.eligibilityText && (
                        <div className="mt-3 p-3 bg-gray-50 rounded text-sm text-gray-600">
                          {trial.eligibilityText.split('\n').slice(0, 3).join('\n')}
                          {trial.eligibilityText.split('\n').length > 3 && '...'}
                        </div>
                      )}

                      <div className="mt-2 text-xs text-gray-500">
                        Decision log: searched, scored by state, evaluated age/genotype/therapy; recomputed after answers.
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {results.length === 0 && !isLoading && (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No trials found yet</h3>
                <p className="text-gray-600">Enter patient information and click "Find trials" to get started.</p>
              </div>
            )}

            {isLoading && (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Searching for clinical trials...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
