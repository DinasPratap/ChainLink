// Injected Script - Runs in page context to access window.ethereum
console.log('🔐 ChainExplain: Injector loaded')

// Store pending transactions
const pendingTxs = new Map()

// Function to hook into ethereum
function hookEthereum() {
  if (typeof window.ethereum === 'undefined') {
    return false
  }

  // Flag to prevent double-hooking
  if (window.ethereum._chainexplainHooked) {
    return true
  }

  console.log('✅ MetaMask detected, hooking into transactions...')
  window.ethereum._chainexplainHooked = true

  // Store original request method
  const originalRequest = window.ethereum.request.bind(window.ethereum)

  // Override ethereum.request to intercept transactions AND wallet connections
  window.ethereum.request = async function (args) {
    console.log('🔍 Ethereum request:', args.method)

    // ============================================
    // 1. INTERCEPT WALLET CONNECTION REQUESTS
    // ============================================
    if (args.method === 'eth_requestAccounts' || args.method === 'wallet_requestPermissions') {
      console.log('🔌 Wallet connection request detected!')
      console.log('   Website:', window.location.hostname)

      // Check for cooldown
      const lastRejection = window.chainexplain_lastRejection || 0
      if (Date.now() - lastRejection < 2000) { // 2 second cooldown
        console.log('🛑 Auto-rejecting due to cooldown')
        throw new Error('Connection rejected by ChainExplain (Cooldown)')
      }

      const txId = Date.now() + Math.random()

      const userDecision = new Promise((resolve) => {
        pendingTxs.set(txId, { resolve, tx: null })
      })

      window.postMessage({
        type: 'CHAINEXPLAIN_DAPP_CONNECTION',
        payload: {
          txId,
          website: window.location.hostname,
          fullUrl: window.location.href,
          method: args.method,
          timestamp: new Date().toISOString()
        }
      }, '*')

      const decision = await userDecision

      if (decision === 'reject') {
        console.log('🛑 Connection rejected by user')
        window.chainexplain_lastRejection = Date.now()
        throw new Error('Connection rejected by ChainExplain')
      }

      console.log('✅ User approved connection')
    }

    // ============================================
    // 2. INTERCEPT CONTRACT TRANSACTIONS
    // ============================================
    if (args.method === 'eth_sendTransaction' && args.params?.[0]) {
      const tx = args.params[0]
      const contractAddress = tx.to

      if (contractAddress && tx.data && tx.data !== '0x') {
        console.log('📝 Contract interaction detected!')
        console.log('   Contract:', contractAddress)

        const txId = Date.now() + Math.random()

        const userDecision = new Promise((resolve) => {
          pendingTxs.set(txId, { resolve, tx })
        })

        window.postMessage({
          type: 'CHAINEXPLAIN_TX_DETECTED',
          payload: {
            txId,
            contractAddress,
            method: args.method,
            from: tx.from,
            data: tx.data,
            value: tx.value
          }
        }, '*')

        const decision = await userDecision

        if (decision === 'reject') {
          console.log('🛑 Transaction rejected by user')
          throw new Error('Transaction rejected by ChainExplain')
        }

        console.log('✅ User approved transaction')
      }
    }

    // Call original request
    return originalRequest(args)
  }

  console.log('👀 ChainExplain monitoring:', window.location.hostname)
  console.log('✅ Protection active!')
  return true
}

// Listen for user decisions
window.addEventListener('message', (event) => {
  if (event.source !== window) return

  if (event.data.type === 'CHAINEXPLAIN_USER_DECISION') {
    console.log('📨 Received user decision:', event.data)
    const { txId, decision } = event.data
    const pending = pendingTxs.get(txId)

    if (pending) {
      console.log(`✅ Resolving pending transaction ${txId} with decision: ${decision}`)
      pending.resolve(decision)
      pendingTxs.delete(txId)
    } else {
      console.warn(`⚠️ No pending transaction found for txId: ${txId}`)
      console.log('Current pending transactions:', Array.from(pendingTxs.keys()))
    }
  }
})

// Try to hook immediately
if (!hookEthereum()) {
  console.log('⏳ Waiting for MetaMask...')

  // Poll for MetaMask more aggressively
  let attempts = 0
  const checkInterval = setInterval(() => {
    attempts++
    if (hookEthereum()) {
      clearInterval(checkInterval)
      console.log('✅ MetaMask hooked after', attempts * 100, 'ms')
    } else if (attempts >= 100) { // Wait up to 10 seconds
      console.warn('⚠️ MetaMask not detected after 10 seconds')
      clearInterval(checkInterval)
    }
  }, 100)

  // Listen for MetaMask initialization event
  window.addEventListener('ethereum#initialized', () => {
    console.log('📡 ethereum#initialized event received')
    hookEthereum()
  }, { once: true })

  // Watch for window.ethereum property being set
  let _ethereum
  Object.defineProperty(window, 'ethereum', {
    get() {
      return _ethereum
    },
    set(value) {
      console.log('📡 window.ethereum property set!')
      _ethereum = value
      setTimeout(() => hookEthereum(), 10) // Small delay to ensure it's ready
    },
    configurable: true
  })
}
