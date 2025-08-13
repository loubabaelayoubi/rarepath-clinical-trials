import { useState, useEffect } from 'react'
import { Search, MapPin, Calendar, Users, Phone, Mail } from 'lucide-react'
import { searchTrials, getAvailableStates, getAvailableConditions, getTrialCountByState, type SearchCriteria, type RankedTrial } from './lib/trials'
import './App.css'

function App() {
  const [searchCriteria, setSearchCriteria] = useState<SearchCriteria>({})
  const [results, setResults] = useState<RankedTrial[]>([])
  const [availableStates, setAvailableStates] = useState<string[]>([])
  const [availableConditions, setAvailableConditions] = useState<string[]>([])
  const [stateTrialCounts, setStateTrialCounts] = useState<Record<string, number>>({})

  useEffect(() => {
    setAvailableStates(getAvailableStates())
    setAvailableConditions(getAvailableConditions())
    setStateTrialCounts(getTrialCountByState())
    setResults(searchTrials({}))
  }, [])


  const handleCriteriaChange = (key: keyof SearchCriteria, value: any) => {
    const newCriteria = { ...searchCriteria, [key]: value }
    setSearchCriteria(newCriteria)
    setResults(searchTrials(newCriteria))
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'recruiting': return 'bg-green-100 text-green-800'
      case 'active': return 'bg-blue-100 text-blue-800'
      case 'completed': return 'bg-gray-100 text-gray-800'
      case 'suspended': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'Phase I': return 'bg-yellow-100 text-yellow-800'
      case 'Phase II': return 'bg-orange-100 text-orange-800'
      case 'Phase III': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Search className="h-8 w-8 text-blue-600" />
            Clinical Trials Search
          </h1>
          <p className="mt-2 text-gray-600">Find and rank clinical trials by state and other criteria</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Search Filters</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                  <select
                    value={searchCriteria.state || ''}
                    onChange={(e) => handleCriteriaChange('state', e.target.value || undefined)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All States</option>
                    {availableStates.map(state => (
                      <option key={state} value={state}>
                        {state} ({stateTrialCounts[state]} trials)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Condition</label>
                  <select
                    value={searchCriteria.condition || ''}
                    onChange={(e) => handleCriteriaChange('condition', e.target.value || undefined)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Conditions</option>
                    {availableConditions.map(condition => (
                      <option key={condition} value={condition}>{condition}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={searchCriteria.status || ''}
                    onChange={(e) => handleCriteriaChange('status', e.target.value || undefined)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Statuses</option>
                    <option value="recruiting">Recruiting</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phase</label>
                  <select
                    value={searchCriteria.phase || ''}
                    onChange={(e) => handleCriteriaChange('phase', e.target.value || undefined)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Phases</option>
                    <option value="Phase I">Phase I</option>
                    <option value="Phase II">Phase II</option>
                    <option value="Phase III">Phase III</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Min Age</label>
                    <input
                      type="number"
                      value={searchCriteria.minAge || ''}
                      onChange={(e) => handleCriteriaChange('minAge', e.target.value ? parseInt(e.target.value) : undefined)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="18"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Max Age</label>
                    <input
                      type="number"
                      value={searchCriteria.maxAge || ''}
                      onChange={(e) => handleCriteriaChange('maxAge', e.target.value ? parseInt(e.target.value) : undefined)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="65"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                  <select
                    value={searchCriteria.gender || ''}
                    onChange={(e) => handleCriteriaChange('gender', e.target.value || undefined)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Genders</option>
                    <option value="all">All</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={searchCriteria.healthyVolunteers || false}
                      onChange={(e) => handleCriteriaChange('healthyVolunteers', e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Healthy Volunteers</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Search Results ({results.length} trials found)
              </h2>
              <p className="text-gray-600">Trials are ranked by relevance score based on your search criteria</p>
            </div>

            <div className="space-y-6">
              {results.map((trial) => (
                <div key={trial.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{trial.title}</h3>
                      <p className="text-gray-600 mb-3">{trial.description}</p>
                    </div>
                    <div className="ml-4 text-right">
                      <div className="text-lg font-bold text-blue-600 mb-1">
                        Score: {trial.relevanceScore}
                      </div>
                      <div className="text-sm text-gray-500">Relevance</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">{trial.location.city}, {trial.location.state}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">Start: {trial.startDate}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        Ages {trial.eligibility.minAge}-{trial.eligibility.maxAge}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      Sponsor: {trial.sponsor}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(trial.status)}`}>
                      {trial.status.charAt(0).toUpperCase() + trial.status.slice(1)}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPhaseColor(trial.phase)}`}>
                      {trial.phase}
                    </span>
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                      {trial.condition}
                    </span>
                    {trial.eligibility.healthyVolunteers && (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Healthy Volunteers
                      </span>
                    )}
                  </div>

                  <div className="border-t pt-4">
                    <h4 className="font-medium text-gray-900 mb-2">Contact Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>{trial.contactInfo.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        <span>{trial.contactInfo.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 md:col-span-2">
                        <Mail className="h-4 w-4" />
                        <span>{trial.contactInfo.email}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {results.length === 0 && (
              <div className="text-center py-12">
                <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No trials found</h3>
                <p className="text-gray-600">Try adjusting your search criteria to find more results.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
