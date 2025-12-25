/**
 * Sample FHIR Resources for testing FHIRPath expressions
 */

export const SAMPLE_PATIENT = {
  resourceType: 'Patient',
  id: 'patient-001',
  name: [
    {
      use: 'official',
      family: 'Müller',
      given: ['Hans', 'Peter'],
      prefix: ['Dr.']
    },
    {
      use: 'nickname',
      given: ['Hans']
    }
  ],
  birthDate: '1965-01-15',
  gender: 'male',
  address: [
    {
      use: 'home',
      line: ['Hauptstraße 123'],
      city: 'Berlin',
      postalCode: '10115',
      country: 'DE'
    }
  ],
  telecom: [
    {
      system: 'phone',
      value: '+49 30 123456',
      use: 'home'
    },
    {
      system: 'email',
      value: 'hans.mueller@example.de'
    }
  ],
  contact: [
    {
      relationship: [{ coding: [{ code: 'emergency', display: 'Emergency Contact' }] }],
      name: { given: ['Maria'], family: 'Müller' },
      telecom: [{ system: 'phone', value: '+49 30 654321' }]
    }
  ],
  maritalStatus: { coding: [{ code: 'M', display: 'Married' }] }
}

export const SAMPLE_CONDITION = {
  resourceType: 'Condition',
  id: 'condition-001',
  code: {
    coding: [
      {
        system: 'http://snomed.info/sct',
        code: '84757009',
        display: 'Parkinson\'s disease'
      }
    ],
    text: 'Parkinson\'s disease'
  },
  subject: { reference: 'Patient/patient-001' },
  onsetDateTime: '2015-06-15',
  clinicalStatus: { coding: [{ code: 'active', display: 'Active' }] },
  note: [
    { text: 'Patient presents with tremors and stiffness' }
  ]
}

export const SAMPLE_MEDICATION = {
  resourceType: 'Medication',
  id: 'med-001',
  code: {
    coding: [
      {
        system: 'http://snomed.info/sct',
        code: '108184000',
        display: 'Levodopa'
      }
    ],
    text: 'Levodopa 250mg'
  },
  status: 'active'
}

export const SAMPLE_MEDICATION_REQUEST = {
  resourceType: 'MedicationRequest',
  id: 'medr-001',
  status: 'active',
  intent: 'order',
  medicationReference: { reference: 'Medication/med-001', display: 'Levodopa 250mg' },
  subject: { reference: 'Patient/patient-001' },
  authoredOn: '2023-12-20',
  dosageInstruction: [
    {
      sequence: 1,
      text: 'Take 250mg three times daily with food',
      timing: {
        repeat: {
          frequency: 3,
          period: 1,
          periodUnit: 'd',
          timeOfDay: ['08:00', '12:00', '18:00']
        }
      },
      doseAndRate: [
        {
          type: { coding: [{ code: 'ordered', display: 'Ordered' }] },
          doseQuantity: { value: 250, unit: 'mg', system: 'http://unitsofmeasure.org', code: 'mg' }
        }
      ]
    }
  ],
  note: [{ text: 'Take with food to minimize GI upset' }]
}

export const SAMPLE_OBSERVATION = {
  resourceType: 'Observation',
  id: 'obs-001',
  status: 'final',
  code: {
    coding: [
      {
        system: 'http://loinc.org',
        code: '8480-6',
        display: 'Systolic blood pressure'
      }
    ],
    text: 'Blood Pressure'
  },
  subject: { reference: 'Patient/patient-001' },
  effectiveDateTime: '2023-12-20T14:30:00Z',
  valueQuantity: {
    value: 140,
    unit: 'mmHg',
    system: 'http://unitsofmeasure.org',
    code: 'mm[Hg]'
  },
  referenceRange: [
    {
      low: { value: 90, unit: 'mmHg' },
      high: { value: 120, unit: 'mmHg' }
    }
  ]
}

export const SAMPLE_QUESTIONNAIRE_RESPONSE = {
  resourceType: 'QuestionnaireResponse',
  id: 'qr-001',
  status: 'completed',
  authored: '2023-12-20T10:00:00Z',
  author: { reference: 'Practitioner/prac-001', display: 'Dr. Schmidt' },
  questionnaire: 'http://example.com/Questionnaire/anamnesis',
  item: [
    {
      linkId: 'section-1',
      text: 'Medical History',
      item: [
        {
          linkId: 'NIT_MA_205',
          text: 'Anamnese',
          answer: [{ valueString: 'Patient reports initial symptoms of tremor in right hand about 8 years ago' }]
        },
        {
          linkId: 'NIT_MA_200',
          text: 'Vorerkrankungen',
          answer: [{ valueString: 'Hypertension, Type 2 Diabetes' }]
        }
      ]
    }
  ]
}

