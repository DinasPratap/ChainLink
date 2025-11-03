const API_BASE = 'http://localhost:3000'

export async function analyzeContract(address: string) {
  const response = await fetch(`${API_BASE}/analyze/${address}`)
  if (!response.ok) {
    throw new Error('Failed to analyze contract')
  }
  return response.json()
}

export async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE}/health`)
    return response.ok
  } catch {
    return false
  }
}
