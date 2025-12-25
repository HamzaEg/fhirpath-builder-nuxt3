/**
 * FHIRPath v4 Query Builder Utilities
 * Provides types and functions for building FHIRPath expressions
 */

export interface FHIRPathElement {
  id: string
  type: 'resource' | 'property' | 'filter' | 'function' | 'operator'
  name: string
  label: string
  value?: string
  description?: string
}

export interface FHIRPathCondition {
  property: string
  operator: 'eq' | 'ne' | 'lt' | 'le' | 'gt' | 'ge' | 'contains' | 'in' | 'exists'
  value: string
}

export interface FHIRPathFunction {
  name: string
  params?: string[]
}

export interface FHIRPathQuery {
  resource: string
  properties: FHIRPathElement[]
  conditions: FHIRPathCondition[]
  functions: FHIRPathFunction[]
  advanced?: string // For complex expressions
}

// Common FHIR Resources
export const FHIR_RESOURCES = [
  'Patient',
  'Observation',
  'Condition',
  'Medication',
  'MedicationRequest',
  'Procedure',
  'AllergyIntolerance',
  'Immunization',
  'CarePlan',
  'Goal',
  'Encounter',
  'Appointment',
  'Organization',
  'Practitioner',
  'PractitionerRole',
  'Location',
  'Device',
  'DiagnosticReport',
  'DocumentReference',
  'QuestionnaireResponse',
]

// Common properties by resource type
export const RESOURCE_PROPERTIES: Record<string, string[]> = {
  Patient: ['id', 'name', 'birthDate', 'gender', 'address', 'telecom', 'contact', 'maritalStatus'],
  Observation: ['id', 'status', 'code', 'subject', 'value', 'effective', 'issued', 'performer'],
  Condition: ['id', 'code', 'subject', 'onset', 'abatement', 'recordedDate', 'clinicalStatus'],
  Medication: ['id', 'code', 'status', 'manufacturer'],
  MedicationRequest: ['id', 'status', 'intent', 'medication', 'subject', 'authoredOn', 'requester'],
  Procedure: ['id', 'status', 'code', 'subject', 'performed', 'performer'],
  AllergyIntolerance: ['id', 'clinicalStatus', 'code', 'patient', 'onsetDateTime', 'reaction'],
  Immunization: ['id', 'status', 'vaccineCode', 'patient', 'occurrenceDateTime', 'performer'],
  QuestionnaireResponse: ['id', 'questionnaire', 'subject', 'authored', 'status', 'item'],
}

// FHIRPath Operators
export const FHIR_OPERATORS = [
  { value: 'eq', label: 'Equals (=)' },
  { value: 'ne', label: 'Not Equals (!=)' },
  { value: 'lt', label: 'Less Than (<)' },
  { value: 'le', label: 'Less Than Or Equal (<=)' },
  { value: 'gt', label: 'Greater Than (>)' },
  { value: 'ge', label: 'Greater Than Or Equal (>=)' },
  { value: 'contains', label: 'Contains' },
  { value: 'in', label: 'In' },
  { value: 'exists', label: 'Exists' },
]

// FHIRPath Functions
export const FHIR_FUNCTIONS = [
  { value: 'where', label: 'Where() - Filter items' },
  { value: 'select', label: 'Select() - Transform items' },
  { value: 'count', label: 'Count() - Count items' },
  { value: 'first', label: 'First() - Get first item' },
  { value: 'last', label: 'Last() - Get last item' },
  { value: 'empty', label: 'Empty() - Check if empty' },
  { value: 'exists', label: 'Exists() - Check if exists' },
  { value: 'distinct', label: 'Distinct() - Get unique values' },
  { value: 'orderBy', label: 'OrderBy() - Sort items' },
  { value: 'all', label: 'All() - Check all match' },
  { value: 'split', label: 'Split() - Split string' },
  { value: 'substring', label: 'Substring() - Get substring' },
  { value: 'startsWith', label: 'StartsWith() - Check prefix' },
  { value: 'endsWith', label: 'EndsWith() - Check suffix' },
  { value: 'contains', label: 'Contains() - Check contains' },
  { value: 'toString', label: 'ToString() - Convert to string' },
  { value: 'iif', label: 'Iif() - Conditional expression' },
]

