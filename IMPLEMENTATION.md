# Field UI implementation

Local starter: 28 exported React components. Storybook has English and Arabic layouts and a dark theme. CSS custom properties are scoped by the theme wrapper. TypeScript emits native ESM and declaration files. CSS is imported explicitly by the consuming app. The package is marked private until the registry, ownership and release scope are verified.

Run `npm ci`, `npm run build`, `npm run coverage`, then `npm run build:storybook`. Docker serves the generated Storybook. Current component count and tests apply only to this starter; the original targets for component count, coverage and package publication remain open.
