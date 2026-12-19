import { describe, expect, it } from "vitest";
import { assertIsolatedTestDatabase } from "@/lib/db";

describe("test database isolation guard", () => {
  it("allows the isolated test schema created by the test runner", () => {
    expect(() =>
      assertIsolatedTestDatabase("postgresql://user:pass@127.0.0.1:5432/postgres?schema=test_1700000000000_abcdef"),
    ).not.toThrow();
  });

  it.each([
    ["no schema (the public dev database)", "postgresql://user:pass@127.0.0.1:5432/postgres"],
    ["a non-test schema", "postgresql://user:pass@127.0.0.1:5432/postgres?schema=public"],
    ["a remote database without a test schema", "postgresql://user:pass@db.example.supabase.co:5432/postgres"],
    ["an empty value", ""],
    ["an unparsable value", "not a url"],
  ])("refuses %s", (_label, url) => {
    expect(() => assertIsolatedTestDatabase(url)).toThrow(/isolated \?schema=test_/);
  });

  it("is what the test runner actually gives this process", () => {
    expect(() => assertIsolatedTestDatabase()).not.toThrow();
  });
});
