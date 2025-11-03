// Injected Script - Runs in page context to access window.ethereum
console.log('🔐 ChainExplain: Injector loaded')

// Store pending transactions
const pendingTxs = new Map()

// Check if MetaMask exists
if (typeof window.ethereum !== 'undefined') {
  console.log('✅ MetaMask detected, hooking into transactions...')
  
  // Store original request method
  const originalRequest = window.ethereum.request.bind(window.ethereum)
  
  // Override ethereum.request to intercept transactions
  window.ethereum.request = async function(args) {
    console.log('🔍 Ethereum request:', args.method)
    
    // Intercept transaction sends
    if (args.method === 'eth_sendTransaction' && args.params && args.params[0]) {
      const tx = args.params[0]
      const contractAddress = tx.to
      
      if (contractAddress) {
        console.log('📝 Transaction to contract:', contractAddress)
        
        // Generate unique ID for this transaction
        const txId = Date.now() + Math.random()
        
        // Create a promise that will resolve when user makes decision
        const userDecision = new Promise((resolve) => {
          pendingTxs.set(txId, { resolve, tx })
        })
        
        // Send to content script for analysis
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
        
        // Wait for user decision
        const decision = await userDecision
        
        if (decision === 'reject') {
          console.log('🛑 Transaction rejected by user')
          throw new Error('Transaction rejected by ChainExplain')
        }
        
        console.log('✅ User approved transaction, proceeding...')
      }
    }
    
    // Call original request
    return originalRequest(args)
  }
  
  // Listen for user decisions
  window.addEventListener('message', (event) => {
    if (event.source !== window) return
    
    if (event.data.type === 'CHAINEXPLAIN_USER_DECISION') {
      const { txId, decision } = event.data
      const pending = pendingTxs.get(txId)
      
      if (pending) {
        pending.resolve(decision)
        pendingTxs.delete(txId)
      }
    }
  })
  
  console.log('✅ ChainExplain protection active!')
} else {
  console.warn('⚠️ No MetaMask detected')
}
