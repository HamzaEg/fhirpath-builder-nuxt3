<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <h2 class="text-lg font-semibold mb-4 text-gray-900">Select Resource</h2>
    
    <!-- Show selected resource or selector -->
    <div v-if="selectedResource && !showSelector" class="space-y-4">
      <!-- Selected Resource Display -->
      <div class="p-4 bg-indigo-50 border-2 border-indigo-600 rounded-lg">
        <p class="text-sm text-indigo-600 mb-2">Selected Resource</p>
        <p class="text-2xl font-bold text-indigo-900">{{ selectedResource }}</p>
      </div>

      <!-- Change Button -->
      <button
        @click="showSelector = true"
        class="w-full px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition-colors font-medium"
      >
        🔄 Change Resource
      </button>
    </div>

    <!-- Resource Selection Grid (shown when no resource selected or change clicked) -->
    <div v-else class="space-y-4">
      <!-- Search Input -->
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search resources..."
        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />

      <!-- Resource Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          v-for="resource in filteredResources"
          :key="resource"
          @click="selectResourceAndHide(resource)"
          class="px-4 py-3 rounded-lg font-medium transition-all text-left bg-gray-100 text-gray-900 hover:bg-indigo-600 hover:text-white hover:shadow-lg"
        >
          {{ resource }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { FHIR_RESOURCES } from '~/utils/fhirpath'

const props = defineProps<{
  selectedResource: string
}>()

const emit = defineEmits<{
  selectResource: [resource: string]
}>()

const searchQuery = ref('')
const showSelector = ref(false)

const filteredResources = computed(() => {
  return FHIR_RESOURCES.filter(r => 
    r.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

function selectResourceAndHide(resource: string) {
  emit('selectResource', resource)
  showSelector.value = false
  searchQuery.value = ''
}
</script>
