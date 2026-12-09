export interface PairRow { cricos: string; code?: string; name: string; path?: string; via?: "guide" | "page" | "name" }
export interface ProviderSpec {
  providerId: string;
  name: string;
  rule: string;
  source: { name: string; edition: string; readOn: string };
  parse: (text: string) => PairRow[];
}
export function parseMonash(text: string): PairRow[];
export function parseUnsw(text: string): PairRow[];
export function parseUts(text: string): PairRow[];
export const PROVIDERS: Record<"monash" | "unsw" | "uts" | "unimelb" | "qut" | "latrobe" | "uq" | "rmit", ProviderSpec>;
export function parseQut(text: string): PairRow[];
export function dedupe(rows: PairRow[], regNames?: Map<string, string>): { kept: PairRow[]; dropped: (PairRow & { why: string })[]; repeats: number };
export function toYaml(p: ProviderSpec, rows: PairRow[], generatedAt: string): string;
