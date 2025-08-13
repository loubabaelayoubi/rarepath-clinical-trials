// src/components/PatternAnalysis.tsx
import React, { useState } from 'react';
import { Brain, TrendingUp, Users, MapPin, Clock, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { PatternMiningEngine, TrialPattern, ResearchInsight, EligibilityPattern } from '../agents/patternMiningAgent';

interface PatternAnalysisProps {
  condition: string;
  onAnalysisComplete?: (insights: any) => void;
}

export function PatternAnalysis({ condition, onAnalysisComplete }: PatternAnalysisProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<{
    eligibilityPatterns: EligibilityPattern[];
    researchInsights: ResearchInsight[];
    patterns: TrialPattern[];
  } | null>(null);
  const [progress, setProgress] = useState('');

  const runPatternAnalysis = async () => {
    if (!condition.trim()) return;
    
    setIsAnalyzing(true);
    setProgress('Initializing pattern mining engine...');
    
    try {
      const engine = new PatternMiningEngine();
      
      setProgress('Fetching comprehensive trial dataset...');
      const results = await engine.minePatterns(condition, 500);
      
      setProgress('Analysis complete!');
      setAnalysis(results);
      onAnalysisComplete?.(results);
      
    } catch (error) {
      console.error('Pattern analysis failed:', error);
      setProgress('Analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getInsightIcon = (category: string) => {
    switch (category) {
      case 'trend': return <TrendingUp className="h-5 w-5" />;
      case 'opportunity': return <CheckCircle className="h-5 w-5" />;
      case 'risk': return <AlertTriangle className="h-5 w-5" />;
      case 'gap': return <Info className="h-5 w-5" />;
      default: return <Info className="h-5 w-5" />;
    }
  };

  const getInsightColor = (category: string) => {
    switch (category) {
      case 'trend': return 'blue';
      case 'opportunity': return 'green';
      case 'risk': return 'red';
      case 'gap': return 'yellow';
      default: return 'gray';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-100 rounded-lg">
          <Brain className="h-6 w-6 text-purple-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Research Pattern Analysis</h2>
          <p className="text-sm text-gray-600">AI-powered analysis of research patterns across thousands of trials</p>
        </div>
      </div>

      {!analysis && (
        <div className="text-center py-8">
          <button
            onClick={runPatternAnalysis}
            disabled={isAnalyzing || !condition.trim()}
            className="flex items-center gap-2 mx-auto px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Brain className="h-5 w-5" />
            {isAnalyzing ? 'Analyzing Patterns...' : 'Analyze Research Patterns'}
          </button>
          
          {isAnalyzing && (
            <div className="mt-4">
              <div className="text-sm text-gray-600 mb-2">{progress}</div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-purple-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
              </div>
            </div>
          )}
          
          <p className="text-xs text-gray-500 mt-4 max-w-md mx-auto">
            This analysis will examine patterns across hundreds of clinical trials to identify trends, 
            opportunities, and insights specific to your condition.
          </p>
        </div>
      )}

      {analysis && (
        <div className="space-y-8">
          {/* Research Insights */}
          {analysis.researchInsights.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                Key Research Insights
              </h3>
              
              <div className="grid gap-4">
                {analysis.researchInsights.map((insight, idx) => (
                  <div key={idx} className={`border-l-4 border-${getInsightColor(insight.category)}-500 bg-${getInsightColor(insight.category)}-50 p-4 rounded-r-lg`}>
                    <div className="flex items-start gap-3">
                      <div className={`text-${getInsightColor(insight.category)}-600 mt-0.5`}>
                        {getInsightIcon(insight.category)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold text-gray-900">{insight.title}</h4>
                          <span className={`text-xs px-2 py-1 rounded-full bg-white ${getConfidenceColor(insight.confidence)}`}>
                            {Math.round(insight.confidence * 100)}% confidence
                          </span>
                        </div>
                        
                        <p className="text-gray-700 mb-3">{insight.description}</p>
                        
                        {insight.evidence.length > 0 && (
                          <div className="mb-3">
                            <p className="text-xs font-medium text-gray-600 mb-1">Supporting Evidence:</p>
                            <ul className="text-xs text-gray-600 space-y-1">
                              {insight.evidence.map((evidence, evidenceIdx) => (
                                <li key={evidenceIdx} className="flex items-center gap-1">
                                  <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                                  {evidence}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {insight.recommendation && (
                          <div className={`text-sm p-3 bg-white rounded border-l-2 border-${getInsightColor(insight.category)}-300`}>
                            <strong>Recommendation:</strong> {insight.recommendation}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Eligibility Patterns */}
          {analysis.eligibilityPatterns.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-green-600" />
                Eligibility Patterns
              </h3>
              
              <div className="grid gap-6">
                {analysis.eligibilityPatterns.map((pattern, idx) => (
                  <div key={idx} className="bg-gray-50 rounded-lg p-6">
                    <h4 className="font-semibold text-gray-900 mb-4">{pattern.criteriaType}</h4>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Age Patterns */}
                      <div>
                        <h5 className="font-medium text-gray-700 mb-2">Age Requirements</h5>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Age range:</span>
                            <span className="font-medium">{pattern.agePatterns.minAge} - {pattern.agePatterns.maxAge} years</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Most common range:</span>
                            <span className="font-medium">{pattern.agePatterns.mostCommonRange[0]} - {pattern.agePatterns.mostCommonRange[1]} years</span>
                          </div>
                        </div>
                      </div>

                      {/* Genetic Requirements */}
                      {pattern.geneticRequirements && (
                        <div>
                          <h5 className="font-medium text-gray-700 mb-2">Genetic Requirements</h5>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span>Genetic confirmation:</span>
                              <span className={`font-medium ${pattern.geneticRequirements.required ? 'text-red-600' : 'text-green-600'}`}>
                                {pattern.geneticRequirements.required ? 'Usually Required' : 'Often Optional'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Frequency:</span>
                              <span className="font-medium">{Math.round(pattern.geneticRequirements.frequency * 100)}% of trials</span>
                            </div>
                            {pattern.geneticRequirements.specificMutations.length > 0 && (
                              <div>
                                <span className="text-gray-600">Common mutations:</span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {pattern.geneticRequirements.specificMutations.slice(0, 5).map((mutation, mutIdx) => (
                                    <span key={mutIdx} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                      {mutation}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cross-Trial Patterns */}
          {analysis.patterns.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-purple-600" />
                Cross-Trial Patterns
              </h3>
              
              <div className="space-y-4">
                {analysis.patterns.map((pattern, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-gray-900">{pattern.pattern}</h4>
                        <span className="text-xs text-gray-500 capitalize">{pattern.patternType} pattern</span>
                      </div>
                      <span className={`text-sm px-2 py-1 rounded-full ${getConfidenceColor(pattern.confidence)} bg-gray-100`}>
                        {Math.round(pattern.confidence * 100)}% confidence
                      </span>
                    </div>
                    
                    <p className="text-gray-700 mb-3">{pattern.insight}</p>
                    
                    {pattern.recommendation && (
                      <div className="text-sm p-3 bg-blue-50 border-l-4 border-blue-400 rounded-r">
                        <strong>Recommendation:</strong> {pattern.recommendation}
                      </div>
                    )}
                    
                    <details className="mt-3">
                      <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700">
                        View supporting trials ({pattern.supportingTrials.length})
                      </summary>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {pattern.supportingTrials.slice(0, 10).map((nctId, trialIdx) => (
                          <span key={trialIdx} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {nctId}
                          </span>
                        ))}
                        {pattern.supportingTrials.length > 10 && (
                          <span className="text-xs text-gray-500">
                            +{pattern.supportingTrials.length - 10} more
                          </span>
                        )}
                      </div>
                    </details>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Summary Stats */}
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-purple-600" />
              Analysis Summary
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {analysis.researchInsights.length}
                </div>
                <div className="text-sm text-gray-600">Key Insights</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {analysis.patterns.length}
                </div>
                <div className="text-sm text-gray-600">Patterns Found</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {analysis.eligibilityPatterns.length}
                </div>
                <div className="text-sm text-gray-600">Eligibility Patterns</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {Math.round(
                    (analysis.researchInsights.reduce((sum, insight) => sum + insight.confidence, 0) +
                     analysis.patterns.reduce((sum, pattern) => sum + pattern.confidence, 0)) /
                    (analysis.researchInsights.length + analysis.patterns.length) * 100
                  )}%
                </div>
                <div className="text-sm text-gray-600">Avg Confidence</div>
              </div>
            </div>
          </div>

          {/* Action Items */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="font-semibold text-yellow-800 mb-2">🎯 Actionable Insights</h4>
            <div className="space-y-2">
              {analysis.researchInsights
                .filter(insight => insight.actionable && insight.recommendation)
                .map((insight, idx) => (
                  <div key={idx} className="text-sm text-yellow-700">
                    <strong>{insight.title}:</strong> {insight.recommendation}
                  </div>
                ))}
              {analysis.patterns
                .filter(pattern => pattern.recommendation)
                .map((pattern, idx) => (
                  <div key={idx} className="text-sm text-yellow-700">
                    <strong>{pattern.pattern}:</strong> {pattern.recommendation}
                  </div>
                ))}
            </div>
          </div>

          {/* Reset Button */}
          <div className="text-center pt-4">
            <button
              onClick={() => setAnalysis(null)}
              className="px-4 py-2 text-purple-600 border border-purple-300 rounded-lg hover:bg-purple-50"
            >
              Run New Analysis
            </button>
          </div>
        </div>
      )}
    </div>
  );
}