# Field UI implementation

This branch contains 57 exported React components. Storybook includes English and Arabic layouts and light and dark themes. CSS custom properties are scoped by the theme wrapper. TypeScript emits native ESM and declaration files. Consumers import the package's CSS separately. The package is private and has not been published to npm.

Run `npm ci`, `npm run build`, `npm run coverage`, then `npm run build:storybook`. Docker serves the generated Storybook. Build and test results apply to the current branch, not the original project's target of more than 60 components or a full accessibility audit.

The validation story shows how to connect an error summary to invalid fields. Move focus to the summary after a rejected submit, and pair each field's `aria-invalid` with `aria-describedby` pointing to its inline error. `StepIndicator` shows progress; it does not perform navigation. `FormActions` groups controls without changing their native keyboard order.
