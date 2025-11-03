import { useState } from 'react'
import { Search, Loader2 } from 'lucide-react'
import { Button } from './ui/Button'
import { Card } from './ui/Card'
import { Input } from './ui/Input'
import { WalletConnect } from './WalletConnect'
import { analyzeContract } from '../lib/api'
import type { ContractAnalysis } from '../types'

interface Props {
  onAnalysisComplete: (analysis: ContractAnalysis) => void
}

export function AnalyzeSection({ onAnalysisComplete }: Props) {
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAnalyze = async () => {
    if (!address || !address.startsWith('0x')) {
      setError('Please enter a valid Ethereum address')
      return
    }

    setLoading(true)
    setError('')

    try {
      const result = await analyzeContract(address)
      onAnalysisComplete(result)
    } catch (err) {
      setError('Failed to analyze contract. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto mb-12">
      <Card className="p-8 bg-white/95 backdrop-blur">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          🔒 Protect Your Wallet
        </h2>
        
        <WalletConnect />

        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            🧪 Test Mode - Analyze Any Contract
          </h3>
          
          <div className="flex gap-3">
            <Input
              placeholder="Enter contract address (0x...)"
              value={address}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAddress(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={handleAnalyze}
              disabled={loading}
              className="min-w-[120px]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Analyze
                </>
              )}
            </Button>
          </div>

          {error && (
            <p className="text-red-600 text-sm mt-2">{error}</p>
          )}

          <div className="mt-4 text-sm text-gray-600">
            <p className="font-medium mb-2">Try these examples:</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setAddress('0xdAC17F958D2ee523a2206206994597C13D831ec7')}
                className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-md transition"
              >
                USDT
              </button>
              <button
                onClick={() => setAddress('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48')}
                className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-md transition"
              >
                USDC
              </button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
