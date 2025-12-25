<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <h2 class="text-lg font-semibold mb-4 text-gray-900">📥 Load Test Data</h2>

    <!-- Tab Navigation -->
    <div class="mb-4 flex gap-2 border-b border-gray-200">
      <button
        @click="serverMode = 'public'"
        :class="[
          'px-4 py-2 font-medium text-sm border-b-2 transition-colors',
          serverMode === 'public'
            ? 'border-indigo-600 text-indigo-600'
            : 'border-transparent text-gray-600 hover:text-gray-900'
        ]"
      >
        Public Servers
      </button>
      <button
        @click="serverMode = 'custom'"
        :class="[
          'px-4 py-2 font-medium text-sm border-b-2 transition-colors',
          serverMode === 'custom'
            ? 'border-indigo-600 text-indigo-600'
            : 'border-transparent text-gray-600 hover:text-gray-900'
        ]"
      >
        Custom Server
      </button>
    </div>

    <!-- Public Servers Mode -->
    <div v-if="serverMode === 'public'" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">FHIR Server</label>
        <select
          v-model="selectedServer"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
        >
          <option v-for="server in servers" :key="server.url" :value="server.url">
            {{ server.name }}
          </option>
        </select>
        <p class="text-xs text-gray-600 mt-1">Public test servers with sample FHIR data</p>
      </div>
    </div>

    <!-- Custom Server Mode -->
    <div v-if="serverMode === 'custom'" class="space-y-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Server Endpoint URL</label>
        <input
          v-model="customServerUrl"
          type="url"
          placeholder="http://194.careit.one:7600"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900"
        />
        <p class="text-xs text-gray-600 mt-1">Base URL of your FHIR server (without /Patient or /Condition)</p>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Username</label>
          <input
            v-model="customUsername"
            type="text"
            placeholder="username"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
          <input
            v-model="customPassword"
            type="password"
            placeholder="password"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-900"
          />
        </div>
      </div>

      <p class="text-xs text-amber-700">
        ⚠️ Your credentials will be sent over HTTPS (secure) but not stored locally. Use HTTPS endpoints only.
      </p>
    </div>

    <!-- Resource Selection -->
    <div class="mt-4">
      <label class="block text-sm font-medium text-gray-700 mb-2">Resource Type</label>
      <select
        v-model="selectedResourceType"
        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
      >
        <option value="">Choose a resource...</option>
        <option v-for="res in FHIR_RESOURCES" :key="res" :value="res">
          {{ res }}
        </option>
      </select>
    </div>

    <!-- Load Button -->
    <button
      @click="loadResource"
      :disabled="!selectedResourceType || isLoading || (serverMode === 'custom' && !customServerUrl)"
      class="w-full mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 transition-colors font-medium mb-2"
    >
      <span v-if="isLoading" class="inline-block animate-spin mr-2">⏳</span>
      {{ isLoading ? 'Loading...' : '🔄 Load Sample Resource' }}
    </button>

    <!-- Refresh Button (shown when sample is loaded) -->
    <button
      v-if="loadedResource && selectedResourceType && serverMode === 'public'"
      @click="refreshSampleData"
      class="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium text-sm"
    >
      🎲 Refresh Random Data
    </button>

    <!-- Status Messages -->
    <div v-if="error" class="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
      <p class="text-sm text-red-700"><strong>⚠️ Server Error:</strong> {{ error }}</p>
      <p class="text-xs text-red-600 mt-1">{{ errorDetails }}</p>
      <button
        v-if="serverMode === 'public'"
        @click="useSampleData"
        class="mt-2 text-xs px-3 py-1 bg-red-200 hover:bg-red-300 text-red-800 rounded transition-colors font-medium"
      >
        Use Sample Data Instead
      </button>
    </div>

    <div v-if="success" class="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
      <p class="text-sm text-green-700">✓ {{ success }}</p>
    </div>

    <!-- Resource Preview -->
    <div v-if="loadedResource" class="mt-4">
      <details class="cursor-pointer">
        <summary class="text-sm font-medium text-gray-700 p-2 bg-gray-100 rounded hover:bg-gray-200">
          📋 Loaded Resource Preview
        </summary>
        <pre class="mt-2 p-3 bg-gray-900 text-green-400 rounded-lg font-mono text-xs overflow-x-auto max-h-64">{{ JSON.stringify(loadedResource, null, 2) }}</pre>
      </details>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { FHIR_RESOURCES } from '~/utils/fhirpath'
