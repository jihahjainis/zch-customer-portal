"use client";

import { useState } from "react";
import { Provider } from "react-redux";
import { makeStore } from "@/store/store";

/**
 * Creates one Redux store per browser session — via a lazy `useState`
 * initializer, not module scope — so state can never leak between
 * users/requests during SSR (see the Redux Toolkit + Next.js App Router
 * guidance). `useState`, not `useRef`, because reading `ref.current`
 * during render is disallowed under the React Compiler.
 */
export default function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(makeStore);

  return <Provider store={store}>{children}</Provider>;
}
