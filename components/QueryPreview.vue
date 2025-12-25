<template>
  <div class="bg-white rounded-lg shadow-md p-6 border-2" :class="isValid ? 'border-green-200' : 'border-red-200'">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-lg font-semibold text-gray-900">Generated Expression</h3>
      <span :class="isValid ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'">
        {{ isValid ? '✓ Valid' : '✗ Invalid' }}
      </span>
    </div>

    <!-- Expression Display -->
    <div class="mb-4">
      <div
        v-if="expression"
        class="p-4 bg-gray-900 text-green-400 rounded-lg font-mono text-sm overflow-x-auto break-all whitespace-pre-wrap"
      >
        {{ expression }}
      </div>
      <div v-else class="p-4 bg-gray-100 text-gray-500 rounded-lg text-center">
        <p>No expression generated yet</p>
      </div>
    </div>

    <!-- Validation Error -->
    <div v-if="!isValid && validationError" class="p-3 bg-red-50 border border-red-200 rounded-lg">
      <p class="text-sm text-red-700">
        <strong>Error:</strong> {{ validationError }}
      </p>
    </div>

    <!-- Expression Stats -->
    <div v-if="expression" class="mt-4 grid grid-cols-2 gap-2 text-sm text-gray-600">
      <div class="p-2 bg-gray-50 rounded">
        <p class="text-xs text-gray-500">Length</p>
        <p class="font-semibold text-gray-900">{{ expression.length }} chars</p>
      </div>
      <div class="p-2 bg-gray-50 rounded">
        <p class="text-xs text-gray-500">Complexity</p>
        <p class="font-semibold text-gray-900">{{ getComplexity() }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  expression: string
  isValid: boolean
  validationError?: string
}>()

function getComplexity(): string {
  const length = props.expression.length
  if (length === 0) return 'None'
  if (length < 50) return 'Low'
  if (length < 150) return 'Medium'
  return 'High'
}
</script>
