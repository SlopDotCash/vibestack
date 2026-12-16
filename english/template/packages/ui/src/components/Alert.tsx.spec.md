# Module Specification: `Alert.tsx`

- **Source:** `template/packages/ui/src/components/Alert.tsx` (TypeScript, rev `027dde6f38c6`)
- **Coverage:** 3 explained · 0 partial · 0 opaque (3 declarations)

## Contracts & Domain Vocabulary

| Kind | Name | Summary / Fields | Source |
| :--- | :--- | :--- | :--- |
| export type | `AlertProps` | ComponentProps<"div"> & VariantProps<typeof alertVariants> | `Alert.tsx:L10` |

## Behaviors

### `alertVariants` (value)

- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Stores as `alertVariants`: Calls `cva("rounded-md border-l-4 bg-muted px-4 py-3 text-sm text-foreground", { variants: { v…`.

<details>
<summary>Details & Provenance (`Alert.tsx:L5-L8`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Alert.tsx:5-8` (offsets `148..410`, hash `ea0d8aaf9da0`)

</details>

### `Alert` (exported function)

- **Author intent (jsdoc):** A message about what just happened. `warn` and `destructive` interrupt a screen reader; the others wait their turn.
- **Inputs:** `{ variant, className, ...props }: AlertProps`
- **Contract (declared/inferred):** Returns `any`

**Execution sequence:**
1. Sets `urgent` to `variant === "warn" || variant === "destructive"`.
2. Returns `<div role={urgent ? "alert" : "status"} className={cn(alertVariants({ variant }), classNa…`.

<details>
<summary>Details & Provenance (`Alert.tsx:L13-L16`, status: explained)</summary>

- Raw return type: `any`
- Source span: `template/packages/ui/src/components/Alert.tsx:13-16` (offsets `621..876`, hash `f104d14b08e7`)

</details>
