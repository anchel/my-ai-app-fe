# Project Rules

## Language & Framework
- This is a Vue 3 frontend project with TypeScript.
- Tech stack: Vue 3 + Vue Router 5 + Pinia 4 + Vite + Vitest.
- Use Composition API with `<script setup lang="ts">` syntax exclusively. Do NOT use Options API.

## Code Style
- Follow Vue.js official style guide (Priority A and B rules are mandatory).
- Use `prettier` and `eslint` for formatting and linting.
- All component props must have explicit TypeScript type definitions.
- Use `defineProps`, `defineEmits`, `defineExpose` with TypeScript generics.

## Project Structure
```
src/
├── assets/        — Static assets (images, fonts, global CSS)
├── components/    — Reusable UI components
├── composables/   — Composition API composables (use* naming)
├── layouts/       — Layout components
├── router/        — Vue Router configuration
├── stores/        — Pinia stores
├── types/         — TypeScript type definitions
├── utils/         — Utility functions
└── views/         — Page-level view components
```

## Naming Conventions
- Components: PascalCase (e.g., `UserProfile.vue`)
- Composables: camelCase with `use` prefix (e.g., `useAuth.ts`)
- Stores: camelCase with `use` prefix and `Store` suffix (e.g., `useUserStore.ts`)
- Types/Interfaces: PascalCase (e.g., `UserInfo`)
- CSS classes: kebab-case (e.g., `.user-profile`)

## State Management (Pinia)
- Define stores using the Setup Store syntax (`defineStore` with a function).
- Keep stores focused on a single domain.
- Use `storeToRefs()` when destructuring store state in components.

## Routing
- Use lazy loading for route components: `() => import('@/views/XXX.vue')`.
- Define route names as constants.
- Use typed route params where possible.

## Styling
- Use scoped styles in SFCs: `<style scoped>`.
- Use CSS variables for theming.
- Mobile-first responsive design.

## Testing
- Write unit tests for composables and utility functions.
- Write component tests for complex interactive components.
- Use `@vue/test-utils` with Vitest.

## Error Handling
- Handle async errors in composables with proper loading/error states.
- Use Vue's `onErrorCaptured` for component-level error boundaries.

## Dependencies
- Keep dependencies minimal.
- Prefer well-maintained Vue ecosystem packages.
- Run `npm audit` periodically.
