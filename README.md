# FHIRPath v4 Query Builder

A visual, interactive tool built with **Vue 3** and **Nuxt 3** to generate FHIRPath v4 expressions without manual string entry. Build complex FHIRPath queries through an intuitive drag-and-drop interface.

## 🎯 Features

- **Resource Selection** - Choose from 15+ FHIR resources (Patient, Observation, Condition, etc.)
- **Property Chain Building** - Drag and organize properties in the correct order
- **Condition Builder** - Add WHERE conditions with multiple operators (=, !=, <, >, contains, exists, etc.)
- **Function Support** - Apply FHIRPath functions (count, where, select, distinct, orderBy, etc.)
- **Real-time Validation** - Instant syntax validation and error reporting
- **Live Preview** - See your generated FHIRPath expression in real-time
- **Copy to Clipboard** - One-click export of generated expressions
- **Responsive Design** - Works on desktop and tablet devices

## 🚀 Quick Start

### Installation

```bash
# Clone or navigate to the project
cd fhirpath-builder-nuxt3

# Install dependencies
npm install
```

### Development Server

```bash
# Start the development server on http://localhost:3000
npm run dev
```

### Build for Production

```bash
# Build the project
npm run build

# Preview the production build
npm run preview
```

## 📁 Project Structure

```
fhirpath-builder-nuxt3/
├── components/           # Vue components
│   ├── ResourceSelector.vue    # FHIR resource selection
│   ├── PropertySelector.vue    # Property chain builder
│   ├── ConditionBuilder.vue    # WHERE clause builder
│   ├── FunctionSelector.vue    # FHIRPath functions
│   └── QueryPreview.vue        # Expression preview & validation
├── pages/
│   └── index.vue              # Main application page
├── utils/
│   └── fhirpath.ts            # FHIRPath utilities & constants
├── server/
│   └── api/                   # API endpoints
├── assets/
│   └── css/
│       └── main.css           # Global styles
├── layouts/
│   └── default.vue            # Default layout
├── nuxt.config.ts             # Nuxt configuration
├── tailwind.config.ts         # Tailwind CSS configuration
├── postcss.config.js          # PostCSS configuration
└── package.json               # Dependencies
```

## 💡 Usage Guide

### 1. Select a FHIR Resource
- Search and select from 15+ FHIR resources
- Available resources: Patient, Observation, Condition, Medication, etc.

### 2. Add Properties
- Select properties from the dropdown for your chosen resource
- Build property chains (e.g., `Patient.name.given`)
- Properties are added to the query in sequence

### 3. Add Conditions (Optional)
- Click "+ Add Condition" to filter results
- Select property, operator, and value
- Supported operators:
  - `=` (Equals)
  - `!=` (Not Equals)
  - `<` (Less Than)
  - `<=` (Less Than Or Equal)
  - `>` (Greater Than)
  - `>=` (Greater Than Or Equal)
  - `contains` (Contains)
  - `in` (In)
  - `exists` (Exists)

### 4. Apply Functions (Optional)
- Add FHIRPath functions to aggregate or transform data
- Available functions:
  - `count()` - Count results
  - `where()` - Filter with conditions
  - `select()` - Project specific properties
  - `distinct()` - Get unique values
  - `orderBy()` - Sort results
  - `first()`, `last()` - Get first/last item
  - And many more...

### 5. Copy Expression
- Click "📋 Copy Expression" to copy to clipboard
- Use in your FHIR client applications

## 📚 Example Queries

### Example 1: Get all observations with status "final"
```
Observation.where(status = 'final')
```

### Example 2: Count active medication requests for a patient
```
Patient.MedicationRequest.where(status = 'active').count()
```

### Example 3: Get patient's active conditions
```
Patient.Condition.where(clinicalStatus = 'active')
```

### Example 4: Find observations with value greater than 100
```
Observation.where(value > 100).select(code, value)
```

## 🛠️ Technologies Used

- **Vue 3** - Progressive JavaScript framework
- **Nuxt 3** - Vue meta-framework for production applications
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **FHIRPath v4** - Clinical data path language

## 📖 Supported FHIR Resources

1. Patient
2. Observation
3. Condition
4. Medication
5. MedicationRequest
6. Procedure
7. AllergyIntolerance
8. Immunization
9. CarePlan
10. Goal
11. Encounter
12. Appointment
13. Organization
14. Practitioner
15. PractitionerRole
16. Location
17. Device
18. DiagnosticReport
19. DocumentReference

## 🔍 FHIRPath v4 Support

This builder generates queries compliant with [FHIRPath v4 specification](https://build.fhir.org/fhirpath.html).

### Supported Operations:
- **Navigation**: Resource.property.subproperty
- **Filtering**: .where(condition)
- **Functions**: count(), empty(), exists(), where(), select(), distinct(), etc.
- **Operators**: =, !=, <, <=, >, >=, contains, in

### Limitations:
- Complex nested conditions require manual expression refinement
- Custom functions may need to be added manually
- Some advanced FHIRPath features require CLI configuration

## 🤝 Contributing

To extend the builder:

1. Add new FHIR resources to `utils/fhirpath.ts`
2. Update `RESOURCE_PROPERTIES` with resource properties
3. Create additional components for specialized use cases

### Adding a New Resource

```typescript
// In utils/fhirpath.ts
export const FHIR_RESOURCES = [
  // ...existing resources
  'YourNewResource',
]

export const RESOURCE_PROPERTIES = {
  // ...existing properties
  YourNewResource: ['prop1', 'prop2', 'prop3'],
}
```

## 📝 License

MIT License - Feel free to use this project in your applications

## 🐛 Troubleshooting

### Expression shows "Invalid" error
- Ensure you've selected a valid FHIR resource
- Check that all parentheses are balanced
- Verify property and condition syntax

### Properties not appearing
- Make sure you've selected a resource first
- Selected resource might not have the property defined
- Update `RESOURCE_PROPERTIES` to add missing properties

### Build errors
- Run `npm install` to ensure all dependencies are installed
- Clear `.nuxt` directory: `rm -rf .nuxt`
- Rebuild: `npm run build`

## 📞 Support

For issues or feature requests, please check the project documentation or contact the development team.

---

**Made with ❤️ for FHIR developers**
