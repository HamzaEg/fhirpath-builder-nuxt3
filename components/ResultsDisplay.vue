<template>
  <div v-if="result !== null" class="bg-white rounded-lg shadow-md p-6">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-lg font-semibold text-gray-900">📊 Results</h3>
      <span class="text-sm px-3 py-1 bg-green-100 text-green-700 rounded-full">
        {{ resultType }}
      </span>
    </div>

    <!-- Display Results -->
    <div v-if="isArray(result)" class="space-y-3">
      <div
        v-if="result.length === 0"
        class="p-4 bg-gray-50 rounded-lg text-center text-gray-500"
      >
        No results (empty array)
      </div>
      <div
        v-for="(item, index) in result"
        :key="index"
        class="p-3 bg-indigo-50 border border-indigo-200 rounded-lg"
      >
        <div v-if="typeof item === 'object'" class="space-y-1">
          <div v-for="(value, key) in item" :key="key" class="text-sm">
            <span class="text-indigo-600 font-medium">{{ key }}:</span>
            <span class="text-gray-900">{{ formatValue(value) }}</span>
          </div>
        </div>
        <div v-else class="font-mono text-sm text-gray-900">{{ formatValue(item) }}</div>
      </div>
    </div>

    <!-- Single Result -->
    <div v-else-if="typeof result === 'object'" class="space-y-2">
      <div
        v-for="(value, key) in result"
        :key="key"
        class="flex items-start justify-between p-3 bg-gray-50 rounded-lg"
      >
        <span class="text-sm font-medium text-gray-600">{{ key }}:</span>
        <span class="text-sm font-semibold text-gray-900">{{ formatValue(value) }}</span>
      </div>
    </div>

    <!-- String/Number Result -->
    <div v-else class="p-4 bg-indigo-100 border border-indigo-300 rounded-lg">
      <div class="text-sm text-indigo-600 mb-2">Value</div>
      <div class="text-lg font-bold text-indigo-900">{{ formatValue(result) }}</div>
    </div>

    <!-- JSON Display (collapsed) -->
    <details class="mt-4 pt-4 border-t border-gray-200">
      <summary class="text-sm font-medium text-gray-600 cursor-pointer hover:text-gray-900">
        📋 Raw JSON
      </summary>
      <pre class="mt-3 p-3 bg-gray-900 text-green-400 rounded-lg font-mono text-xs overflow-x-auto">{{ JSON.stringify(result, null, 2) }}</pre>
    </details>
  </div>

  <!-- No Result -->
  <div v-else class="bg-gray-50 rounded-lg shadow-md p-6 text-center">
    <p class="text-gray-500">No results yet. Load a resource and select an expression to see results.</p>
    
    <!-- Debug Info -->
    <div v-if="props.expression || props.resource" class="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-left text-xs">
      <p class="font-semibold text-yellow-800 mb-2">Debug Info:</p>
      <p class="text-yellow-700">Expression: <span class="font-mono">{{ props.expression || '(empty)' }}</span></p>
      <p class="text-yellow-700">Resource: <span class="font-mono">{{ props.resource ? props.resource.resourceType : '(none)' }}</span></p>
      <p class="text-yellow-700">Resource Type Prop: <span class="font-mono">{{ props.resourceType || '(none)' }}</span></p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { getSampleResource, formatValue as fmtValue } from '~/utils/sampleData'

const props = defineProps<{
  resourceType?: string
  expression?: string
  resource?: any // Allow passing resource directly
}>()

const result = ref<any>(null)

const resultType = computed(() => {
  if (Array.isArray(result.value)) return `Array[${result.value.length}]`
  if (typeof result.value === 'object') return 'Object'
  if (typeof result.value === 'boolean') return 'Boolean'
  if (typeof result.value === 'number') return 'Number'
  if (typeof result.value === 'string') return 'String'
  return 'Unknown'
})

function isArray(val: any): boolean {
  return Array.isArray(val)
}

function formatValue(value: any): string {
  return fmtValue(value)
}

function evaluateExpression() {
  console.log('=== EVALUATE EXPRESSION ===')
  console.log('Props - expression:', props.expression)
  console.log('Props - resourceType:', props.resourceType)
  console.log('Props - resource:', props.resource?.resourceType)
  
  // Require both expression and a resource
  if (!props.expression || !props.expression.trim()) {
    console.log('No expression provided')
    result.value = null
    return
  }

  try {
    // Use passed resource first, then try to get sample
    let resource = props.resource
    
    if (!resource && props.resourceType) {
      resource = getSampleResource(props.resourceType)
      console.log('Loaded sample resource:', resource?.resourceType)
    }
    
    if (!resource) {
      console.log('No resource available')
      result.value = null
      return
    }

    // Evaluate the FHIRPath expression
    const evaluated = evaluatePath(resource, props.expression)
    result.value = evaluated !== undefined ? evaluated : null
    
    console.log('Evaluation result:', result.value)
  } catch (e) {
    console.error('Evaluation error:', e)
    result.value = { error: 'Expression evaluation failed', message: String(e) }
  }
}