/**
 * Generate FHIRPath expression string
 */
export function generateFHIRPath(query: FHIRPathQuery): string {
  if (!query.resource) return ''
  
  // If advanced expression is provided, use it
  if (query.advanced) {
    return query.advanced
  }
  
  let expression = query.resource
  
  // Add property chain
  if (query.properties && query.properties.length > 0) {
    const propertyPath = query.properties
      .map(p => p.name)
      .join('.')
    
    if (propertyPath) {
      expression += '.' + propertyPath
    }
  }
  
  // Add conditions
  if (query.conditions && query.conditions.length > 0) {
    const conditions = query.conditions
      .map(c => {
        switch (c.operator) {
          case 'eq':
            return `${c.property} = '${c.value}'`
          case 'ne':
            return `${c.property} != '${c.value}'`
          case 'lt':
            return `${c.property} < ${c.value}`
          case 'le':
            return `${c.property} <= ${c.value}`
          case 'gt':
            return `${c.property} > ${c.value}`
          case 'ge':
            return `${c.property} >= ${c.value}`
          case 'contains':
            return `${c.property}.contains('${c.value}')`
          case 'in':
            return `${c.property} in ('${c.value}')`
          case 'exists':
            return `${c.property}.exists()`
          default:
            return ''
        }
      })
      .filter(c => c)
    
    if (conditions.length > 0) {
      expression += '.where(' + conditions.join(' and ') + ')'
    }
  }
  
  // Add functions
  if (query.functions && query.functions.length > 0) {
    query.functions.forEach(fn => {
      if (fn.name === 'where' && fn.params?.[0]) {
        expression += `.where(${fn.params[0]})`
      } else if (fn.name === 'select' && fn.params?.[0]) {
        expression += `.select(${fn.params[0]})`
      } else if (fn.name) {
        expression += `.${fn.name}()`
      }
    })
  }
  
  return expression
}

/**
 * Parse FHIRPath expression from string
 */
export function parseFHIRPathExpression(expr: string): Partial<FHIRPathQuery> | null {
  if (!expr) return null
  
  // Extract resource type
  const resourceMatch = expr.match(/^([A-Z][a-zA-Z]+)/)
  if (!resourceMatch) return null
  
  const resource = resourceMatch[1]
  const properties: FHIRPathElement[] = []
  
  // Extract basic property path
  const propMatch = expr.match(/^[A-Z][a-zA-Z]+\.([a-zA-Z.]+)(?:[.(]|$)/)
  if (propMatch) {
    const props = propMatch[1].split('.')
    props.forEach(p => {
      if (p && !['where', 'select', 'first', 'last', 'count'].includes(p)) {
        properties.push({
          id: p,
          type: 'property',
          name: p,
          label: p,
        })
      }
    })
  }
  
  return {
    resource,
    properties,
    advanced: expr,
  }
}

/**
 * Validate FHIRPath expression syntax
 */
export function validateFHIRPath(expression: string): { valid: boolean; error?: string } {
  if (!expression || !expression.trim()) {
    return { valid: false, error: 'Expression cannot be empty' }
  }
  
  // Basic validation rules for FHIRPath
  const openBraces = (expression.match(/\(/g) || []).length
  const closeBraces = (expression.match(/\)/g) || []).length
  
  if (openBraces !== closeBraces) {
    return { valid: false, error: 'Mismatched parentheses' }
  }
  
  // Check for valid resource start
  const validStart = FHIR_RESOURCES.some(r => expression.startsWith(r))
  if (!validStart) {
    return { valid: false, error: 'Expression must start with a valid FHIR resource' }
  }
  
  return { valid: true }
}

/**
 * Parse FHIRPath expression string into query components
 */
export function parseFHIRPath(expression: string): FHIRPathQuery | null {
  if (!expression) return null
  
  const resource = FHIR_RESOURCES.find(r => expression.startsWith(r))
  if (!resource) return null
  
  return {
    resource,
    properties: [],
    conditions: [],
    functions: [],
  }
}
