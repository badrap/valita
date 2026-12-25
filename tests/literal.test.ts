import { describe, it, expect, expectTypeOf } from "vitest";
import * as v from "../src/index.ts";

describe("literal()", () => {
  it("accepts string literals", () => {
    const t = v.literal("test");
    expect(t.parse("test")).to.equal("test");
    expectTypeOf<v.Infer<typeof t>>().toEqualTypeOf<"test">();
  });

  it("accepts number literals", () => {
    const t = v.literal(1);
    expect(t.parse(1)).to.equal(1);
    expectTypeOf<v.Infer<typeof t>>().toEqualTypeOf<1>();
  });

  it("treats 0 and -0 as equal", () => {
    const tZero = v.literal(0);
    expect(tZero.parse(0)).toBe(0);
    expect(tZero.parse(-0)).toBe(-0);
    expect(() => tZero.parse(0n)).to.throw(v.ValitaError);
    expect(() => tZero.parse(false)).to.throw(v.ValitaError);

    const tNegZero = v.literal(-0);
    expect(tNegZero.parse(0)).toBe(0);
    expect(tNegZero.parse(-0)).toBe(-0);
    expect(() => tNegZero.parse(0n)).to.throw(v.ValitaError);
  });

  it("accepts NaN, Infinity and -Infinity", () => {
    const t1 = v.literal(NaN);
    expect(t1.parse(NaN)).toBe(NaN);
    expect(() => t1.parse("NaN")).to.throw(v.ValitaError);
    expect(() => t1.parse(undefined)).to.throw(v.ValitaError);
    expectTypeOf<v.Infer<typeof t1>>().toEqualTypeOf<number>();

    const t2 = v.literal(Infinity);
    expect(t2.parse(Infinity)).toBe(Infinity);
    expectTypeOf<v.Infer<typeof t2>>().toEqualTypeOf<number>();

    const t3 = v.literal(-Infinity);
    expect(t3.parse(-Infinity)).toBe(-Infinity);
    expectTypeOf<v.Infer<typeof t3>>().toEqualTypeOf<number>();
  });

  it("accepts bigint literals", () => {
    const t = v.literal(1n);
    expect(t.parse(1n)).to.equal(1n);
    expectTypeOf<v.Infer<typeof t>>().toEqualTypeOf<1n>();
  });

  it("accepts boolean literals", () => {
    const t = v.literal(true);
    expect(t.parse(true)).to.equal(true);
    expectTypeOf<v.Infer<typeof t>>().toEqualTypeOf<true>();
  });

  it("rejects other literals when expecting a string literal", () => {
    const t = v.literal("test");
    expect(() => t.parse("other")).to.throw(v.ValitaError);
    expect(() => t.parse(1)).to.throw(v.ValitaError);
    expect(() => t.parse(1n)).to.throw(v.ValitaError);
    expect(() => t.parse(true)).to.throw(v.ValitaError);
  });

  it("rejects other literals when expecting a numeric literal", () => {
    const t = v.literal(1);
    expect(() => t.parse("test")).to.throw(v.ValitaError);
    expect(() => t.parse(2)).to.throw(v.ValitaError);
    expect(() => t.parse(1n)).to.throw(v.ValitaError);
    expect(() => t.parse(true)).to.throw(v.ValitaError);
  });

  it("rejects other literals when expecting a bigint literal", () => {
    const t = v.literal(1n);
    expect(() => t.parse("test")).to.throw(v.ValitaError);
    expect(() => t.parse(1)).to.throw(v.ValitaError);
    expect(() => t.parse(2n)).to.throw(v.ValitaError);
    expect(() => t.parse(true)).to.throw(v.ValitaError);
  });

  it("rejects other literals when expecting a boolean literal", () => {
    const t = v.literal(true);
    expect(() => t.parse("test")).to.throw(v.ValitaError);
    expect(() => t.parse(1)).to.throw(v.ValitaError);
    expect(() => t.parse(1n)).to.throw(v.ValitaError);
    expect(() => t.parse(false)).to.throw(v.ValitaError);
  });

  it("shows Nan, Infinity and -Infinity correctly in error messages", () => {
    expect(v.literal(Infinity).try(1)).toMatchObject({
      ok: false,
      message: "invalid_literal at . (expected Infinity)",
    });

    expect(
      v.union(v.literal(Infinity), v.literal(-Infinity)).try(1),
    ).toMatchObject({
      ok: false,
      message: "invalid_literal at . (expected Infinity or -Infinity)",
    });

    expect(v.union(v.literal(NaN), v.literal(NaN)).try(1)).toMatchObject({
      ok: false,
      message: "invalid_literal at . (expected NaN)",
    });
  });
});
