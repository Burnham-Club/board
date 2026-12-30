import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatement;
  batch<T = Record<string, unknown>>(
    statements: D1PreparedStatement[]
  ): Promise<D1Result<T>[]>;
}

export interface SendEmailBinding {
  send(message: {
    from: string | { email: string; name: string };
    to: string | string[];
    replyTo?: string;
    subject: string;
    text: string;
  }): Promise<unknown>;
}

export interface CloudflareBindings {
  DB: D1DatabaseLike;
  SEND_EMAIL?: SendEmailBinding;
}

export function getBindings(): CloudflareBindings {
  const { env } = getCloudflareContext();
  const typed = env as unknown as Partial<CloudflareBindings>;
  if (!typed?.DB) {
    throw new Error(
      "Cloudflare D1 binding (DB) is missing. Run `npm run d1:migrate:local` and check wrangler.jsonc."
    );
  }
  return typed as CloudflareBindings;
}
