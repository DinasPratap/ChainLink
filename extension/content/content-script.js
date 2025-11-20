// Content Script - Injected into every webpage
console.log('🧠 ChainExplain: Content script loaded on', window.location.hostname)

// Inject our script into the page context IMMEDIATELY (to access window.ethereum)
const script = document.createElement('script')
script.src = chrome.runtime.getURL('injected/injector.js')
script.onload = function () {
  console.log('✅ Injector script loaded and removed from DOM')
  this.remove()
}
script.onerror = function () {
  console.error('❌ Failed to load injector script')
}
  // Inject into document as early as possible
  ; (document.head || document.documentElement).prepend(script)

// Log that we're ready
console.log('👀 ChainExplain is watching for MetaMask on', window.location.hostname)

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CHECK_CURRENT_SITE') {
    console.log('🔍 Manual site check requested from popup')
    checkCurrentSite()
    sendResponse({ success: true })
    return true // Keep channel open for async response
  }
  return false
})

// Listen for messages from injected script
window.addEventListener('message', async (event) => {
  // Only accept messages from same window
  if (event.source !== window) return

  // ============================================
  // 1. HANDLE DAPP CONNECTION REQUESTS
  // ============================================
  if (event.data.type === 'CHAINEXPLAIN_DAPP_CONNECTION') {
    console.log('🔌 dApp connection request intercepted:', event.data.payload)

    const { website, fullUrl } = event.data.payload

    // Show loading overlay
    showDAppLoadingOverlay(website)

    // Analyze the dApp/website
    chrome.runtime.sendMessage({
      type: 'ANALYZE_DAPP',
      website,
      fullUrl
    }, (response) => {
      // Remove loading overlay
      const loadingOverlay = document.getElementById('chainexplain-loading')
      if (loadingOverlay) loadingOverlay.remove()

      if (response && response.analysis) {
        // Show dApp warning popup
        showDAppWarningOverlay(response.analysis, event.data.payload)
      } else {
        // Show error
        showErrorOverlay(response?.error || 'dApp analysis failed')
        // Auto-approve on error (fallback)
        setTimeout(() => {
          window.postMessage({
            type: 'CHAINEXPLAIN_USER_DECISION',
            decision: 'approve',
            txId: event.data.payload.txId
          }, '*')
        }, 3000)
      }
    })
  }

  // ============================================
  // 2. HANDLE CONTRACT TRANSACTION DETECTION
  // ============================================
  if (event.data.type === 'CHAINEXPLAIN_TX_DETECTED') {
    console.log('🔍 Transaction detected:', event.data.payload)

    const { contractAddress, method, from } = event.data.payload

    // Show loading overlay first
    showLoadingOverlay(contractAddress)

    // Send to background script for analysis
    chrome.runtime.sendMessage({
      type: 'ANALYZE_CONTRACT',
      contractAddress,
      method,
      from
    }, (response) => {
      // Remove loading overlay
      const loadingOverlay = document.getElementById('chainexplain-loading')
      if (loadingOverlay) loadingOverlay.remove()

      if (response && response.analysis) {
        // Show warning popup on the page
        showWarningOverlay(response.analysis, event.data.payload)
      } else {
        // Show error
        showErrorOverlay(response?.error || 'Analysis failed')
      }
    })
  }
})

