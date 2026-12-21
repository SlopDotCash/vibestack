# Preview the component catalog

The catalog is generated from the project's React components and their
metadata: their props, stories and links to source, model and design
document. This model selects a component and one of its stories. Search
text and temporary prop overrides stay in the page, which clears the
overrides whenever the selection changes. The prop controls show the chosen
story's arguments, or the component's defaults, until a person overrides
them. Model links select the spec; source and design links open their files
in the editor.

## Story: Inspect a component and its stories

> As a spec author, I want to find a component, choose one of its stories,
> and try its props, so that I can reuse the component and follow its links
> to source, the model and the design document.

### A catalog records how many stories each component has

The model keeps, for each component in the catalog's order, how many
stories it has, and the key of the catalog it holds. A component or story
is selected by its position; a position of minus one means there is no
selection.

```rules
Record Selection has key of string, counts of List[integer], component of integer, story of integer.
Check hasComponent(p of Selection, at of integer) when 0 is at most at and at is less than p.counts.length().
Check hasStory(p of Selection, at of integer) when
  hasComponent(p, p.component) and 0 is at most at and at is less than p.counts.nthOr(p.component, 0).
```

### Before a catalog is loaded nothing is selected

```rules
Value initial of Selection equals { key set to "", counts set to List(), component set to -1, story set to -1 }.
```

### Loading a catalog selects its first component and that component's first story

An empty catalog has no selection. A component without stories has no
selected story. Every story count is nonnegative. The key identifies the
ordered component and story identities: an unchanged key is refused, so a
refresh leaves the selected preview and its prop overrides in place.

```rules
Check canLoad(p of Selection, counts of List[integer], key of string) when
  key is not p.key and counts.every(n gives n is at least 0).
Compute load(p of Selection, counts of List[integer], key of string) returning Selection using
  { key set to key, counts set to counts, component set to if (counts.length() is greater than 0) 0 else -1,
    story set to if (counts.nthOr(0, 0) is greater than 0) 0 else -1 }.
```

### Choosing a component selects its first story and clears prop overrides

Only a component in the catalog can be chosen; its first story is
selected, or none if it has no stories. The page clears its prop overrides
with the selection.

```rules
Check canChooseComponent(p of Selection, at of integer) when hasComponent(p, at).
Compute chooseComponent(p of Selection, at of integer) returning Selection using
  { copy of p, component set to at, story set to if (p.counts.nthOr(at, 0) is greater than 0) 0 else -1 }.
```

### Choosing a story stays within its component and clears prop overrides

Only a story of the selected component can be chosen, and the component
stays selected. The page clears its prop overrides with the selection.

```rules
Check canChooseStory(p of Selection, at of integer) when hasStory(p, at).
Compute chooseStory(p of Selection, at of integer) returning Selection using { copy of p, story set to at }.
```

### Every selected component and story exists in the loaded catalog

With no components nothing is selected. Otherwise a component is, and a
story of it unless it has none. Every story count is nonnegative.

```rules
Check alwaysSelectionExists(p of Selection) when
  p.counts.every(n gives n is at least 0) and
  (if (p.counts.length() is 0) p.component is -1 and p.story is -1
   else hasComponent(p, p.component) and
     (if (p.counts.nthOr(p.component, 0) is 0) p.story is -1 else hasStory(p, p.story))).
```

### A component without stories and a later story can both be inspected

A later story is one after the first, of a component after the first.

```rules
Check sometimesNoStory(p of Selection) when hasComponent(p, p.component) and p.story is -1.
Check sometimesLaterStory(p of Selection) when p.component is greater than 0 and p.story is greater than 0.
```
