---
name: react-solidlike
description: Guide consumers in selecting and using react-solidlike components in React and React Native applications. Use when writing or refactoring conditional rendering, list rendering, multi-branch control flow, async or query states, dynamic components, error boundaries, repeated or split content, client-only content, delayed content, or visibility-based rendering with react-solidlike.
---

# Use react-solidlike

Use this skill only for consumer code. Do not modify the `react-solidlike` package source unless the user explicitly requests package maintenance.

## Workflow

1. Decide whether native React is already clearer. Keep a simple ternary, `&&`, or `.map()` when a library component would add ceremony.
2. Select the smallest component that matches the control-flow problem.
3. Verify the current API before writing code. In this repository, read `dist/index.js`, the selected component's type definitions, and then `README.md`. In a consumer repository, inspect the installed package types and matching documentation. Never invent props from memory.
4. Import only the selected public exports from `react-solidlike`.
5. Run the consumer project's targeted tests and TypeScript check.

## Select a component

| Need                                                                 | Component                    |
| -------------------------------------------------------------------- | ---------------------------- |
| Render content or a fallback from one condition                      | `Show`                       |
| Render an array with fallback, keys, separators, or a wrapper        | `For`                        |
| Choose the first matching branch                                     | `Switch`, `Match`, `Default` |
| Render a promise's loading, success, or error state                  | `Await`                      |
| Render a component selected at runtime                               | `Dynamic`                    |
| Catch descendant render errors and offer recovery                    | `ErrorBoundary`              |
| Render loading, error, empty, and success states from a query result | `QueryBoundary`              |
| Render an index-based sequence a fixed number of times               | `Repeat`                     |
| Split and render parts of a string                                   | `Split`                      |
| Freeze the first rendered content                                    | `Once`                       |
| Render only after client-side mounting                               | `ClientOnly`                 |
| Render after a delay                                                 | `Timeout`                    |
| Render based on viewport visibility on the web                       | `Visible`                    |

## Apply usage rules

- Prefer render props when the condition or data value should be narrowed and passed to children.
- Provide stable domain keys with `For.keyExtractor` when items can be reordered, inserted, or removed.
- Use `QueryBoundary` only for query-shaped state. Use `Await` for a plain promise.
- Treat `Visible` as web-only; choose a platform-native visibility mechanism in React Native.
- Check callback timing in the current types and source before using callbacks for side effects. Do not assume every callback runs after commit.
- Preserve accessible semantics in consumer markup; wrappers and control-flow components do not supply them.

## Minimal examples

```tsx
import { For, Show } from "react-solidlike";

<Show when={user} fallback={<SignIn />}>
    {(currentUser) => <Profile user={currentUser} />}
</Show>

<For each={users} keyExtractor={(item) => item.id} fallback={<EmptyState />}>
    {(item) => <UserRow user={item} />}
</For>
```
