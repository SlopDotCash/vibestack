export interface BindingAttributes {
  "data-story"?: string;
  "data-quint"?: string;
}

export function bindingAttributes(props: BindingAttributes) {
  const story = props["data-story"];
  const quint = props["data-quint"];
  if (story === undefined && quint === undefined) return {};
  if (!story?.trim() || !quint?.trim()) throw new Error("Both story and Quint action are required");
  return { "data-story": story, "data-quint": quint };
}
