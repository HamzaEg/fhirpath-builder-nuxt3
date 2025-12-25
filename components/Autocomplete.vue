<template>
  <div class="relative w-full">
    <!-- Input Field -->
    <div class="relative">
      <input
        v-model="query"
        :placeholder="placeholder"
        @input="handleInput"
        @focus="showDropdown = true"
        @blur="closeDropdownLater"
        @keydown.down="selectNext"
        @keydown.up="selectPrev"
        @keydown.enter="selectItem"
        @keydown.escape="showDropdown = false"
        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900"
      />
      <span v-if="loading" class="absolute right-3 top-2.5 text-indigo-500">⏳</span>
      <span v-else-if="filteredItems.length > 0" class="absolute right-3 top-2.5 text-gray-400 text-sm">
        ↓
      </span>
    </div>

    <!-- Dropdown List -->
    <div
      v-if="showDropdown && (filteredItems.length > 0 || hasCustomInput)"
      class="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-64 overflow-y-auto"
    >
      <!-- Results -->
      <div v-if="filteredItems.length > 0">
        <button
          v-for="(item, index) in filteredItems"
          :key="item.value"
          @click="selectByIndex(index)"
          @mouseover="selectedIndex = index"
          :class="[
            'w-full px-4 py-2 text-left text-sm hover:bg-indigo-100 transition-colors border-b border-gray-100 last:border-b-0',
            selectedIndex === index ? 'bg-indigo-100 text-indigo-900 font-medium' : 'text-gray-900'
          ]"
        >
          <div class="flex items-center justify-between">
            <span>{{ item.label }}</span>
            <span v-if="item.description" class="text-xs text-gray-500 ml-2">{{ item.description }}</span>
          </div>
        </button>
      </div>

      <!-- Custom Input Option (when enabled) -->
      <button
        v-if="allowCustomInput && query && !filteredItems.some(item => item.value === query)"
        @click="selectCustom"
        class="w-full px-4 py-2 text-left text-sm hover:bg-blue-100 bg-blue-50 text-blue-900 font-medium border-t border-gray-200"
      >
        + Use custom: "{{ query }}"
      </button>

      <!-- Empty State -->
      <div v-if="filteredItems.length === 0 && !allowCustomInput" class="p-4 text-center text-gray-500 text-sm">
        No results found for "{{ query }}"
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface AutocompleteItem {
  value: string
  label: string
  description?: string
  category?: string
}

interface Props {
  items: AutocompleteItem[]
  placeholder?: string
  allowCustomInput?: boolean
  loading?: boolean
  caseSensitive?: boolean
  minChars?: number
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Type to search...',
  allowCustomInput: false,
  loading: false,
  caseSensitive: false,
  minChars: 0,
})

const emit = defineEmits<{
  selected: [item: AutocompleteItem | { value: string; label: string }]
  input: [value: string]
}>()

const query = ref('')
const showDropdown = ref(false)
const selectedIndex = ref(0)
const dropdownTimeout = ref<ReturnType<typeof setTimeout> | null>(null)

const hasCustomInput = computed(() => props.allowCustomInput && query.value.length > 0)

const filteredItems = computed(() => {
  if (query.value.length < props.minChars) return []

  const searchQuery = props.caseSensitive ? query.value : query.value.toLowerCase()

  return props.items.filter(item => {
    const itemValue = props.caseSensitive ? item.value : item.value.toLowerCase()
    const itemLabel = props.caseSensitive ? item.label : item.label.toLowerCase()

    return itemValue.includes(searchQuery) || itemLabel.includes(searchQuery)
  })
})

function handleInput() {
  selectedIndex.value = 0
  showDropdown.value = true
  emit('input', query.value)
}

function selectNext() {
  if (filteredItems.value.length > 0) {
    selectedIndex.value = (selectedIndex.value + 1) % filteredItems.value.length
  }
}

function selectPrev() {
  if (filteredItems.value.length > 0) {
    selectedIndex.value = selectedIndex.value === 0 ? filteredItems.value.length - 1 : selectedIndex.value - 1
  }
}

function selectItem() {
  if (selectedIndex.value < filteredItems.value.length) {
    selectByIndex(selectedIndex.value)
  } else if (props.allowCustomInput && query.value) {
    selectCustom()
  }
}

function selectByIndex(index: number) {
  if (index < filteredItems.value.length) {
    const item = filteredItems.value[index]
    query.value = item.label
    emit('selected', item)
    showDropdown.value = false
  }
}

function selectCustom() {
  emit('selected', {
    value: query.value,
    label: query.value,
  })
  showDropdown.value = false
}

function closeDropdownLater() {
  dropdownTimeout.value = setTimeout(() => {
    showDropdown.value = false
  }, 100)
}

watch(
  () => props.items,
  () => {
    selectedIndex.value = 0
  }
)
</script>
