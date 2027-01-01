# web

React Router app with TypeScript and shadcn/ui.

From the repo root:

```bash
pnpm --filter web dev
```

## Adding components

```bash
pnpm --filter web exec shadcn add button
```

This places UI components in the `components` directory.

## Using components

```tsx
import { Button } from "~/components/ui/button";
```
