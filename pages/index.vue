<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-6 py-6">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">FHIRPath v4 Query Builder</h1>
            <p class="mt-1 text-gray-600">Visual interface to generate FHIRPath expressions</p>
          </div>
          <div class="text-right">
            <span class="inline-block px-3 py-1 text-sm font-semibold text-indigo-600 bg-indigo-100 rounded-full">
              v4 Compliant
            </span>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-6 py-8">
      <!-- Tab Navigation -->
      <div class="mb-6 flex gap-2 flex-wrap">
        <button
          @click="activeTab = 'quick'"
          :class="[
            'px-6 py-3 rounded-lg font-medium transition-colors',
            activeTab === 'quick'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
          ]"
        >
          ⚡ Quick Builder
        </button>
        <button
          @click="activeTab = 'visual'"
          :class="[
            'px-6 py-3 rounded-lg font-medium transition-colors',
            activeTab === 'visual'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
          ]"
        >
          🎨 Visual Builder
        </button>
        <button
          @click="activeTab = 'advanced'"
          :class="[
            'px-6 py-3 rounded-lg font-medium transition-colors',
            activeTab === 'advanced'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
          ]"
        >
          ⚙️ Advanced Mode
        </button>
      </div>

      <!-- Quick Builder Tab -->
      <div v-if="activeTab === 'quick'" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Main Quick Builder -->
        <div class="lg:col-span-2">
          <QuickQueryBuilder
            @query-generated="handleQuickQueryGenerated"
          />
        </div>

        <!-- Right Panel: Preview -->
        <div class="lg:col-span-1">
          <div class="sticky top-8 space-y-6">
            <!-- Query Preview -->
            <QueryPreview 
              :expression="generatedExpression"
              :is-valid="isValid"
              :validation-error="validationError"
            />

            <!-- Quick Actions -->
            <div class="bg-white rounded-lg shadow-md p-6">
              <h3 class="text-lg font-semibold mb-4 text-gray-900">Actions</h3>
              <div class="space-y-2">
                <button
                  @click="copyToClipboard"
                  class="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  📋 Copy Expression
                </button>
                <button
                  @click="resetQuery"
                  class="w-full px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  🔄 Reset
                </button>
              </div>
            </div>

            <!-- Help Panel -->
            <div class="bg-blue-50 rounded-lg shadow-md p-6 border border-blue-200">
              <h3 class="text-lg font-semibold mb-3 text-blue-900">⚡ Quick Builder Tips</h3>
              <ul class="text-sm text-blue-800 space-y-2">
                <li>✓ Type to autocomplete</li>
                <li>✓ Use arrow keys to navigate</li>
                <li>✓ Press Enter to select</li>
                <li>✓ Builds expressions instantly</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- Visual Builder Tab -->
      <div v-if="activeTab === 'visual'" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Left Panel: Query Builder -->
        <div class="lg:col-span-2">
          <div class="space-y-6">
            <!-- Resource Selection -->
            <ResourceSelector 
              :selected-resource="selectedResource"
              @select-resource="selectResource"
            />

            <!-- Property Selector -->
            <div v-if="selectedResource" class="bg-white rounded-lg shadow-md p-6">
              <h2 class="text-lg font-semibold mb-4 text-gray-900">Properties</h2>
              <PropertySelector 
                :resource="selectedResource"
                :selected-properties="selectedProperties"
                @add-property="addProperty"
                @remove-property="removeProperty"
              />
            </div>

            <!-- LinkId Filter for QuestionnaireResponse -->
            <div v-if="selectedResource === 'QuestionnaireResponse'" class="bg-blue-50 rounded-lg shadow-md p-6 border-2 border-blue-300">
              <LinkIdFilter
                :resource="loadedResource"
                @add-filter="(expr) => {
                  advancedExpression = expr
                  activeTab = 'advanced'
                }"
              />
            </div>

            <!-- Conditions Builder -->
            <div v-if="selectedResource" class="bg-white rounded-lg shadow-md p-6">
              <h2 class="text-lg font-semibold mb-4 text-gray-900">Conditions</h2>
              <ConditionBuilder 
                :conditions="conditions"
                :available-properties="getAvailableProperties()"
                @add-condition="addCondition"
                @remove-condition="removeCondition"
                @update-condition="updateCondition"
              />
            </div>

            <!-- Functions -->
            <div v-if="selectedResource" class="bg-white rounded-lg shadow-md p-6">
              <h2 class="text-lg font-semibold mb-4 text-gray-900">Functions</h2>
              <FunctionSelector 
                :selected-functions="selectedFunctions"
                @add-function="addFunction"
                @remove-function="removeFunction"
              />
            </div>
          </div>
        </div>

        <!-- Right Panel: Preview & Output -->
        <div class="lg:col-span-1">
          <div class="sticky top-8 space-y-6">
            <!-- Query Preview (FIRST - Main Result) -->
            <QueryPreview 
              :expression="generatedExpression"
              :is-valid="isValid"
              :validation-error="validationError"
            />

            <!-- Quick Actions -->
            <div class="bg-white rounded-lg shadow-md p-6">
              <h3 class="text-lg font-semibold mb-4 text-gray-900">Actions</h3>
              <div class="space-y-2">
                <button
                  @click="copyToClipboard"
                  class="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  📋 Copy Expression
                </button>
                <button
                  @click="resetQuery"
                  class="w-full px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  🔄 Reset
                </button>
              </div>
            </div>

            <!-- Resource Loader -->
            <ResourceLoader
              @resource-loaded="(resource, type) => {
                loadedResource = resource
                selectedResource = type
              }"
            />

            <!-- Results Display -->
            <ResultsDisplay
              :resource-type="selectedResource"
              :expression="generatedExpression"
              :resource="loadedResource"
            />

            <!-- Help Panel -->
            <div class="bg-blue-50 rounded-lg shadow-md p-6 border border-blue-200">
              <h3 class="text-lg font-semibold mb-3 text-blue-900">💡 Tips</h3>
              <ul class="text-sm text-blue-800 space-y-2">
                <li>✓ Select a FHIR resource first</li>
                <li>✓ Drag properties to reorder</li>
                <li>✓ Add conditions to filter</li>
                <li>✓ Use functions for aggregation</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- Advanced Builder Tab -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Advanced Query Builder -->
        <div>
          <AdvancedQueryBuilder
            :initial-expression="generatedExpression"
            @expression-updated="handleExpressionUpdate"
            @parsed="handleExpressionParsed"
          />
        </div>

        <!-- Preview on the right -->
        <div class="sticky top-8 space-y-6">
          <QueryPreview
            :expression="generatedExpression"
            :is-valid="isValid"
            :validation-error="validationError"
          />

          <!-- Quick Actions -->
          <div class="bg-white rounded-lg shadow-md p-6">
            <h3 class="text-lg font-semibold mb-4 text-gray-900">Actions</h3>
            <div class="space-y-2">
              <button
                @click="copyToClipboard"
                class="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
              >
                📋 Copy Expression
              </button>
              <button
                @click="resetQuery"
                class="w-full px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition-colors font-medium"
              >
                🔄 Reset
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { FHIRPathQuery, FHIRPathCondition } from '~/utils/fhirpath'
import { 
  generateFHIRPath, 
  validateFHIRPath, 
  parseFHIRPathExpression,
  RESOURCE_PROPERTIES 
} from '~/utils/fhirpath'
import ResourceSelector from '~/components/ResourceSelector.vue'
import PropertySelector from '~/components/PropertySelector.vue'
import ConditionBuilder from '~/components/ConditionBuilder.vue'
import FunctionSelector from '~/components/FunctionSelector.vue'
import QueryPreview from '~/components/QueryPreview.vue'
import AdvancedQueryBuilder from '~/components/AdvancedQueryBuilder.vue'
import ResultsDisplay from '~/components/ResultsDisplay.vue'
import ResourceLoader from '~/components/ResourceLoader.vue'
import LinkIdFilter from '~/components/LinkIdFilter.vue'

