// Popup script
console.log('ChainExplain popup loaded')

// Load stats from storage
chrome.storage.local.get(['analyzedCount', 'blockedCount'], (result) => {
  document.getElementById('analyzed-count').textContent = result.analyzedCount || 0
  document.getElementById('blocked-count').textContent = result.blockedCount || 0
})

// Analyze button
const analyzeBtn = document.getElementById('analyze-btn')
const analyzeBtnText = document.getElementById('analyze-btn-text')
const analyzeBtnLoader = document.getElementById('analyze-btn-loader')
const contractInput = document.getElementById('contract-input')
const resultMessage = document.getElementById('result-message')

// Try to find contract address from current page URL
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  if (tabs[0] && tabs[0].url) {
    const url = tabs[0].url
    const addressMatch = url.match(/0x[a-fA-F0-9]{40}/)
    if (addressMatch) {
      contractInput.value = addressMatch[0]
      contractInput.placeholder = 'Found in URL'
    } else {
      contractInput.placeholder = 'Paste contract address (0x...)'
    }
  }
})

analyzeBtn.addEventListener('click', async () => {
  const address = contractInput.value.trim()
  
  if (!address) {
    resultMessage.style.display = 'block'
    resultMessage.className = 'result-error'
    resultMessage.innerHTML = '<strong>⚠️ Please enter a contract address</strong>'
    return
  }
  
  // Validate address format
  if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
    resultMessage.style.display = 'block'
    resultMessage.className = 'result-error'
    resultMessage.innerHTML = '<strong>⚠️ Invalid address format</strong><br><small>Must be 0x followed by 40 hex characters</small>'
    return
  }
  
  // Show loading state
  analyzeBtn.disabled = true
  analyzeBtnText.style.display = 'none'
  analyzeBtnLoader.style.display = 'inline'
  resultMessage.style.display = 'none'
  
  // Send message to background script
  chrome.runtime.sendMessage({
    type: 'ANALYZE_CONTRACT',
    contractAddress: address
  }, (response) => {
    // Hide loading state
    analyzeBtn.disabled = false
    analyzeBtnText.style.display = 'inline'
    analyzeBtnLoader.style.display = 'none'
    
    // Show result
    resultMessage.style.display = 'block'
    
    if (response && response.success) {
      const analysis = response.analysis
      resultMessage.className = 'result-success'
      resultMessage.innerHTML = `
        <strong>✅ Analysis Complete!</strong><br>
        <strong style="font-size: 15px; color: #111827;">${analysis.contract_name || 'Contract'}</strong><br>
        Risk Level: <strong>${analysis.risk_level}</strong><br>
        <small style="opacity: 0.8;">${analysis.address.slice(0, 10)}...${analysis.address.slice(-8)}</small>
        ${analysis.summary ? `<br><br><small style="line-height: 1.4;">${analysis.summary.slice(0, 100)}...</small>` : ''}
      `
      
      // Update stats
      chrome.storage.local.get(['analyzedCount'], (result) => {
        const count = (result.analyzedCount || 0) + 1
        chrome.storage.local.set({ analyzedCount: count })
        document.getElementById('analyzed-count').textContent = count
      })
    } else {
      resultMessage.className = 'result-error'
      resultMessage.innerHTML = `
        <strong>❌ Analysis Failed</strong><br>
        <small>${response?.error || 'Make sure backend is running on port 3000'}</small>
      `
    }
  })
})

// Listen for updates
chrome.storage.onChanged.addListener((changes) => {
  if (changes.analyzedCount) {
    document.getElementById('analyzed-count').textContent = changes.analyzedCount.newValue
  }
  if (changes.blockedCount) {
    document.getElementById('blocked-count').textContent = changes.blockedCount.newValue
  }
})
