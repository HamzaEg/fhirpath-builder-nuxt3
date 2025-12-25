<template>
  <div class="bg-blue-50 rounded-lg p-4 border border-blue-200">
    <h4 class="text-sm font-semibold text-blue-900 mb-3">🔍 Filter QuestionnaireResponse Items</h4>
    
    <div class="space-y-3">
      <!-- Available LinkIds (if resource is provided) -->
      <div v-if="availableLinkIds.length > 0" class="space-y-2">
        <p class="text-xs font-medium text-blue-800">Available Items in Resource:</p>
        <div class="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
          <button
            v-for="item in availableLinkIds"
            :key="item.linkId"
            @click="selectLinkId(item.linkId)"
            :class="[
              'text-left px-2 py-1 rounded text-xs transition-colors',
              linkIdValue === item.linkId
                ? 'bg-blue-600 text-white font-semibold'
                : 'bg-white border border-blue-300 text-blue-900 hover:bg-blue-100'
            ]"
          >
            <div class="font-medium">{{ item.linkId }}</div>
            <div v-if="item.text" class="text-xs opacity-75 truncate">{{ item.text }}</div>
          </button>
        </div>
      </div>

      <!-- Manual LinkId Input -->
      <div>
        <label class="block text-xs font-medium text-blue-800 mb-1">Or enter LinkId manually:</label>
        <div class="flex gap-2">
          <input
            v-model="linkIdValue"
            type="text"
            placeholder="e.g., '1' or 'question-1'"
            class="flex-1 px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900"
          />
        </div>
      </div>

      <!-- Include Nested Items Checkbox -->
      <label class="flex items-center gap-2 text-xs text-blue-800">
        <input
          v-model="includeNested"
          type="checkbox"
          class="rounded border-blue-300"
        />
        <span>Include nested items (item.item.where)</span>
      </label>

      <!-- Property to extract -->
      <div>
        <label class="block text-xs font-medium text-blue-800 mb-1">Extract from item:</label>
        <select
          v-model="propertyToExtract"
          class="w-full px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900"
        >
          <option value="answer">answer (item responses)</option>
          <option value="text">text (item question)</option>
          <option value="linkId">linkId (item id)</option>
          <option value="">entire item (all properties)</option>
        </select>
      </div>

      <!-- Generated Expression -->
      <div class="p-2 bg-white rounded border border-blue-200">
        <p class="text-xs text-blue-700 font-medium mb-1">Generated Expression:</p>
        <p class="text-xs font-mono bg-blue-900 text-blue-200 p-2 rounded break-all">
          {{ generatedExpression }}
        </p>
      </div>

      <!-- Add Button -->
      <button
        @click="addFilterExpression"
        :disabled="!linkIdValue"
        class="w-full px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors font-medium"
      >
        ✓ Add LinkId Filter
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface LinkIdItem {
  linkId: string
  text?: string
}

const props = defineProps<{
  resource?: any
}>()

const emit = defineEmits<{
  addFilter: [expression: string]
}>()

const linkIdValue = ref('')
const propertyToExtract = ref('answer')
const includeNested = ref(false)
const availableLinkIds = ref<LinkIdItem[]>([])

// Extract available linkIds from the loaded resource
watch(() => props.resource, (resource) => {
  if (resource && resource.item && Array.isArray(resource.item)) {
    const items: LinkIdItem[] = []
    
    resource.item.forEach((item: any) => {
      items.push({
        linkId: item.linkId,
        text: item.text
      })
    })
    
    availableLinkIds.value = items
  }
}, { deep: true, immediate: true })

const generatedExpression = computed(() => {
  if (!linkIdValue.value) return ''
  
  const basePath = includeNested.value 
    ? `QuestionnaireResponse.item.item.where(linkId='${linkIdValue.value}')`
    : `QuestionnaireResponse.item.where(linkId='${linkIdValue.value}')`
  
  if (!propertyToExtract.value) {
    return basePath
  }
  
  return `${basePath}.${propertyToExtract.value}`
})

function selectLinkId(id: string) {
  linkIdValue.value = id
}

function addFilterExpression() {
  if (generatedExpression.value) {
    emit('addFilter', generatedExpression.value)
    linkIdValue.value = ''
  }
}
</script>
