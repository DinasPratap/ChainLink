import type { ReactNode } from 'react'
import { createContext, useContext, useState, useEffect } from 'react'
import { BrowserProvider } from 'ethers'

interface WalletContextType {
  address: string | null
  isConnected: boolean
  isProtected: boolean
  connect: () => Promise<void>
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null)
  const [isProtected, setIsProtected] = useState(false)

  const isConnected = !!address

  // Check for MetaMask on mount
  useEffect(() => {
    checkMetaMask()
  }, [])

  async function checkMetaMask() {
    if (typeof window.ethereum !== 'undefined') {
      console.log('✅ MetaMask detected!')
      // Check if already connected
      try {
        const provider = new BrowserProvider(window.ethereum)
        const accounts = await provider.listAccounts()
        if (accounts.length > 0) {
          setAddress(accounts[0].address)
        }
      } catch (error) {
        console.error('Error checking wallet:', error)
      }
    } else {
      console.warn('⚠️ MetaMask not detected')
    }
  }

  async function connect() {
    if (typeof window.ethereum === 'undefined') {
      alert('⚠️ Please install MetaMask to use this feature!')
      return
    }

    try {
      const provider = new BrowserProvider(window.ethereum)
      const accounts = await provider.send('eth_requestAccounts', [])
      
      if (accounts.length > 0) {
        setAddress(accounts[0])
        setIsProtected(true)
        console.log('✅ Wallet connected:', accounts[0])
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error)
      alert('Failed to connect wallet. Please try again.')
    }
  }

  return (
    <WalletContext.Provider value={{ address, isConnected, isProtected, connect }}>
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}