export const SAMPLE_QUESTIONNAIRE_RESPONSE_WITH_RESULT = {
  ...SAMPLE_QUESTIONNAIRE_RESPONSE,
  item: [
    ...SAMPLE_QUESTIONNAIRE_RESPONSE.item,
    {
      linkId: 'NIT_Result',
      text: 'Result',
      answer: [{ valueString: 'Comprehensive assessment completed. Patient shows typical PD progression.' }]
    }
  ]
}

export const SAMPLE_RESOURCES: Record<string, any> = {
  Patient: SAMPLE_PATIENT,
  Condition: SAMPLE_CONDITION,
  Medication: SAMPLE_MEDICATION,
  MedicationRequest: SAMPLE_MEDICATION_REQUEST,
  Observation: SAMPLE_OBSERVATION,
  QuestionnaireResponse: SAMPLE_QUESTIONNAIRE_RESPONSE_WITH_RESULT
}

// Random data generators
const FIRST_NAMES = ['John', 'Mary', 'James', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Barbara', 'David', 'Elizabeth', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Hans', 'Maria', 'Klaus', 'Anna']
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber']
const CITIES = ['Berlin', 'Munich', 'Cologne', 'Frankfurt', 'Hamburg', 'London', 'Paris', 'Amsterdam', 'Vienna', 'Zurich', 'New York', 'Boston', 'Chicago']
const COUNTRIES = ['DE', 'AT', 'CH', 'UK', 'FR', 'NL', 'US', 'CA']
const CONDITIONS = [
  { code: '84757009', display: 'Parkinson\'s disease' },
  { code: '195967001', display: 'Asthma' },
  { code: '44054006', display: 'Diabetes mellitus type 2' },
  { code: '38341003', display: 'Hypertension' },
  { code: '13645005', display: 'Chronic kidney disease' },
  { code: '10725009', display: 'General anxiety disorder' }
]

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomDate(startYear: number, endYear: number): string {
  const year = randomInt(startYear, endYear)
  const month = String(randomInt(1, 12)).padStart(2, '0')
  const day = String(randomInt(1, 28)).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function generateRandomPatient(): any {
  const firstName = randomItem(FIRST_NAMES)
  const lastName = randomItem(LAST_NAMES)
  const gender = Math.random() > 0.5 ? 'male' : 'female'
  const patientId = `patient-${randomInt(1000, 9999)}`
  
  return {
    resourceType: 'Patient',
    id: patientId,
    name: [
      {
        use: 'official',
        family: lastName,
        given: [firstName, randomItem(FIRST_NAMES)],
        prefix: Math.random() > 0.7 ? ['Dr.'] : []
      }
    ],
    birthDate: randomDate(1950, 2005),
    gender: gender,
    address: [
      {
        use: 'home',
        line: [`${randomItem(['Main', 'Oak', 'Elm', 'Maple', 'Pine'])} Street ${randomInt(1, 999)}`],
        city: randomItem(CITIES),
        postalCode: String(randomInt(10000, 99999)),
        country: randomItem(COUNTRIES)
      }
    ],
    telecom: [
      {
        system: 'phone',
        value: `+${randomInt(1, 99)} ${randomInt(100, 999)} ${randomInt(100000, 999999)}`,
        use: 'home'
      },
      {
        system: 'email',
        value: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`
      }
    ],
    maritalStatus: { 
      coding: [{ 
        code: randomItem(['S', 'M', 'D', 'W']), 
        display: randomItem(['Single', 'Married', 'Divorced', 'Widowed']) 
      }] 
    }
  }
}

function generateRandomCondition(patientId: string): any {
  const condition = randomItem(CONDITIONS)
  return {
    resourceType: 'Condition',
    id: `condition-${randomInt(1000, 9999)}`,
    code: {
      coding: [
        {
          system: 'http://snomed.info/sct',
          code: condition.code,
          display: condition.display
        }
      ],
      text: condition.display
    },
    subject: { reference: `Patient/${patientId}` },
    onsetDateTime: randomDate(2010, 2023),
    clinicalStatus: { coding: [{ code: 'active', display: 'Active' }] },
    note: [
      { text: randomItem([
        'Patient presents with typical symptoms',
        'Recently diagnosed condition',
        'Well-controlled with current medication',
        'Requires close monitoring',
        'Patient reports improvement with treatment'
      ])}
    ]
  }
}

function generateRandomObservation(patientId: string): any {
  const obsType = randomItem(['blood-glucose', 'body-temp', 'heart-rate', 'blood-pressure'])
  return {
    resourceType: 'Observation',
    id: `obs-${randomInt(1000, 9999)}`,
    status: 'final',
    code: {
      coding: [
        {
          system: 'http://loinc.org',
          code: obsType === 'blood-glucose' ? '2345-7' : obsType === 'body-temp' ? '8310-5' : obsType === 'heart-rate' ? '8867-4' : '8480-6',
          display: obsType === 'blood-glucose' ? 'Glucose' : obsType === 'body-temp' ? 'Body temperature' : obsType === 'heart-rate' ? 'Heart rate' : 'Systolic blood pressure'
        }
      ]
    },
    subject: { reference: `Patient/${patientId}` },
    effectiveDateTime: new Date().toISOString(),
    issued: new Date().toISOString(),
    valueQuantity: {
      value: obsType === 'blood-glucose' ? randomInt(80, 180) : obsType === 'body-temp' ? randomInt(36, 39) : obsType === 'heart-rate' ? randomInt(60, 100) : randomInt(100, 160),
      unit: obsType === 'blood-glucose' ? 'mg/dL' : obsType === 'body-temp' ? '°C' : obsType === 'heart-rate' ? 'beats/min' : 'mmHg',
      system: 'http://unitsofmeasure.org'
    }
  }
}

function generateRandomQuestionnaireResponse(patientId: string): any {
  const questionnaireId = `questionnaire-${randomInt(100, 999)}`
  const questions = [
    { linkId: '1', text: 'What is your current health status?' },
    { linkId: '2', text: 'Do you have any chronic conditions?' },
    { linkId: '3', text: 'Are you currently taking any medications?' },
    { linkId: '4', text: 'How many days per week do you exercise?' },
    { linkId: '5', text: 'On a scale of 1-10, how would you rate your health?' }
  ]

  const selectedQuestions = questions.slice(0, randomInt(2, 4))

  return {
    resourceType: 'QuestionnaireResponse',
    id: `qr-${randomInt(1000, 9999)}`,
    questionnaire: `Questionnaire/${questionnaireId}`,
    status: randomItem(['completed', 'in-progress', 'amended']),
    subject: { reference: `Patient/${patientId}` },
    authored: randomDate(2023, 2024),
    item: selectedQuestions.map(q => ({
      linkId: q.linkId,
      text: q.text,
      answer: [
        {
          valueString: randomItem([
            'Excellent',
            'Good',
            'Fair',
            'Poor',
            'Yes',
            'No',
            randomInt(1, 10).toString(),
            'Currently managing well',
            'Requires attention'
          ])
        }
      ]
    }))
  }
}

/**
 * Get sample resource by type with random data
 */
export function getSampleResource(resourceType: string): any {
  const patientId = `patient-${randomInt(1000, 9999)}`
  
  switch (resourceType) {
    case 'Patient':
      return generateRandomPatient()
    case 'Condition':
      return generateRandomCondition(patientId)
    case 'Observation':
      return generateRandomObservation(patientId)
    case 'QuestionnaireResponse':
      return generateRandomQuestionnaireResponse(patientId)
    default:
      return SAMPLE_RESOURCES[resourceType] || null
  }
}

/**
 * Display FHIR value nicely
 */
export function formatValue(value: any): string {
  if (value === null || value === undefined) return '-'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'string') return value
  if (typeof value === 'number') return value.toString()
  if (Array.isArray(value)) {
    return value.map(v => formatValue(v)).join(', ')
  }
  if (typeof value === 'object') {
    if (value.display) return value.display
    if (value.value !== undefined) return value.value.toString()
    if (value.given && value.family) return `${value.given.join(' ')} ${value.family}`
    return JSON.stringify(value)
  }
  return String(value)
}