function evaluatePath(obj: any, path: string): any {
  try {
    console.log('evaluatePath called with path:', path, 'obj type:', obj.resourceType)
    
    // Normalize path - remove whitespace
    let cleanPath = path.trim()
    
    // If path is just the resource type name, return the whole object
    const resourceTypes = ['Patient', 'Condition', 'Observation', 'Medication', 'MedicationRequest', 'Procedure', 'AllergyIntolerance', 'Immunization', 'QuestionnaireResponse']
    if (resourceTypes.includes(cleanPath) || cleanPath === obj.resourceType) {
      console.log('Path is just resource type, returning whole object')
      return obj
    }
    
    // Remove resource type prefix if present (e.g., "Patient." or "Condition.")
    cleanPath = cleanPath.replace(/^[A-Z][a-zA-Z]+\./, '')
    
    // If nothing left after removing prefix, return the whole object
    if (!cleanPath) {
      return obj
    }
    
    // Handle .where() filters by converting them to process the expression piece by piece
    // Split by .where( to find filter expressions
    let current = obj
    let remainingPath = cleanPath
    
    // Process the path, handling .where() filters
    while (remainingPath) {
      // Check if there's a .where() filter
      const whereMatch = remainingPath.match(/^([^.]+)\.where\(([^)]+)\)(.*)/)
      
      if (whereMatch) {
        const [, propName, condition, rest] = whereMatch
        
        // Get the property
        if (Array.isArray(current)) {
          const results = []
          for (const item of current) {
            if (item && typeof item === 'object' && propName in item) {
              const value = item[propName]
              if (Array.isArray(value)) {
                results.push(...value)
              } else {
                results.push(value)
              }
            }
          }
          current = results
        } else if (current && typeof current === 'object') {
          current = current[propName]
        }
        
        // Apply the where filter
        if (Array.isArray(current)) {
          console.log('Applying where filter:', condition)
          current = filterByCondition(current, condition)
        }
        
        // Continue with remaining path
        remainingPath = rest.startsWith('.') ? rest.slice(1) : rest
      } else {
        // No .where() filter, process normally
        const nextDot = remainingPath.indexOf('.')
        const part = nextDot === -1 ? remainingPath : remainingPath.substring(0, nextDot)
        remainingPath = nextDot === -1 ? '' : remainingPath.substring(nextDot + 1)
        
        if (!part) break
        
        if (current === null || current === undefined) {
          console.log('Reached null/undefined at part:', part)
          return null
        }
        
        // Handle function calls like .first(), .last(), .count()
        if (part.endsWith('()')) {
          const funcName = part.slice(0, -2)
          if (funcName === 'first' && Array.isArray(current)) {
            current = current[0]
          } else if (funcName === 'last' && Array.isArray(current)) {
            current = current[current.length - 1]
          } else if (funcName === 'count' && Array.isArray(current)) {
            current = current.length
          } else if (funcName === 'empty' && Array.isArray(current)) {
            current = current.length === 0
          } else if (funcName === 'exists') {
            current = current !== null && current !== undefined
          }
        }
        // Handle array access like name[0]
        else if (part.includes('[') && part.includes(']')) {
          const [prop, rest] = part.split('[')
          const index = parseInt(rest.replace(']', ''))
          if (prop) {
            current = current[prop]
          }
          if (Array.isArray(current)) {
            current = current[index]
          }
        }
        // Handle normal property access
        else if (part) {
          console.log('Accessing property:', part, 'current is array:', Array.isArray(current))
          
          // If current is an array, apply the property to each element
          if (Array.isArray(current)) {
            const results = []
            for (const item of current) {
              if (item && typeof item === 'object' && part in item) {
                const value = item[part]
                // If the value is also an array, flatten it
                if (Array.isArray(value)) {
                  results.push(...value)
                } else {
                  results.push(value)
                }
              }
            }
            current = results.length > 0 ? results : null
            console.log('Applied property to array, got:', current)
          } else {
            // Regular property access on object
            current = current[part]
          }
        }
      }
    }

    console.log('Final result:', current)
    return current
  } catch (e) {
    console.error('Error evaluating path:', e, 'path:', path)
    return null
  }
}

// Helper function to filter array by condition
function filterByCondition(items: any[], condition: string): any[] {
  try {
    // Parse condition like: linkId='1' or name='John'
    const conditionMatch = condition.match(/([^=]+)=['"]([^'"]+)['"]/)
    if (!conditionMatch) return items
    
    const [, property, value] = conditionMatch
    const trimmedProp = property.trim()
    
    return items.filter(item => {
      if (!item || typeof item !== 'object') return false
      return item[trimmedProp] === value
    })
  } catch (e) {
    console.error('Error filtering by condition:', e)
    return items
  }
}

watch(() => [props.resourceType, props.expression, props.resource], evaluateExpression, { deep: true })

// Initial evaluation
evaluateExpression()
</script>
