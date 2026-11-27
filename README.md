# Fluent UI: picker focus and popover rendering

Three small React examples, using only public Fluent UI components. Each example runs unchanged against the common base and the relevant PR. No application code, simulated keyboard events, or reimplementation of Fluent behavior is included.

**Run:** Node 22+, `npm ci` then `npm start`. Open the URL printed by the server and choose **before** or the PR number. The first run downloads the public library sources; later runs use the local cache.

## Picker: selection opens a second panel (#37229)

[Example](./picker.tsx) · [Upstream PR](https://github.com/microsoft/fluentui/pull/37229)

1. Focus the combo box in the dialog and press **ArrowDown** to highlight **Browse all items**.
2. Press **Shift+Tab** once, then type `x`.

| Build | Result |
|---|---|
| Before | No second panel opens. Backward traversal wraps to **Next field** in the original dialog. |
| PR | The second panel opens. **Search items** briefly receives focus, then the blue keyboard indicator moves to **Next field** in the original dialog. The `x` appears there, not in Search. |

Committing on Shift+Tab is intentional. Losing the focus explicitly taken by the selection callback is the difference to look for.

## Surface attributes (#37195)

[Example](./surface-props.tsx) · [Upstream PR](https://github.com/microsoft/fluentui/pull/37195)

Open the example. The report below the hint reads the real DOM attributes; the development console also shows React warnings.

| Build | Result |
|---|---|
| Before | `appearance` and `positioning` are absent from the flyout DOM. |
| PR | The flyout has `appearance="compact"` and `positioning="[object Object]"`. React also warns about `isTextOnly` on the hint's DOM element in development. |

This illustrates the migration effect for wrappers that use their own props for styling but also spread them onto a Fluent component. It does not show a rendering crash.

## HTML-only surface (#37195)

[Example](./surface-html.tsx) · [Upstream hook test](https://github.com/microsoft/fluentui/blob/0471dadf1eee26d534476ab8bd604680f5f98c71/packages/react-components/react-popover/library/src/components/PopoverSurface/PopoverSurface.test.tsx#L86)

Open the example. The only content supplied is a constant HTML string. The surface has no arrow and no JSX children.

| Build | Result |
|---|---|
| Before | Empty surface: the old filter drops the HTML prop. |
| PR | React throws `Can only set one of children or props.dangerouslySetInnerHTML`; the demo's error boundary displays the message. |

## Versions and validation

The demo pins React 18.3.1 and the Fluent 9.75.3 dependency tree. [The build helper](./demo.mjs) resolves the affected Fluent libraries from the public Git commits below, verifying each downloaded file against its Git blob hash. It does not execute build or install scripts from the PRs. Generated bundles and upstream sources are not checked in.

| Build | Affected sources |
|---|---|
| [Base](https://github.com/microsoft/fluentui/commit/b9b6302a1b00e739e18c799cd1e74a62cd2a7ea7) | All three libraries at the common merge base |
| [Picker PR](https://github.com/microsoft/fluentui/commit/94579be9ac13eeeaa3fdf624d48009939f5c3f6a) | `react-combobox` at the PR; surfaces unchanged |
| [Overlay PR](https://github.com/microsoft/fluentui/commit/0471dadf1eee26d534476ab8bd604680f5f98c71) | `react-popover` and `react-teaching-popover` at the PR; picker unchanged |

Each before/after result above was observed in three fresh Edge 158 pages. The picker focus sequence, the two extra DOM attributes, and the HTML-only render failure were also checked independently in the corresponding official Fluent CI playground builds.
