export interface PairRow { cricos: string; code: string; name: string }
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
export const PROVIDERS: Record<"monash" | "unsw" | "uts", ProviderSpec>;
export function dedupe(rows: PairRow[]): { kept: PairRow[]; dropped: (PairRow & { why: string })[]; repeats: number };
export function toYaml(p: ProviderSpec, rows: PairRow[], generatedAt: string): string;
