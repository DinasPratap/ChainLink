import { Brain, Shield } from 'lucide-react'

export function Hero() {
  return (
    <div className="text-center mb-12">
      <div className="flex items-center justify-center gap-3 mb-4">
        <Brain className="w-16 h-16 text-white animate-pulse" />
        <h1 className="text-6xl font-bold text-white">ChainExplain</h1>
      </div>
      <p className="text-xl text-white/90 max-w-2xl mx-auto">
        AI-Powered Smart Contract Security Scanner
      </p>
      <div className="flex items-center justify-center gap-2 mt-4">
        <Shield className="w-5 h-5 text-green-300" />
        <span className="text-white/80">
          Protect yourself from scams before you click approve
        </span>
      </div>
    </div>
  )
}
