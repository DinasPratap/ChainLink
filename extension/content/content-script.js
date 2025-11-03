// Content Script - Injected into every webpage
console.log('🧠 ChainExplain: Content script loaded')

// Inject our script into the page context (to access window.ethereum)
const script = document.createElement('script')
script.src = chrome.runtime.getURL('injected/injector.js')
script.onload = function() {
  this.remove()
}
;(document.head || document.documentElement).appendChild(script)

// Listen for messages from injected script
window.addEventListener('message', async (event) => {
  // Only accept messages from same window
  if (event.source !== window) return
  
  if (event.data.type === 'CHAINEXPLAIN_TX_DETECTED') {
    console.log('🔍 Transaction detected:', event.data.payload)
    
    const { contractAddress, method, from } = event.data.payload
    
    // Send to background script for analysis
    chrome.runtime.sendMessage({
      type: 'ANALYZE_CONTRACT',
      contractAddress,
      method,
      from
    }, (response) => {
      if (response && response.analysis) {
        // Show warning popup on the page
        showWarningOverlay(response.analysis, event.data.payload)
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
      #chainexplain-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0, 0, 0, 0.8);
        z-index: 999999;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      }
      .chainexplain-modal {
        background: white;
        border-radius: 16px;
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
      }
      .chainexplain-header {
        padding: 20px;
        border-bottom: 2px solid #e5e7eb;
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .chainexplain-header.risk-high {
        background: #fef2f2;
        border-bottom-color: #ef4444;
      }
      .chainexplain-header.risk-medium {
        background: #fffbeb;
        border-bottom-color: #f59e0b;
      }
      .chainexplain-header.risk-low {
        background: #f0fdf4;
        border-bottom-color: #22c55e;
      }
      .chainexplain-icon {
        font-size: 32px;
      }
      .chainexplain-body {
        padding: 20px;
      }
      .chainexplain-field {
        margin-bottom: 16px;
      }
      .chainexplain-field strong {
        display: block;
        color: #374151;
        font-size: 14px;
        margin-bottom: 4px;
      }
      .chainexplain-field p {
        color: #6b7280;
        font-size: 14px;
        margin: 0;
      }
      .chainexplain-badge {
        display: inline-block;
        padding: 6px 12px;
        border-radius: 20px;
        font-weight: 600;
        font-size: 14px;
      }
      .chainexplain-badge.high {
        background: #fef2f2;
        color: #dc2626;
      }
      .chainexplain-badge.medium {
        background: #fffbeb;
        color: #d97706;
      }
      .chainexplain-badge.low {
        background: #f0fdf4;
        color: #16a34a;
      }
      .chainexplain-actions {
        padding: 16px 20px;
        border-top: 1px solid #e5e7eb;
        display: flex;
        gap: 12px;
      }
      .chainexplain-btn {
        flex: 1;
        padding: 12px;
        border: none;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        font-size: 14px;
        transition: all 0.2s;
      }
      .chainexplain-btn-primary {
        background: #7c3aed;
        color: white;
      }
      .chainexplain-btn-primary:hover {
        background: #6d28d9;
      }
      .chainexplain-btn-secondary {
        background: #f3f4f6;
        color: #374151;
      }
      .chainexplain-btn-secondary:hover {
        background: #e5e7eb;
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
      }
      .chainexplain-risk-flags li:before {
        content: "⚠️ ";
        margin-right: 6px;
      }
    </style>
    <div class="chainexplain-modal">
      <div class="chainexplain-header risk-${analysis.risk_level.toLowerCase()}">
        <span class="chainexplain-icon">${getRiskIcon(analysis.risk_level)}</span>
        <div>
          <h2 style="margin: 0; font-size: 20px; color: #111827;">ChainExplain Security Alert</h2>
          <p style="margin: 4px 0 0 0; color: #6b7280; font-size: 13px;">Smart contract analysis</p>
        </div>
      </div>
      
      <div class="chainexplain-body">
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
        
        <div class="chainexplain-field">
          <strong>🤖 AI Analysis</strong>
          <p style="line-height: 1.5;">${analysis.summary}</p>
        </div>
        
        ${analysis.ai_recommendation ? `
          <div class="chainexplain-field">
            <strong>💡 Recommendation</strong>
            <p style="line-height: 1.5;">${analysis.ai_recommendation}</p>
          </div>
        ` : ''}
      </div>
      
      <div class="chainexplain-actions">
        <button class="chainexplain-btn chainexplain-btn-secondary" onclick="window.chainexplainReject()">
          🛑 Reject Transaction
        </button>
        <button class="chainexplain-btn chainexplain-btn-primary" onclick="window.chainexplainProceed()">
          ✅ I Understand, Proceed
        </button>
      </div>
    </div>
  `
  
  document.body.appendChild(overlay)
  
  // Add event handlers
  window.chainexplainReject = () => {
    overlay.remove()
    // Send rejection to injected script
    window.postMessage({
      type: 'CHAINEXPLAIN_USER_DECISION',
      decision: 'reject',
      txId: txData.txId
    }, '*')
  }
  
  window.chainexplainProceed = () => {
    overlay.remove()
    // Send approval to injected script
    window.postMessage({
      type: 'CHAINEXPLAIN_USER_DECISION',
      decision: 'approve',
      txId: txData.txId
    }, '*')
  }
}

function getRiskIcon(level) {
  const icons = {
    'High': '🚨',
    'Medium': '⚠️',
    'Low': '✅'
  }
  return icons[level] || '🔍'
}

// Notify user that ChainExplain is active
console.log('✅ ChainExplain is protecting your transactions')
