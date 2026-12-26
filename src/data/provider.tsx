"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createContext, useContext, useState, type ReactNode } from "react";
import { DomainError } from "@/domain/errors";
import { env } from "@/config/env";
import type { DataClient } from "./client";
import { createDemoClient } from "./demo/demo-client";
import { createHttpClient } from "./http-client";

const DataContext = createContext<DataClient | null>(null);

export function useDataClient(): DataClient {
  const client = useContext(DataContext);
  if (!client) throw new Error("useDataClient must be used inside DataProvider");
  return client;
}

const createClient = () => (env.dataSource === "http" ? createHttpClient(env.apiUrl) : createDemoClient());

const createCache = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // A rule that said no will say no again. Only retry real failures.
        retry: (count, error) => !(error instanceof DomainError) && count < 2,
      },
    },
  });

export function DataProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createClient);
  const [cache] = useState(createCache);
  return (
    <DataContext value={client}>
      <QueryClientProvider client={cache}>{children}</QueryClientProvider>
    </DataContext>
  );
}
