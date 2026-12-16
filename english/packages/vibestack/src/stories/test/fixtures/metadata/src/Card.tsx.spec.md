# Card.tsx

*Source: [packages/vibestack/src/stories/test/fixtures/metadata/src/Card.tsx](../../../../../../../../../packages/vibestack/src/stories/test/fixtures/metadata/src/Card.tsx) · TypeScript · rev `bfdce1bb4cd6`*

## Behavior

### `Card({ title, status })`

*Takes `{ title, status }: { title: string; order?: Order; status?: Status…`.*

Returns `<Fragment> <React.Fragment> <div> <CardTitle text={title} /> <Badge status={status} /> <B…`.

*Source: [Card.tsx:10–24](../../../../../../../../../packages/vibestack/src/stories/test/fixtures/metadata/src/Card.tsx#L10-L24)*

### `CardTitle({ text })`

*Takes `{ text }: { text: string }`.*

Returns `<h3>{text}</h3>`.

*Source: [Card.tsx:26–28](../../../../../../../../../packages/vibestack/src/stories/test/fixtures/metadata/src/Card.tsx#L26-L28)*

### `CardFooter({ label })`

*Takes `{ label }: { label: string }`.*

Returns `<footer><Badge />{label}</footer>`.

*Source: [Card.tsx:30](../../../../../../../../../packages/vibestack/src/stories/test/fixtures/metadata/src/Card.tsx#L30)*
