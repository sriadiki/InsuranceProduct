# Property-Based Tests for Insurance Portal

## Overview

This directory contains property-based tests using fast-check to verify correctness properties defined in the design document.

## Setup Requirements

Before running these tests, you need to:

### 1. Install Dependencies

The project requires the following dependencies to be added to `package.json`:

```json
{
  "devDependencies": {
    "vitest": "^1.0.0",
    "@vitest/ui": "^1.0.0",
    "fast-check": "^3.15.0",
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0"
  }
}
```

Install them with:
```bash
npm install
```

### 2. Configure TypeScript

Ensure `tsconfig.json` includes:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "paths": {
      "@/*": ["./src/*"]
    },
    "types": ["vitest/globals"]
  }
}
```

### 3. Configure Vitest

Create `vitest.config.ts`:

```typescript
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

## Running Tests

### Run All Property-Based Tests

```bash
npm test -- tests/unit/*.property.test.ts --run
```

### Run Specific Property Test

```bash
npm test -- tests/unit/onboardAgent.property.test.ts --run
```

### Run with Coverage

```bash
npm test -- --coverage
```

## Test Structure

### Property Test: Required Field Validation

**File**: `onboardAgent.property.test.ts`

**Validates**: Requirements 1.1

**Property**: For any onboarding form submission with one or more required fields missing, the system should reject the submission and return validation errors.

**Test Strategy**:
1. Generate random onboarding data with optional fields (some may be undefined)
2. Check if all required fields are present and valid
3. Call `onboardAgent` server action
4. Assert that submissions with missing required fields are rejected
5. Assert that error messages indicate validation failure

**Iterations**: 100 (as specified in design document)

**Required Fields Tested**:
- fullName
- email
- phone
- licenseNumber
- licenseState (must be 2 characters)
- npn (must be 8-10 digits)
- linesOfAuthority (must be non-empty array)
- complianceAcknowledged (must be true)

## Understanding Property-Based Testing

Property-based testing differs from traditional unit testing:

- **Unit Test**: "When I submit data with missing email, it should fail"
- **Property Test**: "For ANY submission with missing required fields, it should fail"

Property tests use randomized input generation to test properties across a wide range of inputs, catching edge cases that manual unit tests might miss.

## Troubleshooting

### "Cannot find module 'fast-check'"

Install dependencies:
```bash
npm install fast-check --save-dev
```

### "Cannot find module '@/server/actions/onboardAgent'"

Ensure TypeScript path aliases are configured in both `tsconfig.json` and `vitest.config.ts`.

### Tests timeout

Property-based tests run 100 iterations by default. If tests timeout:
1. Check database connection
2. Ensure Supabase is configured
3. Consider reducing `numRuns` temporarily for debugging

### Type errors

Run type checking:
```bash
npx tsc --noEmit
```

## Next Steps

After setting up and running this test:

1. Ensure the test passes (all 100 iterations succeed)
2. If tests fail, review the counterexamples provided by fast-check
3. Fix any validation issues in the `onboardAgent` server action
4. Proceed to Task 2.3: Write property test for file upload validation
