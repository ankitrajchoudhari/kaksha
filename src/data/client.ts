import type { commands, CommandName, InputOf, OutputOf, queries, QueryName } from "@/services";

/** What the screens call. They don't know or care where the data lives. */
export interface DataClient {
  query<N extends QueryName>(name: N, input: InputOf<(typeof queries)[N]>): Promise<OutputOf<(typeof queries)[N]>>;
  command<N extends CommandName>(name: N, input: InputOf<(typeof commands)[N]>): Promise<OutputOf<(typeof commands)[N]>>;
  logIn(credentials: { email: string; password: string }): Promise<void>;
  logOut(): Promise<void>;
  /** Only the demo can be reset. */
  reset?(): void;
}