import { getSampleResource } from '~/utils/sampleData'
import { fetchFHIRResource, FHIR_SERVERS } from '~/utils/fhirClient'

const emit = defineEmits<{
  resourceLoaded: [resource: any, resourceType: string]
}>()

const servers = FHIR_SERVERS
const serverMode = ref<'public' | 'custom'>('public')
const selectedServer = ref(FHIR_SERVERS[0].url)
const customServerUrl = ref('http://194.careit.one:7600')
const customUsername = ref('')
const customPassword = ref('')
const selectedResourceType = ref('')
const isLoading = ref(false)
const error = ref('')
const errorDetails = ref('')
const success = ref('')
const loadedResource = ref<any>(null)

async function loadResource() {
  if (!selectedResourceType.value) return

  isLoading.value = true
  error.value = ''
  errorDetails.value = ''
  success.value = ''

  try {
    const serverUrl = serverMode.value === 'public' ? selectedServer.value : customServerUrl.value
    let auth = undefined

    if (serverMode.value === 'custom' && customUsername.value && customPassword.value) {
      auth = {
        username: customUsername.value,
        password: customPassword.value
      }
    }

    const resource = await fetchFHIRResource(
      selectedResourceType.value,
      undefined,
      serverUrl,
      auth
    )

    loadedResource.value = resource
    success.value = `Loaded ${resource.resourceType} (ID: ${resource.id}) from ${serverMode.value === 'public' ? 'public server' : 'custom server'}`
    
    emit('resourceLoaded', resource, resource.resourceType)
  } catch (err) {
    const errorMsg = String(err)
    error.value = `Could not load from server`
    
    // Provide helpful error details
    if (errorMsg.includes('401')) {
      errorDetails.value = 'Authentication failed. Check your username and password.'
    } else if (errorMsg.includes('403')) {
      errorDetails.value = 'Access denied. You may not have permission to access this resource.'
    } else if (errorMsg.includes('500')) {
      errorDetails.value = 'Server is experiencing issues (HTTP 500). Try another server or use sample data.'
    } else if (errorMsg.includes('timeout')) {
      errorDetails.value = 'Request timed out. Server may be overloaded.'
    } else if (errorMsg.includes('not found')) {
      errorDetails.value = 'No resources of this type found on server.'
    } else if (errorMsg.includes('CORS')) {
      errorDetails.value = 'This server has CORS restrictions. Try another server.'
    } else if (errorMsg.includes('ERR_INVALID_URL')) {
      errorDetails.value = 'Invalid server URL. Check the endpoint address.'
    } else {
      errorDetails.value = errorMsg
    }
    
    console.error(err)
  } finally {
    isLoading.value = false
  }
}

function useSampleData() {
  try {
    const sample = getSampleResource(selectedResourceType.value)
    if (!sample) {
      error.value = `No sample data available for ${selectedResourceType.value}`
      return
    }

    loadedResource.value = sample
    success.value = `Using sample ${sample.resourceType} data`
    error.value = ''
    errorDetails.value = ''
    
    emit('resourceLoaded', sample, sample.resourceType)
  } catch (err) {
    error.value = `Could not load sample: ${String(err)}`
    console.error(err)
  }
}

function refreshSampleData() {
  if (!selectedResourceType.value) return
  
  try {
    const sample = getSampleResource(selectedResourceType.value)
    if (!sample) {
      error.value = `No sample data available for ${selectedResourceType.value}`
      return
    }

    loadedResource.value = sample
    success.value = `Refreshed with new random ${sample.resourceType} data`
    error.value = ''
    errorDetails.value = ''
    
    emit('resourceLoaded', sample, sample.resourceType)
  } catch (err) {
    error.value = `Could not refresh sample: ${String(err)}`
    console.error(err)
  }
}
</script>
