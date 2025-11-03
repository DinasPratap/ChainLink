import { Sparkles, Shield, Zap, Eye } from 'lucide-react'
import { Card } from './ui/Card'

const features = [
  {
    icon: Sparkles,
    title: 'AI-Powered Analysis',
    description: 'Uses Google Gemini to explain contract behavior in simple English'
  },
  {
    icon: Eye,
    title: 'Real-time Detection',
    description: 'Identifies vulnerabilities like delegatecall, selfdestruct, and more'
  },
  {
    icon: Shield,
    title: 'Pre-Transaction Warnings',
    description: 'Alerts you before interacting with risky contracts'
  },
  {
    icon: Zap,
    title: 'Instant Results',
    description: 'Get security analysis in seconds, not hours'
  }
]

export function Features() {
  return (
    <div className="max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold text-white text-center mb-8">
        ✨ Features
      </h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature) => (
          <Card key={feature.title} className="p-6 bg-white/90 backdrop-blur hover:bg-white transition">
            <feature.icon className="w-10 h-10 text-purple-600 mb-4" />
            <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
            <p className="text-gray-600 text-sm">{feature.description}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
