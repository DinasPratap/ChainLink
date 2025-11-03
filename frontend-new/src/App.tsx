import { useState } from 'react'
import { Hero } from './components/Hero'
import { AnalyzeSection } from './components/AnalyzeSection'
import { Features } from './components/Features'
import { AnalysisPopup } from './components/AnalysisPopup'
import { ComponentShowcase } from './components/ComponentShowcase'
import { WalletProvider } from './contexts/WalletContext'
import type { ContractAnalysis } from './types'

function App() {
  const [analysis, setAnalysis] = useState<ContractAnalysis | null>(null)

  return (
    <WalletProvider>
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-violet-600 to-indigo-700">
        <div className="container mx-auto px-4 py-8">
          <Hero />
          
          {/* Component Showcase */}
          <ComponentShowcase />
          
          <AnalyzeSection onAnalysisComplete={setAnalysis} />
          <Features />
        </div>
        
        {analysis && (
          <AnalysisPopup 
            analysis={analysis} 
            onClose={() => setAnalysis(null)} 
          />
        )}
      </div>
    </WalletProvider>
  )
}

export default App
