# Field UI implementation

The development branch contains 61 named React component exports. Storybook includes English and Arabic layouts and light and dark themes. TypeScript emits native ESM and declarations. The package is private and has not been published to npm.

## Try a local build

Run `npm ci`, `npm run build`, `npm run coverage`, and `npm run build:storybook`. Docker serves the generated Storybook and checks the local tarball before building it. To run the tarball check separately after building, run `node package-smoke.mjs`. The published registry and a hosted Storybook are not configured by these commands. For local consumption, build and use `npm pack`; it does not publish the package. Import the CSS subpath explicitly:

```tsx
import { Theme, Tabs } from '@anas379110/field-ui';
import '@anas379110/field-ui/theme.css';

<Theme mode="dark" lang="ar" dir="rtl">
  <Tabs label="الأقسام" items={[
    { id: 'overview', label: 'نظرة عامة', content: 'ملخص' },
    { id: 'details', label: 'التفاصيل', content: 'معلومات إضافية' },
  ]} />
</Theme>
```

`Theme` scopes the CSS properties and sets text direction and language for its descendants. `Tabs` inherits the nearest `Theme` direction so keyboard arrows match it. Pass `dir` to `Tabs` only to override the direction for that tab list. If a focused tab or its panel is removed, focus returns to the selected remaining tab. Removing tabs does not move focus already outside the tab set. Set direction on your own portal roots when they render outside the theme wrapper. Browser-native date field formatting follows the browser's locale; setting the wrapper language does not force the date control's display format.

## Form and keyboard behavior

The validation story shows how to connect an error summary to invalid fields. Move focus to the summary after a rejected submit, and pair each field's `aria-invalid` with `aria-describedby` pointing to its inline error. `StepIndicator` shows progress but does not navigate. `FormActions` groups controls without changing their native keyboard order. `CountedTextArea` counts text using the same units as native `maxLength`, so some emoji count as more than one unit.

Coverage measures the files exercised by Jest, not accessibility conformance. Browser snapshots and automated rule checks cover sampled stories only; test with your target devices, browsers, and assistive technologies before relying on a component in production.
