import { Wallet, CheckCircle } from 'lucide-react'
import { Button } from './ui/Button'
import { useWallet } from '../contexts/WalletContext'
import { shortenAddress } from '../lib/utils'

export function WalletConnect() {
  const { address, isConnected, isProtected, connect } = useWallet()

  return (
    <div className="space-y-4">
      {!isConnected ? (
        <Button onClick={connect} className="w-full" size="lg">
          <Wallet className="w-5 h-5 mr-2" />
          Connect Wallet
        </Button>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="font-semibold text-green-900">Wallet Connected</span>
          </div>
          <div className="text-sm text-gray-700">
            <strong>Address:</strong> <code className="bg-gray-100 px-2 py-1 rounded">{shortenAddress(address!)}</code>
          </div>
          {isProtected && (
            <div className="mt-2 text-sm text-green-700">
              ✅ ChainExplain protection is active!
            </div>
          )}
        </div>
      )}
    </div>
  )
}
