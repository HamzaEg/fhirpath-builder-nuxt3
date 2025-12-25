<template>
  <div>
    <!-- Property Selection Step 1: Select Main Property -->
    <div v-if="selectedProperties.length === 0 || !currentProperty" class="mb-4">
      <label class="block text-sm font-medium text-gray-900 mb-2">Select Property</label>
      <select
        v-model="mainProperty"
        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
      >
        <option value="">Choose a property...</option>
        <option v-for="prop in resource ? getResourceProperties(resource) : []" :key="prop" :value="prop">
          {{ prop }}
        </option>
      </select>
    </div>

    <!-- Property Selection Step 2: Show Sub-Properties if available -->
    <div v-if="mainProperty && hasSubProperties(mainProperty)" class="mb-4">
      <label class="block text-sm font-medium text-gray-900 mb-2">
        Select from <strong>{{ mainProperty }}</strong>
      </label>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
        <button
          v-for="subProp in getSubProperties(mainProperty)"
          :key="subProp"
          @click="addFullProperty(mainProperty + '.' + subProp)"
          class="px-3 py-2 bg-indigo-100 text-indigo-900 rounded-lg hover:bg-indigo-200 transition-colors text-sm font-medium text-left"
        >
          .{{ subProp }}
        </button>
      </div>
      <button
        @click="addFullProperty(mainProperty)"
        class="w-full px-4 py-2 bg-gray-300 text-gray-900 rounded-lg hover:bg-gray-400 transition-colors font-medium text-sm"
      >
        Use entire {{ mainProperty }}
      </button>
    </div>

    <!-- If no sub-properties, just add the property -->
    <div v-else-if="mainProperty && !hasSubProperties(mainProperty)" class="mb-4">
      <button
        @click="addFullProperty(mainProperty)"
        class="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
      >
        + Add {{ mainProperty }}
      </button>
    </div>

    <!-- Selected Properties List -->
    <div v-if="selectedProperties.length > 0" class="space-y-3">
      <h3 class="text-sm font-semibold text-gray-900">Selected Properties</h3>
      <div
        v-for="(prop, index) in selectedProperties"
        :key="prop"
        class="flex items-center justify-between p-3 bg-indigo-50 border border-indigo-200 rounded-lg"
      >
        <div class="flex-1">
          <div class="text-sm font-medium text-gray-900">{{ prop }}</div>
          <div class="text-xs text-indigo-600">{{ resource }}.{{ prop }}</div>
        </div>
        <button
          @click="removeProp(prop)"
          class="px-3 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors"
        >
          ✕
        </button>
      </div>

      <!-- Add Another Property Button -->
      <button
        @click="resetSelection"
        class="w-full mt-4 px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition-colors font-medium"
      >
        + Add Another Property
      </button>

      <!-- Property Chain Preview -->
      <div class="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
        <p class="text-xs text-gray-600 mb-1"><strong>Full Path:</strong></p>
        <p class="text-sm font-mono text-gray-900 break-all">{{ resource }}.{{ selectedProperties.join('.') }}</p>
      </div>
    </div>

    <div v-else class="text-center py-8 text-gray-500">
      <p>No properties selected yet</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RESOURCE_PROPERTIES } from '~/utils/fhirpath'

const props = defineProps<{
  resource: string
  selectedProperties: string[]
}>()

const emit = defineEmits<{
  addProperty: [property: string]
  removeProperty: [property: string]
}>()

const mainProperty = ref('')

// Sub-properties for common FHIR elements
const SUB_PROPERTIES: Record<string, string[]> = {
  name: ['given', 'family', 'prefix', 'suffix', 'use', 'period'],
  address: ['line', 'city', 'district', 'state', 'postalCode', 'country', 'use', 'period'],
  telecom: ['system', 'value', 'use', 'period'],
  identifier: ['use', 'type', 'system', 'value', 'period'],
  contact: ['relationship', 'name', 'telecom', 'address'],
  coding: ['system', 'version', 'code', 'display'],
  code: ['coding', 'text'],
  value: ['value', 'comparator', 'unit', 'system', 'code'],
  valueQuantity: ['value', 'comparator', 'unit', 'system', 'code'],
  answer: ['valueString', 'valueBoolean', 'valueDate', 'valueDateTime', 'valueTime', 'valueDecimal', 'valueInteger'],
  item: ['linkId', 'text', 'answer'],
  doseAndRate: ['type', 'doseQuantity', 'rateQuantity', 'rateRatio'],
  dosageInstruction: ['sequence', 'text', 'additionalInstruction', 'timing', 'asNeeded', 'route', 'method', 'doseAndRate', 'maxDosePerPeriod'],
  timing: ['event', 'repeat'],
  repeat: ['count', 'countMax', 'duration', 'durationMax', 'durationUnit', 'frequency', 'frequencyMax', 'period', 'periodMax', 'periodUnit', 'dayOfWeek', 'timeOfDay'],
}

function getResourceProperties(resource: string): string[] {
  return RESOURCE_PROPERTIES[resource] || []
}

function hasSubProperties(property: string): boolean {
  return SUB_PROPERTIES[property] && SUB_PROPERTIES[property].length > 0
}

function getSubProperties(property: string): string[] {
  return SUB_PROPERTIES[property] || []
}

function addFullProperty(fullPath: string) {
  emit('addProperty', fullPath)
  resetSelection()
}

function removeProp(property: string) {
  emit('removeProperty', property)
}

function resetSelection() {
  mainProperty.value = ''
}
</script>
