<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <h2 class="text-lg font-semibold mb-4 text-gray-900">⚡ Quick Query Builder (Autocomplete)</h2>

    <div class="space-y-4">
      <!-- Step 1: Select Resource -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">1. Select FHIR Resource</label>
        <Autocomplete
          :items="resourceItems"
          placeholder="e.g., Patient, Observation, Condition..."
          @selected="selectResource"
        />
        <p class="text-xs text-gray-600 mt-1">Choose a FHIR resource type to start</p>
      </div>

      <!-- Step 2: Build Property Chain -->
      <div v-if="selectedResource">
        <label class="block text-sm font-medium text-gray-700 mb-2">2. Build Property Chain</label>
        <div class="space-y-2">
          <div
            v-for="(prop, index) in propertyChain"
            :key="index"
            class="flex items-center gap-2 p-2 bg-indigo-50 rounded-lg border border-indigo-200"
          >
            <span class="text-sm font-medium text-indigo-900">{{ prop }}</span>
            <button
              @click="removeProperty(index)"
              class="ml-auto px-2 py-1 text-xs bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
        <Autocomplete
          :items="propertyItems"
          placeholder="Type property name..."
          @selected="addProperty"
        />
        <p class="text-xs text-gray-600 mt-1">Chain properties with dot notation</p>
      </div>

      <!-- Step 3: Add Functions -->
      <div v-if="selectedResource">
        <label class="block text-sm font-medium text-gray-700 mb-2">3. Apply Functions (Optional)</label>
        <div class="space-y-2">
          <div
            v-for="(fn, index) in appliedFunctions"
            :key="index"
            class="flex items-center gap-2 p-2 bg-purple-50 rounded-lg border border-purple-200"
          >
            <span class="text-sm font-medium text-purple-900">{{ fn }}</span>
            <button
              @click="removeFunction(index)"
              class="ml-auto px-2 py-1 text-xs bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
        <Autocomplete
          :items="functionItems"
          placeholder="e.g., where, select, count, first..."
          @selected="addFunction"
        />
        <p class="text-xs text-gray-600 mt-1">Functions transform or filter your query</p>
      </div>

      <!-- Generated Expression -->
      <div v-if="selectedResource" class="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <p class="text-xs text-gray-600 mb-2"><strong>Generated FHIRPath Expression:</strong></p>
        <div class="flex items-center gap-2">
          <code class="flex-1 p-3 bg-gray-900 text-green-400 rounded font-mono text-sm overflow-x-auto">
            {{ generatedExpression }}
          </code>
          <button
            @click="copyToClipboard"
            class="px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors text-sm font-medium whitespace-nowrap"
          >
            {{ copied ? '✓ Copied' : '📋 Copy' }}
          </button>
        </div>
      </div>

      <!-- Validation Status -->
      <div v-if="selectedResource && validationMessage" :class="[
        'p-3 rounded-lg text-sm',
        isValid
          ? 'bg-green-50 border border-green-200 text-green-700'
          : 'bg-red-50 border border-red-200 text-red-700'
      ]">
        {{ validationMessage }}
      </div>

      <!-- Apply to Main Query Button -->
      <button
        v-if="selectedResource"
        @click="applyToMainQuery"
        class="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
      >
        ✓ Apply to Main Query
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { FHIR_RESOURCES, RESOURCE_PROPERTIES, FHIR_FUNCTIONS, validateFHIRPath } from '~/utils/fhirpath'
import Autocomplete from './Autocomplete.vue'

interface AutocompleteItem {
  value: string
  label: string
  description?: string
}

const emit = defineEmits<{
  queryGenerated: [expression: string]
}>()

const selectedResource = ref('')
const propertyChain = ref<string[]>([])
const appliedFunctions = ref<string[]>([])
const copied = ref(false)
const copyTimeout = ref<ReturnType<typeof setTimeout> | null>(null)

const resourceItems = computed<AutocompleteItem[]>(() => {
  return FHIR_RESOURCES.map(resource => ({
    value: resource,
    label: resource,
    description: `FHIR ${resource} resource`,
  }))
})

const propertyItems = computed<AutocompleteItem[]>(() => {
  if (!selectedResource.value) return []

  const props = RESOURCE_PROPERTIES[selectedResource.value] || []
  return props.map(prop => ({
    value: prop,
    label: prop,
    description: `${selectedResource.value}.${prop}`,
  }))
})

const functionItems = computed<AutocompleteItem[]>(() => {
  return FHIR_FUNCTIONS.map(fn => ({
    value: fn.value,
    label: fn.label,
  }))
})

const generatedExpression = computed(() => {
  if (!selectedResource.value) return ''

  let expr = selectedResource.value

  if (propertyChain.value.length > 0) {
    expr += '.' + propertyChain.value.join('.')
  }

  if (appliedFunctions.value.length > 0) {
    appliedFunctions.value.forEach(fn => {
      if (fn.includes('(')) {
        expr += '.' + fn
      } else {
        expr += '.' + fn + '()'
      }
    })
  }

  return expr
})

const { valid: isValid, error: validationMessage } = computed(() => {
  if (!selectedResource.value) return { valid: false, error: '' }
  return validateFHIRPath(generatedExpression.value)
})

function selectResource(item: AutocompleteItem | { value: string; label: string }) {
  selectedResource.value = item.value
  propertyChain.value = []
  appliedFunctions.value = []
}

function addProperty(item: AutocompleteItem | { value: string; label: string }) {
  if (!propertyChain.value.includes(item.value)) {
    propertyChain.value.push(item.value)
  }
}

function removeProperty(index: number) {
  propertyChain.value.splice(index, 1)
}

function addFunction(item: AutocompleteItem | { value: string; label: string }) {
  const fn = item.value
  if (!appliedFunctions.value.includes(fn)) {
    appliedFunctions.value.push(fn)
  }
}

function removeFunction(index: number) {
  appliedFunctions.value.splice(index, 1)
}

function copyToClipboard() {
  navigator.clipboard.writeText(generatedExpression.value)
  copied.value = true

  if (copyTimeout.value) {
    clearTimeout(copyTimeout.value)
  }

  copyTimeout.value = setTimeout(() => {
    copied.value = false
  }, 2000)
}

function applyToMainQuery() {
  emit('queryGenerated', generatedExpression.value)
}
</script>
