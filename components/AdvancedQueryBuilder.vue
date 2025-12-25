<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-semibold text-gray-900">Advanced Query Builder</h2>
      <button
        @click="showHelp = !showHelp"
        class="text-sm px-3 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
      >
        {{ showHelp ? '✕ Help' : '? Help' }}
      </button>
    </div>

    <!-- Help Section -->
    <div v-if="showHelp" class="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm">
      <h3 class="font-semibold text-blue-900 mb-2">Advanced Features</h3>
      <ul class="text-blue-800 space-y-1">
        <li>• <strong>.where(condition)</strong> - Filter items</li>
        <li>• <strong>.select(expression)</strong> - Transform/project</li>
        <li>• <strong>.first() / .last()</strong> - Get first/last item</li>
        <li>• <strong>&amp;</strong> - String concatenation</li>
        <li>• <strong>.split(' ')</strong> - Split strings</li>
        <li>• <strong>iif(condition, true, false)</strong> - Conditional</li>
      </ul>
    </div>

    <!-- Expression Input -->
    <div class="mb-4">
      <label class="block text-sm font-medium text-gray-700 mb-2">FHIRPath Expression</label>
      <textarea
        v-model="expression"
        @input="updateExpression"
        placeholder="e.g., Patient.name.select(given.first() & ' ' & family)"
        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
        rows="3"
      ></textarea>
    </div>

    <!-- Parse Button -->
    <button
      v-if="expression"
      @click="parseExpression"
      class="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium mb-4"
    >
      📋 Parse Expression
    </button>

    <!-- Expression Templates -->
    <div class="mb-4">
      <label class="block text-sm font-medium text-gray-700 mb-2">Quick Templates</label>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          v-for="template in templates"
          :key="template.name"
          @click="loadTemplate(template.expression)"
          class="text-left px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm text-gray-900 transition-colors"
        >
          <div class="font-medium">{{ template.name }}</div>
          <div class="text-xs text-gray-600 truncate">{{ template.expression }}</div>
        </button>
      </div>
    </div>

    <!-- Validation Result -->
    <div
      v-if="expression"
      :class="[
        'p-4 rounded-lg border-2',
        isValid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
      ]"
    >
      <div class="flex items-center justify-between mb-2">
        <p class="font-semibold" :class="isValid ? 'text-green-900' : 'text-red-900'">
          {{ isValid ? '✓ Valid Expression' : '✗ Invalid Expression' }}
        </p>
        <span class="text-sm" :class="isValid ? 'text-green-700' : 'text-red-700'">
          {{ complexity }} complexity
        </span>
      </div>
      <div v-if="!isValid && validationError" class="text-sm text-red-700">
        {{ validationError }}
      </div>
      <div v-if="expression" class="mt-2 p-2 bg-gray-900 text-green-400 rounded font-mono text-xs overflow-x-auto">
        {{ expression }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { validateFHIRPath } from '~/utils/fhirpath'

const props = defineProps<{
  initialExpression?: string
}>()

const emit = defineEmits<{
  expressionUpdated: [expression: string]
  parsed: [expression: string]
}>()

const expression = ref(props.initialExpression || '')
const showHelp = ref(false)

const templates = [
  {
    name: 'Patient Name',
    expression: 'Patient.name.select(given.first() & \' \' & family)'
  },
  {
    name: 'Condition with Filter',
    expression: 'Condition.where(clinicalStatus = \'active\')'
  },
  {
    name: 'Item Where LinkId',
    expression: 'QuestionnaireResponse.item.item.where(linkId=\'CODE\').answer.valueString'
  },
  {
    name: 'First of Type',
    expression: 'Observation.where(code.coding.system=\'http://loinc.org\').first()'
  },
  {
    name: 'Concatenate Fields',
    expression: 'Condition.code.coding.code & \' - \' & Condition.code.text'
  },
  {
    name: 'Conditional (IIF)',
    expression: 'iif(Patient.gender = \'male\', \'Herr\', \'Frau\')'
  },
]

const { valid: isValid, error: validationError } = computed(() => {
  if (!expression.value) {
    return { valid: false, error: 'Expression is empty' }
  }
  return validateFHIRPath(expression.value)
})

const complexity = computed(() => {
  if (!expression.value) return 'None'
  const length = expression.value.length
  const hasWhere = expression.value.includes('.where(')
  const hasSelect = expression.value.includes('.select(')
  const hasIif = expression.value.includes('iif(')
  
  let level = 0
  if (length < 50) level = 0
  else if (length < 100) level = 1
  else level = 2
  
  if (hasWhere || hasSelect) level++
  if (hasIif) level++
  
  const levels = ['Low', 'Medium', 'High', 'Very High']
  return levels[Math.min(level, 3)]
})

function updateExpression() {
  emit('expressionUpdated', expression.value)
}

function parseExpression() {
  if (isValid.value) {
    emit('parsed', expression.value)
  }
}

function loadTemplate(templateExpr: string) {
  expression.value = templateExpr
  updateExpression()
}
</script>
