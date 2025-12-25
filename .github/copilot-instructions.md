# FHIRPath Builder - Development Setup

## Completed Steps

- [x] Project scaffolding with Nuxt 3 and Vue 3
- [x] Created core FHIRPath utilities and type definitions
- [x] Built interactive Vue components:
  - ResourceSelector: FHIR resource selection with search
  - PropertySelector: Property chain builder
  - ConditionBuilder: WHERE clause creation
  - FunctionSelector: FHIRPath function selection
  - QueryPreview: Real-time expression preview and validation
- [x] Tailwind CSS configuration for styling
- [x] TypeScript configuration
- [x] ESLint configuration
- [x] API structure with Nuxt server capabilities

## Next Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Access the Application**
   - Open http://localhost:3000 in your browser

## Project Features

✅ Visual FHIRPath v4 query builder
✅ 15+ FHIR resources pre-configured
✅ Property chain building
✅ Condition/WHERE clause builder
✅ FHIRPath function support
✅ Real-time validation
✅ Copy-to-clipboard functionality
✅ Responsive design with Tailwind CSS
✅ TypeScript support

## Directory Structure

```
components/
├── ResourceSelector.vue      # Resource selection interface
├── PropertySelector.vue      # Property chain editor
├── ConditionBuilder.vue      # Condition/filter builder
├── FunctionSelector.vue      # Function application
└── QueryPreview.vue          # Live expression preview

pages/
└── index.vue                 # Main application

utils/
└── fhirpath.ts              # Core FHIRPath logic

server/
└── api/                      # Nuxt API routes
```

## Configuration Files

- `nuxt.config.ts` - Nuxt application configuration
- `tailwind.config.ts` - Tailwind CSS configuration
- `postcss.config.js` - PostCSS plugins
- `tsconfig.json` - TypeScript configuration
- `.eslintrc.json` - ESLint configuration
- `package.json` - Dependencies and scripts

## Extending the Builder

### Add New FHIR Resource

In `utils/fhirpath.ts`:

```typescript
// Add to FHIR_RESOURCES
export const FHIR_RESOURCES = [
  'Patient',
  'YourNewResource', // Add here
]

// Add to RESOURCE_PROPERTIES
export const RESOURCE_PROPERTIES: Record<string, string[]> = {
  YourNewResource: ['prop1', 'prop2', 'prop3'],
}
```

### Add Custom Function

In `utils/fhirpath.ts`:

```typescript
// Add to FHIR_FUNCTIONS
export const FHIR_FUNCTIONS = [
  { value: 'yourFunction', label: 'Your Function()' },
]
```

## API Endpoints

- `GET /api/` - Returns API info

## Troubleshooting

**Port 3000 already in use?**
```bash
npm run dev -- --port 3001
```

**Clear build cache:**
```bash
rm -rf .nuxt dist
npm run dev
```

**Update dependencies:**
```bash
npm update
```
