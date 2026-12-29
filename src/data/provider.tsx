"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createContext, useContext, useState, type ReactNode } from "react";
import { DomainError } from "@/domain/errors";
import type { Area } from "@/domain/permissions";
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

const AreaContext = createContext<Area>("site");
/** Which of the two sites this screen is on. */
export const useArea = () => useContext(AreaContext);

const createClient = (area: Area) =>
  env.dataSource === "demo" ? createDemoClient(area) : createHttpClient(env.dataSource === "local" ? "/api/local" : env.apiUrl, area);

const createCache = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // A rule that said no will say no again. Only retry real failures. Three tries, after 1, 2 and
        // 4 seconds, cover a server that is starting again. Commands are never retried.
        retry: (count, error) => !(error instanceof DomainError) && count < 3,
      },
    },
  });

export function DataProvider({ area = "site", children }: { area?: Area; children: ReactNode }) {
  const [client] = useState(() => createClient(area));
  const [cache] = useState(createCache);
  return (
    <AreaContext value={area}>
      <DataContext value={client}>
        <QueryClientProvider client={cache}>{children}</QueryClientProvider>
      </DataContext>
    </AreaContext>
  );
}
