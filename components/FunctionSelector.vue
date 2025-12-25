<template>
  <div>
    <div class="mb-4">
      <select
        v-model="selectedFunction"
        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
      >
        <option value="">Choose a function...</option>
        <option v-for="fn in FHIR_FUNCTIONS" :key="fn.value" :value="fn.value">
          {{ fn.label }}
        </option>
      </select>
    </div>

    <button
      v-if="selectedFunction"
      @click="addFunc"
      class="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium mb-4"
    >
      + Add Function
    </button>

    <!-- Selected Functions List -->
    <div v-if="selectedFunctions.length > 0" class="space-y-2">
      <div
        v-for="fn in selectedFunctions"
        :key="fn"
        class="flex items-center justify-between p-3 bg-purple-50 border border-purple-200 rounded-lg"
      >
        <span class="font-medium text-gray-900">{{ getFunctionLabel(fn) }}</span>
        <button
          @click="removeFunc(fn)"
          class="px-3 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors"
        >
          ✕
        </button>
      </div>

      <!-- Function Chain Preview -->
      <div class="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
        <p class="text-sm text-gray-600"><strong>Applied Functions:</strong></p>
        <p class="text-sm font-mono text-gray-900 mt-1">{{ selectedFunctions.map(fn => getFunctionLabel(fn)).join(' → ') }}</p>
      </div>
    </div>

    <div v-else class="text-center py-8 text-gray-500">
      <p>No functions selected yet</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { FHIR_FUNCTIONS } from '~/utils/fhirpath'

const props = defineProps<{
  selectedFunctions: string[]
}>()

const emit = defineEmits<{
  addFunction: [fn: string]
  removeFunction: [fn: string]
}>()

const selectedFunction = ref('')

function getFunctionLabel(fn: string | any): string {
  const fnName = typeof fn === 'string' ? fn : fn.name
  const func = FHIR_FUNCTIONS.find(f => f.value === fnName)
  return func ? func.label : fnName
}

function addFunc() {
  if (selectedFunction.value) {
    emit('addFunction', selectedFunction.value)
    selectedFunction.value = ''
  }
}

function removeFunc(fn: string | any) {
  const fnName = typeof fn === 'string' ? fn : fn.name
  emit('removeFunction', fnName)
}
</script>
