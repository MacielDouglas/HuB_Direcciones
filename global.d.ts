declare module "*.css";

declare module "bun:test" {
  export function describe(name: string, fn: () => void): void;
  export function it(name: string, fn: () => void | Promise<void>): void;
  export function expect(actual: unknown): {
    toBeDefined: () => void;
    toBe: (expected: unknown) => void;
    toContain: (expected: string) => void;
    toMatch: (expected: RegExp | string) => void;
    not: {
      toContain: (expected: string) => void;
      toBe: (expected: unknown) => void;
    };
  };
}
