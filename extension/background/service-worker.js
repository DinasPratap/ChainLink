// Background Service Worker - Handles API calls and persistence
console.log('🚀 ChainExplain: Background service worker started')

const API_BASE = 'http://localhost:3000'

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'ANALYZE_CONTRACT') {
    console.log('📊 Analyzing contract:', message.contractAddress)
    
    // Fetch analysis from our backend
    analyzeContract(message.contractAddress)
      .then(analysis => {
        console.log('✅ Analysis complete:', analysis)
        sendResponse({ success: true, analysis })
        
        // Show notification
        chrome.notifications.create({
          type: 'basic',
          iconUrl: '../icons/icon48.png',
          title: `ChainExplain: ${analysis.risk_level} Risk Detected`,
          message: `Contract ${message.contractAddress.slice(0, 10)}... analyzed`
        })
      })
      .catch(error => {
        console.error('❌ Analysis failed:', error)
        sendResponse({ success: false, error: error.message })
      })
    
    // Return true to indicate async response
    return true
  }
})

async function analyzeContract(address) {
  try {
    const response = await fetch(`${API_BASE}/analyze/${address}`)
    
    if (!response.ok) {
      throw new Error('Failed to analyze contract')
    }
    
    return await response.json()
  } catch (error) {
    console.error('Error analyzing contract:', error)
    throw error
  }
}

// Check if backend is running on install
chrome.runtime.onInstalled.addListener(async () => {
  console.log('🎉 ChainExplain installed!')
  
  try {
    const response = await fetch(`${API_BASE}/health`)
    if (response.ok) {
      console.log('✅ Backend connected')
    }
  } catch (error) {
    console.warn('⚠️ Backend not reachable. Make sure the backend is running on port 3000')
  }
})
