// Popup script
console.log('ChainExplain popup loaded')

// Load stats from storage
chrome.storage.local.get(['analyzedCount', 'blockedCount'], (result) => {
  document.getElementById('analyzed-count').textContent = result.analyzedCount || 0
  document.getElementById('blocked-count').textContent = result.blockedCount || 0
})

// Test button
document.getElementById('test-btn').addEventListener('click', async () => {
  const testAddress = '0xdAC17F958D2ee523a2206206994597C13D831ec7' // USDT
  
  // Send message to background script
  chrome.runtime.sendMessage({
    type: 'ANALYZE_CONTRACT',
    contractAddress: testAddress
  }, (response) => {
    if (response && response.success) {
      alert('✅ Test analysis complete! Check console for details.')
    } else {
      alert('❌ Analysis failed. Make sure backend is running on port 3000')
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
