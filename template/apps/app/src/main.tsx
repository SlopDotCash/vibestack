import { Layer, ManagedRuntime } from "effect";
import * as KeyValueStore from "effect/persistence/KeyValueStore";
import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { App } from "./App.tsx";
import { greeter } from "./greeter.vibe";
import "./main.css";

interface HotState {
  root?: Root;
}

const hotState = import.meta.hot?.data as HotState | undefined;
const root = hotState?.root ?? createRoot(document.getElementById("root")!);
const runtime = ManagedRuntime.make(Layer.provide(greeter, KeyValueStore.layerStorage(() => localStorage)));

root.render(<StrictMode><App runtime={runtime} search={location.search} /></StrictMode>);

if (import.meta.hot) {
  import.meta.hot.accept();
  import.meta.hot.dispose((data: HotState) => {
    data.root = root;
    void runtime.dispose();
  });
}
