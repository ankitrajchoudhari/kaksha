"use client";

import { useMutation, useQuery, useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { toast } from "sonner";
import type { commands, CommandName, InputOf, OutputOf, queries, QueryName } from "@/services";
import { useHydrated } from "@/lib/use-hydrated";
import { useDataClient } from "./provider";

interface QueryOptions {
  enabled?: boolean;
  /** Ask again every so many milliseconds, for screens that follow the clock. */
  refreshEvery?: number;
}

export function useData<N extends QueryName>(name: N, input: InputOf<(typeof queries)[N]>, options: QueryOptions = {}) {
  const client = useDataClient();
  const hydrated = useHydrated();
  const query = useQuery<OutputOf<(typeof queries)[N]>, Error>({
    queryKey: [name, input ?? null],
    queryFn: () => client.query(name, input),
    enabled: options.enabled,
    refetchInterval: options.refreshEvery,
  });
  // The server always renders "still loading". A part of the page that hydrates late can find
  // the answer already in the cache, so until hydration ends it must say "loading" too, or
  // React throws the page away and draws it again.
  return hydrated ? query : ({ ...query, data: undefined, status: "pending", isPending: true, isLoading: true, isSuccess: false } as UseQueryResult<OutputOf<(typeof queries)[N]>, Error>);
}

interface CommandOptions<N extends CommandName> {
  success?: string;
  onDone?: (result: OutputOf<(typeof commands)[N]>) => void;
  /** Set when the screen shows the error itself. */
  quiet?: boolean;
}

export function useCommand<N extends CommandName>(name: N, options: CommandOptions<N> = {}) {
  const client = useDataClient();
  const cache = useQueryClient();
  return useMutation<OutputOf<(typeof commands)[N]>, Error, InputOf<(typeof commands)[N]>>({
    mutationFn: (input) => client.command(name, input),
    onSuccess: async (result) => {
      await cache.invalidateQueries();
      if (options.success) toast.success(options.success);
      options.onDone?.(result);
    },
    onError: (error) => {
      if (!options.quiet) toast.error(error.message);
    },
  });
}

export const useMe = () => useData("account.me", undefined);

export function useAuth() {
  const client = useDataClient();
  const cache = useQueryClient();
  return {
    logIn: async (credentials: { email: string; password: string }) => {
      await client.logIn(credentials);
      await cache.resetQueries();
    },
    logOut: async () => {
      await client.logOut();
      await cache.resetQueries();
    },
    resetDemo: client.reset
      ? () => {
          client.reset?.();
          window.location.assign("/");
        }
      : null,
  };
}
