import { useState } from 'react'
import { Button } from './ui/Button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/Card'
import { Input } from './ui/Input'

export function ComponentShowcase() {
  const [inputValue, setInputValue] = useState('')
  const [clickCount, setClickCount] = useState(0)

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 py-12">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-white">
          🎨 shadcn/ui Component Showcase
        </h1>
        <p className="text-purple-100 text-lg">
          Explore beautiful, accessible components built with Radix UI & Tailwind CSS
        </p>
      </div>

      {/* Button Variants */}
      <Card className="backdrop-blur-sm bg-white/95">
        <CardHeader>
          <CardTitle>Button Variants</CardTitle>
          <CardDescription>
            Multiple button styles for different use cases
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setClickCount(c => c + 1)}>
              Default Button
            </Button>
            <Button variant="destructive">
              Destructive
            </Button>
            <Button variant="outline">
              Outline
            </Button>
            <Button variant="secondary">
              Secondary
            </Button>
            <Button variant="ghost">
              Ghost
            </Button>
            <Button variant="link">
              Link
            </Button>
          </div>
          
          <div className="flex gap-3 items-center">
            <Button size="sm">Small</Button>
            <Button size="default">Default</Button>
            <Button size="lg">Large</Button>
            <Button size="icon">🚀</Button>
          </div>

          <div className="flex gap-3">
            <Button disabled>Disabled</Button>
            <Button variant="outline" disabled>Disabled Outline</Button>
          </div>
        </CardContent>
        <CardFooter className="text-sm text-gray-600">
          Button clicked {clickCount} times
        </CardFooter>
      </Card>

      {/* Input Examples */}
      <Card className="backdrop-blur-sm bg-white/95">
        <CardHeader>
          <CardTitle>Input Fields</CardTitle>
          <CardDescription>
            Text inputs with various configurations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Basic Input</label>
            <Input 
              placeholder="Type something..." 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Email Input</label>
            <Input type="email" placeholder="your@email.com" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Password Input</label>
            <Input type="password" placeholder="Enter password" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Disabled Input</label>
            <Input disabled placeholder="Disabled input" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Contract Address Input</label>
            <Input 
              type="text" 
              placeholder="0x..." 
              className="font-mono"
            />
          </div>
        </CardContent>
        <CardFooter className="text-sm text-gray-600">
          {inputValue ? `You typed: "${inputValue}"` : 'Start typing to see live updates'}
        </CardFooter>
      </Card>

      {/* Card Grid */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-white text-center">
          Card Layouts
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="backdrop-blur-sm bg-white/95">
            <CardHeader>
              <CardTitle>🔍 Analyze</CardTitle>
              <CardDescription>
                Smart contract analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-700">
                Examine contract code for vulnerabilities and risks using AI-powered detection.
              </p>
            </CardContent>
            <CardFooter>
              <Button className="w-full">Start Analysis</Button>
            </CardFooter>
          </Card>

          <Card className="backdrop-blur-sm bg-white/95">
            <CardHeader>
              <CardTitle>🛡️ Protect</CardTitle>
              <CardDescription>
                Real-time protection
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-700">
                Monitor your wallet transactions and get instant alerts for suspicious contracts.
              </p>
            </CardContent>
            <CardFooter>
              <Button variant="secondary" className="w-full">
                Enable Protection
              </Button>
            </CardFooter>
          </Card>

          <Card className="backdrop-blur-sm bg-white/95">
            <CardHeader>
              <CardTitle>📊 Reports</CardTitle>
              <CardDescription>
                Detailed insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-700">
                View comprehensive reports of analyzed contracts and security findings.
              </p>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full">
                View Reports
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>

      {/* Interactive Demo Card */}
      <Card className="backdrop-blur-sm bg-white/95">
        <CardHeader>
          <CardTitle>🎮 Interactive Demo</CardTitle>
          <CardDescription>
            Combine inputs and buttons for a complete experience
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Input 
              placeholder="Enter contract address (0x...)" 
              className="flex-1 font-mono"
            />
            <Button>
              Analyze
            </Button>
          </div>

          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
            <h4 className="font-semibold text-purple-900 mb-2">💡 Pro Tip</h4>
            <p className="text-sm text-purple-700">
              Try pasting a contract address like <code className="bg-purple-100 px-1 rounded">0xdAC17F958D2ee523a2206206994597C13D831ec7</code> (USDT) to see analysis in action!
            </p>
          </div>

          <div className="flex gap-2">
            <Button variant="ghost" size="sm">Cancel</Button>
            <Button variant="outline" size="sm">Save Draft</Button>
            <Button size="sm">Submit Analysis</Button>
          </div>
        </CardContent>
      </Card>

      {/* Feature Cards */}
      <Card className="backdrop-blur-sm bg-gradient-to-br from-purple-500 to-violet-600 text-white border-0">
        <CardHeader>
          <CardTitle className="text-white">✨ Premium Features</CardTitle>
          <CardDescription className="text-purple-100">
            Unlock advanced capabilities
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">🤖</div>
            <div>
              <p className="font-semibold">AI-Powered Analysis</p>
              <p className="text-sm text-purple-100">Using Google Gemini 2.5 Flash</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">⚡</div>
            <div>
              <p className="font-semibold">Real-time Monitoring</p>
              <p className="text-sm text-purple-100">24/7 transaction surveillance</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">🔒</div>
            <div>
              <p className="font-semibold">Enhanced Security</p>
              <p className="text-sm text-purple-100">Multi-layer threat detection</p>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button variant="secondary" className="w-full">
            Upgrade to Premium
          </Button>
        </CardFooter>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="backdrop-blur-sm bg-white/95 text-center">
          <CardHeader>
            <CardTitle className="text-3xl">1,234</CardTitle>
            <CardDescription>Contracts Analyzed</CardDescription>
          </CardHeader>
        </Card>
        <Card className="backdrop-blur-sm bg-white/95 text-center">
          <CardHeader>
            <CardTitle className="text-3xl">98%</CardTitle>
            <CardDescription>Accuracy Rate</CardDescription>
          </CardHeader>
        </Card>
        <Card className="backdrop-blur-sm bg-white/95 text-center">
          <CardHeader>
            <CardTitle className="text-3xl">567</CardTitle>
            <CardDescription>Threats Blocked</CardDescription>
          </CardHeader>
        </Card>
        <Card className="backdrop-blur-sm bg-white/95 text-center">
          <CardHeader>
            <CardTitle className="text-3xl">24/7</CardTitle>
            <CardDescription>Protection Active</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  )
}
