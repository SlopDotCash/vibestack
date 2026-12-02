import { Layer, ManagedRuntime } from "effect";
import * as KeyValueStore from "effect/persistence/KeyValueStore";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { greeter } from "./greeter.vibe";
import "./main.css";

const root = createRoot(document.getElementById("root")!);

function show(layer: typeof greeter) {
  const runtime = ManagedRuntime.make(Layer.provide(layer, KeyValueStore.layerStorage(() => localStorage)));
  root.render(<StrictMode><App runtime={runtime} search={location.search} /></StrictMode>);
  return runtime;
}

let runtime = show(greeter);

import.meta.hot?.accept("./greeter.vibe", (saved) => {
  if (!Layer.isLayer(saved?.greeter)) return location.reload();
  void runtime.dispose();
  runtime = show(saved.greeter as typeof greeter);
});
