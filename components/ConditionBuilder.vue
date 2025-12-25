<template>
  <div>
    <div v-if="conditions.length === 0" class="text-center py-6 text-gray-500">
      <p>No conditions added yet</p>
    </div>

    <div v-else class="space-y-4">
      <div v-for="(condition, index) in conditions" :key="index" class="p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <!-- Property Select -->
          <select
            :value="condition.property"
            @change="(e) => updateConditionField(index, 'property', (e.target as HTMLSelectElement).value)"
            class="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
          >
            <option value="">Select property...</option>
            <option v-for="prop in availableProperties" :key="prop" :value="prop">
              {{ prop }}
            </option>
          </select>

          <!-- Operator Select -->
          <select
            :value="condition.operator"
            @change="(e) => updateConditionField(index, 'operator', (e.target as HTMLSelectElement).value)"
            class="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
          >
            <option value="eq">Equals (=)</option>
            <option value="ne">Not Equals (!=)</option>
            <option value="lt">Less Than (<)</option>
            <option value="le">Less Than Or Equal (<=)</option>
            <option value="gt">Greater Than (>)</option>
            <option value="ge">Greater Than Or Equal (>=)</option>
            <option value="contains">Contains</option>
            <option value="in">In</option>
            <option value="exists">Exists</option>
          </select>

          <!-- Value Input -->
          <input
            v-if="condition.operator !== 'exists'"
            :value="condition.value"
            @input="(e) => updateConditionField(index, 'value', (e.target as HTMLInputElement).value)"
            type="text"
            placeholder="Value..."
            class="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
          />
        </div>

        <button
          @click="removeCondition(index)"
          class="w-full px-3 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors text-sm"
        >
          Remove Condition
        </button>
      </div>
    </div>

    <!-- Add New Condition -->
    <button
      @click="addNewCondition"
      class="w-full mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
    >
      + Add Condition
    </button>
  </div>
</template>

<script setup lang="ts">
import type { FHIRPathCondition } from '~/utils/fhirpath'

const props = defineProps<{
  conditions: FHIRPathCondition[]
  availableProperties: string[]
}>()

const emit = defineEmits<{
  addCondition: [condition: FHIRPathCondition]
  removeCondition: [index: number]
  updateCondition: [index: number, condition: FHIRPathCondition]
}>()

function addNewCondition() {
  const newCondition: FHIRPathCondition = {
    property: '',
    operator: 'eq',
    value: '',
  }
  emit('addCondition', newCondition)
}

function removeCondition(index: number) {
  emit('removeCondition', index)
}

function updateConditionField(index: number, field: keyof FHIRPathCondition, value: string) {
  const condition = { ...props.conditions[index] }
  condition[field] = value as never
  emit('updateCondition', index, condition)
}
</script>