// Show warning overlay on the page
function showWarningOverlay(analysis, txData) {
  // Remove any existing overlay
  const existing = document.getElementById('chainexplain-overlay')
  if (existing) existing.remove()

  const overlay = document.createElement('div')
  overlay.id = 'chainexplain-overlay'
  overlay.innerHTML = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Euclid+Circular+A:wght@400;500;600;700&display=swap');
      
      #chainexplain-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0, 0, 0, 0.7);
        backdrop-filter: blur(4px);
        z-index: 999999;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: 'Euclid Circular A', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        animation: chainexplain-fadein 0.2s ease-out;
      }
      
      @keyframes chainexplain-fadein {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      
      @keyframes chainexplain-slidein {
        from { 
          opacity: 0;
          transform: translateY(10px);
        }
        to { 
          opacity: 1;
          transform: translateY(0);
        }
      }
      
      .chainexplain-modal {
        background: #ffffff;
        border-radius: 16px;
        max-width: 420px;
        width: 90%;
        max-height: 90vh;
        overflow: hidden;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1), 0 10px 40px rgba(0, 0, 0, 0.15);
        animation: chainexplain-slidein 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        display: flex;
        flex-direction: column;
      }
      
      .chainexplain-header {
        padding: 20px 24px;
        border-bottom: 1px solid #e7e7e7;
        background: #ffffff;
      }
      
      .chainexplain-header-top {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 8px;
      }
      
      .chainexplain-icon {
        font-size: 28px;
      }
      
      .chainexplain-header h2 {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        color: #24292e;
        letter-spacing: -0.01em;
      }
      
      .chainexplain-header p {
        margin: 0;
        color: #6a737d;
        font-size: 13px;
        font-weight: 400;
      }
      
      .chainexplain-body {
        padding: 0;
        overflow-y: auto;
        flex: 1;
      }
      
      .chainexplain-body::-webkit-scrollbar {
        width: 6px;
      }
      
      .chainexplain-body::-webkit-scrollbar-track {
        background: transparent;
      }
      
      .chainexplain-body::-webkit-scrollbar-thumb {
        background: #d1d5db;
        border-radius: 3px;
      }
      
      .chainexplain-body::-webkit-scrollbar-thumb:hover {
        background: #9ca3af;
      }
      
      .chainexplain-field {
        padding: 16px 24px;
        border-bottom: 1px solid #f3f4f6;
      }
      
      .chainexplain-field:last-child {
        border-bottom: none;
      }
      
      .chainexplain-field strong {
        display: block;
        color: #24292e;
        font-size: 12px;
        font-weight: 600;
        margin-bottom: 8px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      
      .chainexplain-field p {
        color: #586069;
        font-size: 14px;
        margin: 0;
        line-height: 1.5;
      }
      
      .chainexplain-badge {
        display: inline-flex;
        align-items: center;
        padding: 6px 12px;
        border-radius: 16px;
        font-weight: 600;
        font-size: 12px;
        letter-spacing: 0.3px;
      }
      
      .chainexplain-badge.high {
        background: #fef2f2;
        color: #dc2626;
        border: 1px solid #fecaca;
      }
      
      .chainexplain-badge.medium {
        background: #fffbeb;
        color: #d97706;
        border: 1px solid #fde68a;
      }
      
      .chainexplain-badge.low {
        background: #f0fdf4;
        color: #16a34a;
        border: 1px solid #bbf7d0;
      }
      
      .chainexplain-actions {
        padding: 16px 24px;
        border-top: 1px solid #e7e7e7;
        display: flex;
        gap: 12px;
        background: #ffffff;
      }
      
      .chainexplain-btn {
        flex: 1;
        padding: 12px 16px;
        border: none;
        border-radius: 24px;
        font-weight: 600;
        font-size: 14px;
        cursor: pointer;
        transition: all 0.15s ease;
        font-family: 'Euclid Circular A', sans-serif;
      }
      
      .chainexplain-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      
      .chainexplain-btn-primary {
        background: #037dd6;
        color: white;
        border: 1px solid #037dd6;
      }
      
      .chainexplain-btn-primary:hover:not(:disabled) {
        background: #0260a4;
        border-color: #0260a4;
      }
      
      .chainexplain-btn-primary:active:not(:disabled) {
        transform: scale(0.98);
      }
      
      .chainexplain-btn-secondary {
        background: #ffffff;
        color: #037dd6;
        border: 1px solid #d6d9dc;
      }
      
      .chainexplain-btn-secondary:hover:not(:disabled) {
        background: #f2f4f6;
        border-color: #bbc0c5;
      }
      
      .chainexplain-btn-secondary:active:not(:disabled) {
        transform: scale(0.98);
      }
      
      .chainexplain-risk-flags {
        list-style: none;
        padding: 0;
        margin: 8px 0 0 0;
      }
      
      .chainexplain-risk-flags li {
        padding: 6px 0;
        color: #dc2626;
        font-size: 13px;
        line-height: 1.5;
        display: flex;
        align-items: flex-start;
        gap: 8px;
      }
      
      .chainexplain-risk-flags li:before {
        content: "⚠️";
        flex-shrink: 0;
      }
      
      .chainexplain-info-box {
        background: #f6f9fc;
        border: 1px solid #e7e7e7;
        border-radius: 8px;
        padding: 12px;
        margin-top: 8px;
      }
      
      .chainexplain-warning-box {
        background: #fffbeb;
        border: 1px solid #fde68a;
        border-left: 3px solid #f59e0b;
        border-radius: 8px;
        padding: 12px;
        margin-top: 8px;
      }
      
      .chainexplain-danger-box {
        background: #fef2f2;
        border: 1px solid #fecaca;
        border-left: 3px solid #ef4444;
        border-radius: 8px;
        padding: 12px;
        margin-top: 8px;
      }
      
      .chainexplain-success-box {
        background: #f0fdf4;
        border: 1px solid #bbf7d0;
        border-left: 3px solid #22c55e;
        border-radius: 8px;
        padding: 12px;
        margin-top: 8px;
      }
    </style>
    <div class="chainexplain-modal">
      <div class="chainexplain-header risk-${analysis.risk_level.toLowerCase()}">
        <span class="chainexplain-icon">${getRiskIcon(analysis.risk_level)}</span>
        <div>
          <h2 style="margin: 0; font-size: 20px; color: #111827;">ChainExplain Security Alert</h2>
          <p style="margin: 4px 0 0 0; color: #6b7280; font-size: 13px;">
            ${analysis.contract_name || 'Unknown Contract'} Analysis
          </p>
        </div>
      </div>
      
      <div class="chainexplain-body">
        <div class="chainexplain-field">
          <strong>📝 Contract Name</strong>
          <p style="font-size: 16px; font-weight: 600; color: #111827;">
            ${analysis.contract_name || 'Unknown Contract'}
          </p>
        </div>
        
        <div class="chainexplain-field">
          <strong>Contract Address</strong>
          <p style="font-family: monospace; word-break: break-all;">${analysis.address}</p>
        </div>
        
        <div class="chainexplain-field">
          <strong>Verification Status</strong>
          <p>${analysis.verified ? '✅ Verified on Etherscan' : '❌ Not Verified'}</p>
        </div>
        
        <div class="chainexplain-field">
          <strong>Risk Level</strong>
          <span class="chainexplain-badge ${analysis.risk_level.toLowerCase()}">${analysis.risk_level}</span>
        </div>
        
        ${analysis.risk_flags.length > 0 ? `
          <div class="chainexplain-field">
            <strong>⚠️ Detected Risks</strong>
            <ul class="chainexplain-risk-flags">
              ${analysis.risk_flags.map(flag => `<li>${flag}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        
        ${analysis.summary ? `
          <div class="chainexplain-field">
            <strong>🤖 AI Security Analysis</strong>
            <div class="chainexplain-info-box" style="color: #24292e; font-size: 14px; line-height: 1.6;">
              ${analysis.summary}
            </div>
          </div>
        ` : ''}
        
        ${analysis.ai_reason ? `
          <div class="chainexplain-field">
            <strong>📋 Why This Risk Level?</strong>
            <p>${analysis.ai_reason}</p>
          </div>
        ` : ''}
        
        ${analysis.ai_pros && analysis.ai_pros.length > 0 ? `
          <div class="chainexplain-field">
            <strong>✅ Pros</strong>
            <ul style="margin: 8px 0 0 0; padding-left: 20px; color: #16a34a; font-size: 13px; line-height: 1.7; list-style: disc;">
              ${analysis.ai_pros.map(pro => `<li style="padding: 3px 0;">${pro}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        
        ${analysis.ai_cons && analysis.ai_cons.length > 0 ? `
          <div class="chainexplain-field">
            <strong>⚠️ Cons</strong>
            <ul style="margin: 8px 0 0 0; padding-left: 20px; color: #dc2626; font-size: 13px; line-height: 1.7; list-style: disc;">
              ${analysis.ai_cons.map(con => `<li style="padding: 3px 0;">${con}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        
        ${analysis.ai_recommendation ? `
          <div class="chainexplain-field">
            <strong>💡 AI Recommendation</strong>
            <div class="chainexplain-info-box" style="color: #24292e; font-size: 14px; line-height: 1.6; font-weight: 500;">
              ${analysis.ai_recommendation}
            </div>
          </div>
        ` : ''}
      </div>
      
      <div class="chainexplain-actions">
        <button class="chainexplain-btn chainexplain-btn-secondary" id="chainexplain-reject-btn">
          🛑 Reject Transaction
        </button>
        <button class="chainexplain-btn chainexplain-btn-primary" id="chainexplain-proceed-btn">
          ✅ I Understand, Proceed
        </button>
      </div>
    </div>
  `

  document.body.appendChild(overlay)

  // Add event listeners (not inline onclick)
  const rejectBtn = document.getElementById('chainexplain-reject-btn')
  const proceedBtn = document.getElementById('chainexplain-proceed-btn')

  rejectBtn.addEventListener('click', () => {
    console.log('🛑 User rejected transaction, txId:', txData.txId)
    overlay.remove()
    window.postMessage({
      type: 'CHAINEXPLAIN_USER_DECISION',
      decision: 'reject',
      txId: txData.txId
    }, '*')
    console.log('✅ Rejection message sent')
  })

  proceedBtn.addEventListener('click', () => {
    console.log('✅ User approved transaction, txId:', txData.txId)
    overlay.remove()
    window.postMessage({
      type: 'CHAINEXPLAIN_USER_DECISION',
      decision: 'approve',
      txId: txData.txId
    }, '*')
    console.log('✅ Approval message sent')
  })
}

function getRiskIcon(level) {
  const icons = {
    'High': '🚨',
    'Medium': '⚠️',
    'Low': '✅'
  }
  return icons[level] || '🔍'
}

// Show loading overlay
function showDAppLoadingOverlay(website, txId) {
  const overlay = document.createElement('div')
  overlay.id = 'chainexplain-loading'
  overlay.innerHTML = `
    <style>
      #chainexplain-loading {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0, 0, 0, 0.7);
        backdrop-filter: blur(4px);
        z-index: 999999;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      }
      .chainexplain-loading-card {
        background: white;
        border-radius: 16px;
        padding: 40px;
        text-align: center;
        max-width: 400px;
        position: relative;
      }
      .chainexplain-close-btn {
        position: absolute;
        top: 16px;
        right: 16px;
        background: #f3f4f6;
        border: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        cursor: pointer;
        font-size: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
      }
      .chainexplain-close-btn:hover {
        background: #e5e7eb;
      }
      .chainexplain-loading-spinner {
        width: 60px;
        height: 60px;
        border: 4px solid #e5e7eb;
        border-top-color: #037dd6;
        border-radius: 50%;
        animation: chainexplain-spin 1s linear infinite;
        margin: 0 auto 20px;
      }
      @keyframes chainexplain-spin {
        to { transform: rotate(360deg); }
      }
    </style>
    <div class="chainexplain-loading-card">
      <button class="chainexplain-close-btn" id="chainexplain-cancel-btn">✕</button>
      <div class="chainexplain-loading-spinner"></div>
      <h3 style="margin: 0 0 12px 0; color: #24292e;">🔌 Analyzing dApp...</h3>
      <p style="margin: 0; color: #6a737d; font-size: 14px; word-break: break-all;">
        ${website}
      </p>
      <p style="margin: 12px 0 0 0; color: #037dd6; font-size: 13px; font-weight: 600;">
        ChainExplain is checking this website's safety
      </p>
    </div>
  `
  document.body.appendChild(overlay)

  // Add close button handler
  const closeBtn = document.getElementById('chainexplain-cancel-btn')
  closeBtn.addEventListener('click', () => {
    console.log('❌ User cancelled analysis')
    overlay.remove()
    // Send rejection to injected script
    if (txId) {
      window.postMessage({
        type: 'CHAINEXPLAIN_USER_DECISION',
        decision: 'reject',
        txId: txId
      }, '*')
    }
  })
}

// Show dApp warning overlay
function showDAppWarningOverlay(analysis, connectionData) {
  // Remove any existing overlay
  const existing = document.getElementById('chainexplain-overlay')
  if (existing) existing.remove()

  const overlay = document.createElement('div')
  overlay.id = 'chainexplain-overlay'
  overlay.innerHTML = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
      
      #chainexplain-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0, 0, 0, 0.85);
        backdrop-filter: blur(12px);
        z-index: 999999;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        animation: chainexplain-fadein 0.3s ease-out;
      }
      
      @keyframes chainexplain-fadein {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      
      @keyframes chainexplain-slidein {
        from { 
          opacity: 0;
          transform: translateY(20px) scale(0.95);
        }
        to { 
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
      
      .chainexplain-modal {
        background: linear-gradient(135deg, #1e1e2e 0%, #2a2a3e 100%);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 24px;
        max-width: 560px;
        width: 90%;\n        max-height: 85vh;
        overflow-y: auto;
        box-shadow: 0 25px 80px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.05);
        animation: chainexplain-slidein 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      }
      
      .chainexplain-modal::-webkit-scrollbar {
        width: 8px;
      }
      
      .chainexplain-modal::-webkit-scrollbar-track {
        background: rgba(255, 255, 255, 0.05);
        border-radius: 4px;
      }
      
      .chainexplain-modal::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.2);
        border-radius: 4px;
      }
      
      .chainexplain-modal::-webkit-scrollbar-thumb:hover {
        background: rgba(255, 255, 255, 0.3);
      }
      
      .chainexplain-header {
        padding: 28px 28px 24px 28px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        display: flex;
        align-items: center;
        gap: 16px;
        position: relative;
        overflow: hidden;
      }
      
      .chainexplain-header::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 100%;
        background: linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(37, 99, 235, 0.15) 100%);
        opacity: 0.5;
      }
      
      .chainexplain-icon {
        font-size: 40px;
        filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.3));
        position: relative;
        z-index: 1;
      }
      
      .chainexplain-header > div {
        position: relative;
        z-index: 1;
      }
      
      .chainexplain-header h2 {
        margin: 0;
        font-size: 22px;
        font-weight: 700;
        color: #ffffff;
        letter-spacing: -0.02em;
      }
      
      .chainexplain-header p {
        margin: 6px 0 0 0;
        color: rgba(255, 255, 255, 0.6);
        font-size: 13px;
        font-weight: 500;
      }
      
      .chainexplain-body {
        padding: 24px 28px;
      }
      
      .chainexplain-field {
        margin-bottom: 20px;
      }
      
      .chainexplain-field strong {
        display: block;
        color: rgba(255, 255, 255, 0.9);
        font-size: 13px;
        font-weight: 600;
        margin-bottom: 8px;
        letter-spacing: 0.01em;
      }
      
      .chainexplain-field p {
        color: rgba(255, 255, 255, 0.7);
        font-size: 14px;
        margin: 0;
        line-height: 1.6;
      }
      
      .chainexplain-actions {
        padding: 20px 28px 28px 28px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        display: flex;
        gap: 12px;
        background: rgba(0, 0, 0, 0.2);
      }
      
      .chainexplain-btn {
        flex: 1;
        padding: 14px 20px;
        border: none;
        border-radius: 12px;
        font-weight: 600;
        font-size: 14px;
        cursor: pointer;
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        position: relative;
        overflow: hidden;
        font-family: 'Inter', sans-serif;
      }
      
      .chainexplain-btn::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 0;
        height: 0;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.1);
        transform: translate(-50%, -50%);
        transition: width 0.6s, height 0.6s;
      }
      
      .chainexplain-btn:hover::before {
        width: 300px;
        height: 300px;
      }
      
      .chainexplain-btn-primary {
        background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
        color: white;
        box-shadow: 0 4px 16px rgba(124, 58, 237, 0.4);
      }
      
      .chainexplain-btn-primary:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(124, 58, 237, 0.5);
      }
      
      .chainexplain-btn-primary:active:not(:disabled) {
        transform: translateY(0);
      }
      
      .chainexplain-btn-secondary {
        background: rgba(255, 255, 255, 0.08);
        color: rgba(255, 255, 255, 0.9);
        border: 1px solid rgba(255, 255, 255, 0.15);
      }
      
      .chainexplain-btn-secondary:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 255, 255, 0.25);
      }
    </style>
    <div class="chainexplain-modal">
      <div class="chainexplain-header">
        <span class="chainexplain-icon">🔌</span>
        <div>
          <h2 style="margin: 0; font-size: 20px; color: #111827;">Wallet Connection Request</h2>
          <p style="margin: 4px 0 0 0; color: #6b7280; font-size: 13px;">dApp wants to connect</p>
        </div>
      </div>
      
      <div class="chainexplain-body">
        <div class="chainexplain-field">
          <strong>🌐 Website</strong>
          <p style="font-size: 16px; font-weight: 600; color: #111827;">${analysis.website}</p>
        </div>
        
        <div class="chainexplain-field">
          <strong>🔗 Full URL</strong>
          <p style="font-size: 12px; word-break: break-all; font-family: monospace;">${analysis.fullUrl}</p>
        </div>
        
        ${analysis.known_platform_name ? `
          <div class="chainexplain-field">
            <strong>🏷️ Platform</strong>
            <p style="font-size: 16px; font-weight: 600; color: #111827;">${analysis.known_platform_name} ${analysis.platform_type ? `(${analysis.platform_type})` : ''}</p>
          </div>
        ` : analysis.platform_type ? `
          <div class="chainexplain-field">
            <strong>🏷️ Platform Type</strong>
            <p style="font-size: 14px; color: #6b7280;">${analysis.platform_type}</p>
          </div>
        ` : ''}
        
        ${analysis.confidence ? `
          <div class="chainexplain-field">
            <strong>🎯 AI Confidence</strong>
            <span class="chainexplain-badge ${analysis.confidence.toLowerCase()}" style="background: ${analysis.confidence === 'High' ? '#dcfce7' : analysis.confidence === 'Medium' ? '#fef3c7' : '#fee2e2'}; color: ${analysis.confidence === 'High' ? '#166534' : analysis.confidence === 'Medium' ? '#92400e' : '#991b1b'};">${analysis.confidence}</span>
          </div>
        ` : ''}
        
        <div class="chainexplain-field">
          <strong>🤖 AI Safety Check</strong>
          <p style="line-height: 1.6; background: ${analysis.is_legitimate ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; padding: 14px; border-radius: 10px; border-left: 3px solid ${analysis.is_legitimate ? '#22c55e' : '#ef4444'}; color: rgba(255, 255, 255, 0.85);">
            ${analysis.safety_summary || 'This website is requesting access to your wallet. Only connect if you trust this site.'}
          </p>
        </div>
        
        ${analysis.warning_flags && analysis.warning_flags.length > 0 ? `
          <div class="chainexplain-field">
            <strong>🚨 Warning Flags</strong>
            <ul style="margin: 8px 0 0 0; padding-left: 20px; color: #fca5a5; font-size: 13px; line-height: 1.7;">
              ${analysis.warning_flags.map(flag => `<li style="padding: 4px 0;">${flag}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        
        ${analysis.specific_permissions && analysis.specific_permissions.length > 0 ? `
          <div class="chainexplain-field" style="background: rgba(245, 158, 11, 0.1); padding: 14px; border-radius: 10px; border-left: 3px solid #f59e0b;">
            <strong style="color: #fcd34d;">⚠️ What This Allows:</strong>
            <ul style="margin: 8px 0 0 0; padding-left: 20px; color: rgba(252, 211, 77, 0.9); font-size: 13px; line-height: 1.7;">
              ${analysis.specific_permissions.map(perm => `<li style="padding: 4px 0;">${perm}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        
        ${analysis.specific_risks && analysis.specific_risks.length > 0 ? `
          <div class="chainexplain-field" style="background: rgba(239, 68, 68, 0.1); padding: 14px; border-radius: 10px; border-left: 3px solid #ef4444;">
            <strong style="color: #fca5a5;">🚨 Specific Risks:</strong>
            <ul style="margin: 8px 0 0 0; padding-left: 20px; color: rgba(252, 165, 165, 0.9); font-size: 13px; line-height: 1.7;">
              ${analysis.specific_risks.map(risk => `<li style="padding: 4px 0;">${risk}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
      </div>
      
      <div class="chainexplain-actions">
        ${connectionData.manualCheck ? `
          <button class="chainexplain-btn chainexplain-btn-primary" id="chainexplain-close-btn" style="width: 100%;">
            ✅ Got It, Close
          </button>
        ` : `
          <button class="chainexplain-btn chainexplain-btn-secondary" id="chainexplain-reject-connection-btn">
            🛑 Reject Connection
          </button>
          <button class="chainexplain-btn chainexplain-btn-primary" id="chainexplain-approve-connection-btn">
            ✅ Connect Wallet
          </button>
        `}
      </div>
    </div>
  `

  document.body.appendChild(overlay)

  // Add event listeners (not inline onclick)
  if (connectionData.manualCheck) {
    const closeBtn = document.getElementById('chainexplain-close-btn')
    closeBtn.addEventListener('click', () => {
      console.log('🔍 Manual check closed')
      overlay.remove()
    })
  } else {
    const rejectBtn = document.getElementById('chainexplain-reject-connection-btn')
    const approveBtn = document.getElementById('chainexplain-approve-connection-btn')

    rejectBtn.addEventListener('click', () => {
      console.log('🛑 User rejected connection, txId:', connectionData.txId)
      overlay.remove()
      if (connectionData.txId) {
        window.postMessage({
          type: 'CHAINEXPLAIN_USER_DECISION',
          decision: 'reject',
          txId: connectionData.txId
        }, '*')
        console.log('✅ Rejection message sent to injected script')
      } else {
        console.error('❌ No txId found in connectionData:', connectionData)
      }
    })

    approveBtn.addEventListener('click', () => {
      console.log('✅ User approved connection, txId:', connectionData.txId)
      overlay.remove()
      if (connectionData.txId) {
        window.postMessage({
          type: 'CHAINEXPLAIN_USER_DECISION',
          decision: 'approve',
          txId: connectionData.txId
        }, '*')
        console.log('✅ Approval message sent to injected script')
      } else {
        console.error('❌ No txId found in connectionData:', connectionData)
      }
    })
  }
}

// Show loading overlay (for contracts)
function showLoadingOverlay(contractAddress, txId) {
  const overlay = document.createElement('div')
  overlay.id = 'chainexplain-loading'
  overlay.innerHTML = `
    <style>
      #chainexplain-loading {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0, 0, 0, 0.7);
        backdrop-filter: blur(4px);
        z-index: 999999;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      }
      .chainexplain-loading-card {
        background: white;
        border-radius: 16px;
        padding: 40px;
        text-align: center;
        max-width: 400px;
        position: relative;
      }
      .chainexplain-close-btn {
        position: absolute;
        top: 16px;
        right: 16px;
        background: #f3f4f6;
        border: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        cursor: pointer;
        font-size: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
      }
      .chainexplain-close-btn:hover {
        background: #e5e7eb;
      }
      .chainexplain-loading-spinner {
        width: 60px;
        height: 60px;
        border: 4px solid #e5e7eb;
        border-top-color: #7c3aed;
        border-radius: 50%;
        animation: chainexplain-spin 1s linear infinite;
        margin: 0 auto 20px;
      }
      @keyframes chainexplain-spin {
        to { transform: rotate(360deg); }
      }
    </style>
    <div class="chainexplain-loading-card">
      <button class="chainexplain-close-btn" id="chainexplain-cancel-contract-btn">✕</button>
      <div class="chainexplain-loading-spinner"></div>
      <h3 style="margin: 0 0 12px 0; color: #24292e;">🧠 Analyzing Contract...</h3>
      <p style="margin: 0; color: #6a737d; font-size: 14px; word-break: break-all;">
        ${contractAddress}
      </p>
      <p style="margin: 12px 0 0 0; color: #7c3aed; font-size: 13px; font-weight: 600;">
        ChainExplain is checking this contract's safety
      </p>
    </div>
  `
  document.body.appendChild(overlay)

  // Add close button handler
  const closeBtn = document.getElementById('chainexplain-cancel-contract-btn')
  closeBtn.addEventListener('click', () => {
    console.log('❌ User cancelled contract analysis')
    overlay.remove()
    // Send rejection to injected script
    if (txId) {
      window.postMessage({
        type: 'CHAINEXPLAIN_USER_DECISION',
        decision: 'reject',
        txId: txId
      }, '*')
    }
  })
}


// Show error overlay
function showErrorOverlay(errorMessage) {
  const overlay = document.createElement('div')
  overlay.id = 'chainexplain-error'
  overlay.innerHTML = `
  < style >
  #chainexplain - error {
  position: fixed;
  top: 20px;
  right: 20px;
  background: #fee2e2;
  border: 2px solid #ef4444;
  border - radius: 12px;
  padding: 20px;
  max - width: 400px;
  z - index: 999999;
  font - family: -apple - system, BlinkMacSystemFont, 'Segoe UI', sans - serif;
  box - shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
}
#chainexplain - error h3 {
  margin: 0 0 8px 0;
  color: #991b1b;
  font - size: 16px;
}
#chainexplain - error p {
  margin: 0;
  color: #7f1d1d;
  font - size: 14px;
}
    </style >
    <h3>❌ ChainExplain Error</h3>
    <p>${errorMessage}</p>
`
  document.body.appendChild(overlay)

  setTimeout(() => {
    overlay.remove()
  }, 5000)
}

// Notify user that ChainExplain is active
console.log('✅ ChainExplain is protecting your transactions')

// ============================================
// ADD FLOATING "CHECK THIS SITE" BUTTON
// ============================================
function createFloatingButton() {
  // Don't add button if already exists
  if (document.getElementById('chainexplain-float-btn')) {
    console.log('✅ Floating button already exists')
    return
  }

  if (!document.body) {
    console.log('⏳ Document body not ready yet, waiting...')
    return
  }

  console.log('🔧 Creating floating button...')

  const floatBtn = document.createElement('div')
  floatBtn.id = 'chainexplain-float-btn'
  floatBtn.innerHTML = `
  < style >
  #chainexplain - float - btn {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z - index: 999998;
  background: linear - gradient(135deg, #667eea 0 %, #764ba2 100 %);
  color: white;
  padding: 12px 20px;
  border - radius: 50px;
  box - shadow: 0 4px 20px rgba(124, 58, 237, 0.4);
  cursor: pointer;
  font - family: -apple - system, BlinkMacSystemFont, 'Segoe UI', sans - serif;
  font - size: 14px;
  font - weight: 600;
  display: flex;
  align - items: center;
  gap: 8px;
  transition: all 0.3s ease;
  border: 2px solid rgba(255, 255, 255, 0.2);
}
#chainexplain - float - btn:hover {
  transform: translateY(-2px);
  box - shadow: 0 6px 30px rgba(124, 58, 237, 0.6);
}
#chainexplain - float - btn:active {
  transform: translateY(0);
}
      .chainexplain - pulse {
  width: 8px;
  height: 8px;
  background: #22c55e;
  border - radius: 50 %;
  animation: chainexplain - pulse - anim 2s infinite;
}
@keyframes chainexplain - pulse - anim {
  0 %, 100 % { opacity: 1; transform: scale(1); }
  50 % { opacity: 0.5; transform: scale(1.2); }
}
    </style >
    <span class="chainexplain-pulse"></span>
    <span>🛡️ ChainExplain Active</span>
`

  floatBtn.onclick = () => {
    console.log('🔍 Floating button clicked - showing info')
    showChainExplainInfo()
  }

  document.body.appendChild(floatBtn)
  console.log('✅ Floating button created and appended!')
}

// Show ChainExplain info overlay
function showChainExplainInfo() {
  const website = window.location.hostname

  // Check if it's a known safe dApp
  const knownSafeDApps = {
    'app.uniswap.org': { name: 'Uniswap', verified: true, type: 'DEX' },
    'opensea.io': { name: 'OpenSea', verified: true, type: 'NFT Marketplace' },
    'etherscan.io': { name: 'Etherscan', verified: true, type: 'Block Explorer' },
  }

  const dappInfo = knownSafeDApps[website]

  const overlay = document.createElement('div')
  overlay.id = 'chainexplain-info'
  overlay.innerHTML = `
  < style >
  #chainexplain - info {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.8);
  z - index: 999999;
  display: flex;
  align - items: center;
  justify - content: center;
  font - family: -apple - system, BlinkMacSystemFont, 'Segoe UI', sans - serif;
}
      .chainexplain - info - modal {
  background: white;
  border - radius: 16px;
  max - width: 500px;
  width: 90 %;
  padding: 30px;
}
      .chainexplain - info - close {
  float: right;
  cursor: pointer;
  font - size: 24px;
  color: #6b7280;
}
    </style >
  <div class="chainexplain-info-modal">
    <span class="chainexplain-info-close" onclick="this.closest('#chainexplain-info').remove()">×</span>
    <h2 style="margin: 0 0 16px 0; color: #111827;">🛡️ ChainExplain Protection Active</h2>

    <div style="background: #f0f9ff; padding: 16px; border-radius: 8px; margin-bottom: 16px; border-left: 4px solid #3b82f6;">
      <strong style="color: #1e40af;">Current Site:</strong>
      <p style="margin: 4px 0 0 0; color: #1e40af; font-weight: 600;">${website}</p>
      ${dappInfo ? `
          <p style="margin: 8px 0 0 0; color: #059669;">
            ✅ Known ${dappInfo.type}: ${dappInfo.name}
          </p>
        ` : `
          <p style="margin: 8px 0 0 0; color: #d97706;">
            ⚠️ Not in our verified database
          </p>
        `}
    </div>

    <h3 style="font-size: 16px; margin: 16px 0 8px 0; color: #374151;">🔒 ChainExplain is monitoring:</h3>
    <ul style="margin: 0; padding-left: 20px; color: #6b7280; font-size: 14px; line-height: 1.8;">
      <li><strong>Wallet connections</strong> - You'll be warned before connecting</li>
      <li><strong>Smart contract interactions</strong> - Every transaction is analyzed</li>
      <li><strong>Token approvals</strong> - Get AI analysis before approving</li>
    </ul>

    <div style="background: #fef3c7; padding: 12px; border-radius: 8px; margin-top: 16px; border-left: 4px solid #f59e0b;">
      <strong style="color: #92400e;">💡 Tip:</strong>
      <p style="margin: 4px 0 0 0; color: #92400e; font-size: 13px;">
        When you try to connect your wallet or make a transaction, ChainExplain will automatically analyze it and show you a warning if needed.
      </p>
    </div>

    <button onclick="this.closest('#chainexplain-info').remove()" style="width: 100%; padding: 12px; margin-top: 16px; background: #7c3aed; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
      Got It! 👍
    </button>
  </div>
`

  document.body.appendChild(overlay)

  // Click outside to close
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      overlay.remove()
    }
  })
}

// Add button when page loads
console.log('📍 Setting up floating button...')

if (document.readyState === 'loading') {
  console.log('⏳ Document still loading, waiting for DOMContentLoaded')
  document.addEventListener('DOMContentLoaded', createFloatingButton)
} else {
  console.log('✅ Document already loaded, creating button now')
  createFloatingButton()
}

// Also try again after a delay to ensure it's added
setTimeout(() => {
  console.log('🔄 Retry creating button after 1s')
  createFloatingButton()
}, 1000)

setTimeout(() => {
  console.log('🔄 Retry creating button after 3s')
  createFloatingButton()
}, 3000)
