// Background Service Worker - Handles API calls and persistence
console.log('🚀 ChainExplain: Background service worker started')

const API_BASE = 'http://localhost:3000'

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // ============================================
  // 1. ANALYZE DAPP/WEBSITE
  // ============================================
  if (message.type === 'ANALYZE_DAPP') {
    console.log('🌐 Analyzing dApp:', message.website)

    // For now, return a simple analysis based on known sites
    analyzeDApp(message.website, message.fullUrl)
      .then(analysis => {
        console.log('✅ dApp analysis complete:', analysis)
        sendResponse({ success: true, analysis })
      })
      .catch(error => {
        console.error('❌ dApp analysis failed:', error)
        sendResponse({ success: false, error: error.message })
      })

    // Return true to indicate async response
    return true
  }

  // ============================================
  // 2. ANALYZE CONTRACT
  // ============================================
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

async function analyzeDApp(website, fullUrl) {
  console.log('🔍 Calling backend API for dApp analysis...');

  try {
    const response = await fetch(`${API_BASE}/analyze-dapp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ website, fullUrl }),
    });

    if (!response.ok) {
      throw new Error(`Backend returned ${response.status}`);
    }

    const analysis = await response.json();
    console.log('✅ AI dApp analysis received:', analysis);
    return analysis;
  } catch (error) {
    console.error('❌ AI dApp analysis failed, using fallback:', error);

    // Fallback to basic analysis if AI fails
    return {
      website,
      fullUrl,
      verified: false,
      safety_summary: `⚠️ Unable to verify this website with AI. Please check the URL carefully for typos and ensure it's the legitimate site you intend to visit.`,
    };
  }
}

async function analyzeContract(address) {
  console.log('📊 Fetching from:', `${API_BASE}/analyze/${address}`)

  try {
    const response = await fetch(`${API_BASE}/analyze/${address}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    })

    console.log('Response status:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Backend error:', errorText)
      throw new Error(`Backend returned ${response.status}: ${errorText}`)
    }

    const data = await response.json()
    console.log('✅ Analysis received:', data)
    return data
  } catch (error) {
    console.error('❌ Error analyzing contract:', error)
    console.error('Error details:', {
      message: error.message,
      name: error.name,
      stack: error.stack
    })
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