const activeTab = ref<'visual' | 'advanced'>('visual')

const selectedResource = ref<string>('')
const selectedProperties = ref<string[]>([])
const conditions = ref<FHIRPathCondition[]>([])
const selectedFunctions = ref<any[]>([])
const advancedExpression = ref<string>('')
const loadedResource = ref<any>(null)

const query = computed<FHIRPathQuery>(() => ({
  resource: selectedResource.value,
  properties: selectedProperties.value.map(p => ({
    id: p,
    type: 'property',
    name: p,
    label: p,
  })),
  conditions: conditions.value,
  functions: selectedFunctions.value,
  advanced: advancedExpression.value,
}))

const generatedExpression = computed(() => {
  if (activeTab.value === 'advanced' && advancedExpression.value) {
    return advancedExpression.value
  }
  
  if (!selectedResource.value) return ''
  return generateFHIRPath(query.value)
})

const { valid: isValid, error: validationError } = computed(() => {
  if (!generatedExpression.value) {
    return { valid: false, error: 'No expression generated' }
  }
  return validateFHIRPath(generatedExpression.value)
})

function selectResource(resource: string) {
  selectedResource.value = resource
  selectedProperties.value = []
  conditions.value = []
  selectedFunctions.value = []
}

function addProperty(property: string) {
  if (!selectedProperties.value.includes(property)) {
    selectedProperties.value.push(property)
  }
}

function removeProperty(property: string) {
  selectedProperties.value = selectedProperties.value.filter(p => p !== property)
}

function addCondition(condition: FHIRPathCondition) {
  conditions.value.push(condition)
}

function removeCondition(index: number) {
  conditions.value.splice(index, 1)
}

function updateCondition(index: number, condition: FHIRPathCondition) {
  conditions.value[index] = condition
}

function addFunction(fn: any) {
  if (!selectedFunctions.value.find(f => f.name === fn.name || f === fn)) {
    selectedFunctions.value.push(typeof fn === 'string' ? { name: fn } : fn)
  }
}

function removeFunction(fn: string | any) {
  const fnName = typeof fn === 'string' ? fn : fn.name
  selectedFunctions.value = selectedFunctions.value.filter(f => {
    const name = typeof f === 'string' ? f : f.name
    return name !== fnName
  })
}

function getAvailableProperties(): string[] {
  return selectedResource.value 
    ? (RESOURCE_PROPERTIES[selectedResource.value] || [])
    : []
}

function handleExpressionUpdate(expr: string) {
  advancedExpression.value = expr
}

function handleExpressionParsed(expr: string) {
  const parsed = parseFHIRPathExpression(expr)
  if (parsed) {
    if (parsed.resource) {
      selectedResource.value = parsed.resource
    }
    if (parsed.properties) {
      selectedProperties.value = parsed.properties.map(p => p.name)
    }
  }
}

function copyToClipboard() {
  if (generatedExpression.value) {
    navigator.clipboard.writeText(generatedExpression.value)
    alert('Expression copied to clipboard!')
  }
}

function resetQuery() {
  selectedResource.value = ''
  selectedProperties.value = []
  conditions.value = []
  selectedFunctions.value = []
  advancedExpression.value = ''
  activeTab.value = 'visual'
}
</script>

<style scoped>
/* Smooth transitions */
* {
  transition: all 0.3s ease;
}
</style>
