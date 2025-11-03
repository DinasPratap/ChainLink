import { X, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from './ui/Button'
import { Card } from './ui/Card'
import type { ContractAnalysis } from '../types'

interface Props {
  analysis: ContractAnalysis
  onClose: () => void
}

const riskConfig = {
  Low: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-300' },
  Medium: { icon: AlertCircle, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-300' },
  High: { icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-300' },
}

export function AnalysisPopup({ analysis, onClose }: Props) {
  const config = riskConfig[analysis.risk_level]
  const Icon = config.icon

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <Card className={`max-w-2xl w-full max-h-[90vh] overflow-y-auto bg-white border-4 ${config.border}`}>
        <div className={`${config.bg} p-6 border-b ${config.border}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Icon className={`w-8 h-8 ${config.color}`} />
              <h2 className="text-2xl font-bold text-gray-900">ChainExplain Analysis</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <h3 className="font-semibold text-gray-700 mb-1">Contract Address</h3>
            <code className="bg-gray-100 px-3 py-2 rounded block text-sm break-all">
              {analysis.address}
            </code>
          </div>

          <div className="flex items-center gap-4">
            <div>
              <h3 className="font-semibold text-gray-700 mb-1">Verified</h3>
              <span className={`font-medium ${analysis.verified ? 'text-green-600' : 'text-red-600'}`}>
                {analysis.verified ? '✓ Yes' : '✗ No'}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-700 mb-1">Risk Level</h3>
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${config.bg} ${config.color}`}>
                {analysis.risk_level}
              </span>
            </div>
          </div>

          {analysis.risk_flags.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">⚠️ Risk Flags</h3>
              <ul className="space-y-1">
                {analysis.risk_flags.map((flag, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-center gap-2">
                    <span className="text-yellow-600">▸</span> {flag}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
              🤖 AI Security Analysis
            </h3>
            <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
            
            {analysis.ai_reason && (
              <div className="mt-3 pt-3 border-t border-gray-300">
                <p className="text-sm text-gray-600"><strong>Reason:</strong> {analysis.ai_reason}</p>
              </div>
            )}
            
            {analysis.ai_recommendation && (
              <div className="mt-3 pt-3 border-t border-gray-300">
                <p className="text-sm text-gray-600"><strong>💡 Recommendation:</strong> {analysis.ai_recommendation}</p>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
