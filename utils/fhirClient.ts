/**
 * FHIR Client for fetching resources from public test servers
 */

// Public FHIR R4 Test Servers
export const FHIR_SERVERS = [
  {
    name: 'HAPI FHIR (Test)',
    url: 'http://hapi.fhir.org/baseR4',
    description: 'Public HAPI FHIR test server with sample data'
  },
  {
    name: 'FHIR Server (r4.onc.org)',
    url: 'https://r4.onc.org/api',
    description: 'ONC FHIR Server with real healthcare data'
  },
  {
    name: 'CMS FHIR Server',
    url: 'https://fhir-server.healthit.gov/fhirserver/api/v4',
    description: 'CMS FHIR test server'
  },
]

const DEFAULT_SERVER = FHIR_SERVERS[0]
const MAX_RETRIES = 2
const RETRY_DELAY_MS = 1000

/**
 * Fetch a FHIR resource from online server with retry logic and optional authentication
 */
export async function fetchFHIRResource(
  resourceType: string,
  resourceId?: string,
  serverUrl = DEFAULT_SERVER.url,
  auth?: { username: string; password: string }
): Promise<any> {
  let lastError: Error | null = null

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      // Try with specific ID first, then search
      let url: string

      if (resourceId) {
        url = `${serverUrl}/${resourceType}/${resourceId}`
      } else {
        // Use simpler search params to avoid timeouts
        url = `${serverUrl}/${resourceType}?_count=1`
      }

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

      const fetchOptions: RequestInit = {
        headers: {
          'Accept': 'application/fhir+json',
        },
        signal: controller.signal
      }

      // Add Basic Authentication if credentials provided
      if (auth) {
        const credentials = btoa(`${auth.username}:${auth.password}`)
        fetchOptions.headers = {
          ...fetchOptions.headers,
          'Authorization': `Basic ${credentials}`
        }
      }

      const response = await fetch(url, fetchOptions)

      clearTimeout(timeoutId)

      if (!response.ok) {
        // 401/403 errors indicate auth issues, worth retrying
        if ((response.status === 401 || response.status === 403) && attempt < MAX_RETRIES) {
          lastError = new Error(`HTTP ${response.status}: ${response.statusText} - Check your credentials`)
          await new Promise(r => setTimeout(r, RETRY_DELAY_MS * (attempt + 1)))
          continue
        }
        // 500 errors indicate server issues, worth retrying
        if (response.status >= 500 && attempt < MAX_RETRIES) {
          lastError = new Error(`Server error (HTTP ${response.status}). Retrying...`)
          await new Promise(r => setTimeout(r, RETRY_DELAY_MS * (attempt + 1)))
          continue
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      
      // If it's a Bundle, return the first entry
      if (data.resourceType === 'Bundle') {
        if (data.entry && data.entry.length > 0) {
          return data.entry[0].resource
        }
        // Empty bundle, throw error to trigger retry or fallback
        throw new Error(`No ${resourceType} resources found on server`)
      }

      return data
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      
      // If it's the last attempt or a non-retryable error, break
      if (attempt === MAX_RETRIES) break
      
      // Don't retry network errors if it's not a server error
      const errorMsg = lastError.message
      if (!errorMsg.includes('500') && !errorMsg.includes('timeout') && !errorMsg.includes('failed to fetch') && !errorMsg.includes('401') && !errorMsg.includes('403')) {
        break
      }

      // Wait before retrying
      await new Promise(r => setTimeout(r, RETRY_DELAY_MS * (attempt + 1)))
    }
  }

  console.error('Error fetching FHIR resource:', lastError)
  throw lastError
}

/**
 * Search for resources by type
 */
export async function searchResources(
  resourceType: string,
  searchParams: Record<string, string> = {},
  serverUrl = DEFAULT_SERVER.url
): Promise<any[]> {
  try {
    const params = new URLSearchParams({
      _count: '10',
      ...searchParams
    })

    const url = `${serverUrl}/${resourceType}?${params}`
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/fhir+json',
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data = await response.json()
    
    if (data.resourceType === 'Bundle' && data.entry) {
      return data.entry.map((entry: any) => entry.resource)
    }

    return data
  } catch (error) {
    console.error('Error searching resources:', error)
    throw error
  }
}

/**
 * Get available resources on a server
 */
export async function getServerCapabilities(
  serverUrl = DEFAULT_SERVER.url
): Promise<string[]> {
  try {
    const response = await fetch(`${serverUrl}/metadata`, {
      headers: {
        'Accept': 'application/fhir+json',
      }
    })

    if (!response.ok) {
      return []
    }

    const data = await response.json()
    
    if (data.rest && data.rest[0]?.resource) {
      return data.rest[0].resource.map((r: any) => r.type)
    }

    return []
  } catch (error) {
    console.error('Error getting capabilities:', error)
    return []
  }
}
