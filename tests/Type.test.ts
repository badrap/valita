import type { StandardSchemaV1 } from "@standard-schema/spec";
import { describe, it, expect, expectTypeOf, vi, assert } from "vitest";
import * as v from "../src/index.ts";

describe("Type", () => {
  it("is not assignable from Optional", () => {
    expectTypeOf(v.unknown().optional()).not.toExtend<v.Type>();
  });

  it("is not assignable to Optional", () => {
    expectTypeOf(v.unknown()).not.toExtend<v.Optional>();
  });

  describe("~standard", () => {
    it("makes Type implement StandardSchemaV1", () => {
      expectTypeOf(v.string()).toExtend<StandardSchemaV1>();
    });

    it("preserves the output type for StandardSchemaV1.InferOutput", () => {
      const _t = v.object({ a: v.string().optional() });
      expectTypeOf<StandardSchemaV1.InferOutput<typeof _t>>().toEqualTypeOf<{
        a?: string | undefined;
      }>();
    });

    it("makes the input type unknown for StandardSchemaV1.InferInput", () => {
      const _t = v.object({ a: v.string().optional() });
      expectTypeOf<
        StandardSchemaV1.InferInput<typeof _t>
      >().toEqualTypeOf<unknown>();
    });

    it("passes the validation when the original type passes", () => {
      const t = v.object({ a: v.string().optional() });
      expect(t["~standard"].validate({ a: "test" })).toMatchObject({
        value: { a: "test" },
        issues: undefined,
      });
    });

    it("rejects the validation when the original type rejects", () => {
      const t = v.string();
      expect(t["~standard"].validate(1)).toMatchObject({
        issues: [
          {
            path: [],
            message: "expected string",
          },
        ],
      });
    });

    it("accepts the mode in libraryOptions", () => {
      const t = v.object({});
      expect(
        t["~standard"].validate(
          { a: "test" },
          { libraryOptions: { mode: "strict" } },
        ),
      ).toMatchObject({
        issues: [
          {
            path: [],
            message: 'unrecognized key "a"',
          },
        ],
      });

      expect(
        t["~standard"].validate(
          { a: "test" },
          { libraryOptions: { mode: "strip" } },
        ),
      ).toMatchObject({ value: {}, issues: undefined });

      expect(
        t["~standard"].validate(
          { a: "test" },
          { libraryOptions: { mode: "passthrough" } },
        ),
      ).toMatchObject({ value: { a: "test" }, issues: undefined });
    });
  });

  describe("try", () => {
    it("returns ValitaResult<T> when called for v.Type<T>", () => {
      function _<T>(type: v.Type<T>, value: unknown): v.ValitaResult<T> {
        return type.try(value);
      }
    });
    it("returns type v.ValitaResult<v.Infer<...>>", () => {
      function _<T extends v.Type>(
        type: T,
        value: unknown,
      ): v.ValitaResult<v.Infer<T>> {
        return type.try(value);
      }
    });
    it("returns type discriminated by .ok", () => {
      const result = v.number().try(1);
      if (result.ok) {
        expectTypeOf(result.value).toEqualTypeOf<number>();
        expectTypeOf(result).not.toMatchObjectType<{ message: string }>();
      } else {
        expectTypeOf(result).not.toMatchObjectType<{ value: number }>();
        expectTypeOf(result.message).toEqualTypeOf<string>();
      }
    });
    it("returns { ok: true, value: ... } on success", () => {
      const result = v.number().try(1);
      expect(result.ok).to.equal(true);
      expect(result.ok && result.value).to.equal(1);
    });
    it("keeps the original instance for .value when possible", () => {
      const o = {};
      const t = v.object({});
      const result = t.try(o);
      expect(result.ok && result.value).to.equal(o);
    });
    it("creates a new instance for .value when necessary", () => {
      const o = { a: 1 };
      const t = v.object({});
      const result = t.try(o, { mode: "strip" });
      expect(result.ok && result.value).to.not.equal(o);
    });
    it("returns { ok: false, ... } on failure", () => {
      const t = v.number();
      const result = t.try("test");
      expect(result.ok).to.equal(false);
    });
  });
  describe("parse", () => {
    it("returns T when called for v.Type<T>", () => {
      function _<T>(type: v.Type<T>, value: unknown): T {
        return type.parse(value);
      }
    });
    it("returns type v.Infer<...>", () => {
      function _<T extends v.Type>(type: T, value: unknown): v.Infer<T> {
        return type.parse(value);
      }
    });
  });
  describe("assert", () => {
    it("contains the original parser in .inner", () => {
      const inner = v.string();
      const t = inner.assert(() => true);
      assert(t.is("transform"));
      expect(t.inner).toBe(inner);
    });
    it("passes the type through by default", () => {
      const _t = v.number().assert(() => true);
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<number>();
    });
    it("turns optional input into non-optional output", () => {
      const t = v.object({
        a: v
          .number()
          .optional()
          .assert(() => true),
      });
      expect(t.parse({})).to.deep.equal({ a: undefined });
      expectTypeOf<v.Infer<typeof t>>().toEqualTypeOf<{
        a: number | undefined;
      }>();
    });
    it("accepts type predicates", () => {
      type Branded = number & { readonly brand: unique symbol };
      const _t = v.number().assert((_n): _n is Branded => true);
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<Branded>();
      expectTypeOf<v.Infer<typeof _t>>().not.toEqualTypeOf<number>();
    });
    it("accepts type parameters", () => {
      const _t = v.number().assert<1>((n) => n === 1);
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<1>();
    });
    it("passes in the parsed value", () => {
      let value: unknown;
      const t = v.number().assert((v) => {
        value = v;
        return true;
      });
      t.parse(1000);
      expect(value).to.equal(1000);
    });
    it("passes in normalized parse options", () => {
      let options: unknown;
      const t = v.number().assert((n, opts) => {
        options = opts;
        return true;
      });
      t.parse(1, { mode: "strict" });
      expect(options).to.deep.equal({ mode: "strict" });
      t.parse(1, { mode: "strip" });
      expect(options).to.deep.equal({ mode: "strip" });
      t.parse(1, { mode: "passthrough" });
      expect(options).to.deep.equal({ mode: "passthrough" });
      t.parse(1, { mode: "strict" });
      expect(options).to.deep.equal({ mode: "strict" });
    });
    it("passes the value through on success", () => {
      const t = v.number().assert(() => true);
      expect(t.parse(1000)).to.equal(1000);
    });
    it("creates a custom error on failure", () => {
      const t = v.number().assert(() => false);
      expect(() => t.parse(1))
        .to.throw(v.ValitaError)
        .with.nested.property("issues[0]")
        .that.includes({ code: "custom_error" });
    });
    it("allows passing in a custom error message", () => {
      const t = v.number().assert(() => false, "test");
      expect(() => t.parse(1))
        .to.throw(v.ValitaError)
        .with.nested.property("issues[0]")
        .that.deep.includes({
          code: "custom_error",
          message: "test",
        });
    });
    it("allows passing in a custom error message in an object", () => {
      const t = v.number().assert(() => false, { message: "test" });
      expect(() => t.parse(1))
        .to.throw(v.ValitaError)
        .with.nested.property("issues[0]")
        .that.deep.includes({
          code: "custom_error",
          message: "test",
        });
    });
    it("allows passing in a error path", () => {
      const t = v.number().assert(() => false, { path: ["test"] });
      expect(() => t.parse(1))
        .to.throw(v.ValitaError)
        .with.nested.property("issues[0]")
        .that.deep.includes({
          code: "custom_error",
          path: ["test"],
        });
    });
    it("runs multiple asserts in order", () => {
      const t = v
        .string()
        .assert((s) => s !== "a", "a")
        .assert(() => false, "b");
      expect(() => t.parse("a"))
        .to.throw(v.ValitaError)
        .with.nested.property("issues[0]")
        .that.deep.includes({
          code: "custom_error",
          message: "a",
        });
      expect(() => t.parse("b"))
        .to.throw(v.ValitaError)
        .with.nested.property("issues[0]")
        .that.deep.includes({
          code: "custom_error",
          message: "b",
        });
    });
    it("always gets the value transformed by previous maps and chains", () => {
      const x = {};
      const t = v
        .string()
        .assert((s) => s === "a")
        .map(() => x)
        .assert((s) => s === x);
      expect(t.parse("a")).to.equal(x);
    });
  });
  describe("map", () => {
    it("contains the original parser in .inner", () => {
      const inner = v.string();
      const t = inner.map(() => "test");
      assert(t.is("transform"));
      expect(t.inner).toBe(inner);
    });
    it("changes the output type to the function's return type", () => {
      const _t = v.number().map(String);
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<string>();
    });
    it("infers literals when possible", () => {
      const _t = v.number().map(() => "test");
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<"test">();
    });
    it("passes in the parsed value", () => {
      let value: unknown;
      const t = v.number().map((v) => (value = v));
      t.parse(1000);
      expect(value).to.equal(1000);
    });
    it("passes in normalized parse options", () => {
      let options: unknown;
      const t = v.number().map((n, opts) => {
        options = opts;
      });
      t.parse(1, { mode: "strict" });
      expect(options).to.deep.equal({ mode: "strict" });
      t.parse(1, { mode: "strip" });
      expect(options).to.deep.equal({ mode: "strip" });
      t.parse(1, { mode: "passthrough" });
      expect(options).to.deep.equal({ mode: "passthrough" });
      t.parse(1, { mode: "strict" });
      expect(options).to.deep.equal({ mode: "strict" });
    });
    it("passes on the return value", () => {
      const t = v.number().map(() => "test");
      expect(t.parse(1000)).to.equal("test");
    });
    it("runs multiple maps in order", () => {
      const t = v
        .string()
        .map((s) => s + "b")
        .map((s) => s + "c");
      expect(t.parse("a")).to.equal("abc");
    });
  });
  describe("chain", () => {
    it("contains the original parser in .inner", () => {
      const inner = v.string();
      const t = inner.chain(() => v.ok("test"));
      assert(t.is("transform"));
      expect(t.inner).toBe(inner);
    });

    it("changes the output type to the given function's return type", () => {
      const _t = v.number().chain((n) => v.ok(String(n)));
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<string>();
    });

    it("changes the output type to given type's output type", () => {
      const _t = v
        .number()
        .map((n) => String(n))
        .chain(v.literal("1"));
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<"1">();
    });

    it("infers literals as the given function's output type when possible", () => {
      const _t = v.number().chain(() => ({ ok: true, value: "test" }));
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<"test">();
    });

    it("passes in the parsed value to the given function", () => {
      let value: unknown;
      const t = v.number().chain((n) => {
        value = n;
        return v.ok("test");
      });
      t.parse(1000);
      expect(value).to.equal(1000);
    });

    it("passes in the parsed value to the given type", () => {
      let value: unknown;
      const t = v.number().chain(
        v.unknown().chain((n) => {
          value = n;
          return v.ok("test");
        }),
      );
      t.parse(1000);
      expect(value).to.equal(1000);
    });

    it("passes in normalized parse options to the given function", () => {
      let options: unknown;
      const t = v.number().chain((n, opts) => {
        options = opts;
        return v.ok("test");
      });
      t.parse(1, { mode: "strict" });
      expect(options).to.deep.equal({ mode: "strict" });
      t.parse(1, { mode: "strip" });
      expect(options).to.deep.equal({ mode: "strip" });
      t.parse(1, { mode: "passthrough" });
      expect(options).to.deep.equal({ mode: "passthrough" });
      t.parse(1, { mode: "strict" });
      expect(options).to.deep.equal({ mode: "strict" });
    });

    it("propagates parse options to the given type", () => {
      let options: unknown;
      const t = v.number().chain(
        v.unknown().chain((n, opts) => {
          options = opts;
          return v.ok("test");
        }),
      );
      t.parse(1, { mode: "strict" });
      expect(options).to.deep.equal({ mode: "strict" });
      t.parse(1, { mode: "strip" });
      expect(options).to.deep.equal({ mode: "strip" });
      t.parse(1, { mode: "passthrough" });
      expect(options).to.deep.equal({ mode: "passthrough" });
      t.parse(1, { mode: "strict" });
      expect(options).to.deep.equal({ mode: "strict" });
    });

    it("passes on the success value from the given function", () => {
      const t = v.number().chain(() => v.ok("test"));
      expect(t.parse(1)).to.equal("test");
    });

    it("passes on the success value from the given type", () => {
      const t = v.number().chain(v.unknown().map(() => "test"));
      expect(t.parse(1)).to.equal("test");
    });

    it("fails on error result from the given function", () => {
      const t = v.number().chain(() => v.err());
      expect(() => t.parse(1))
        .to.throw(v.ValitaError)
        .with.nested.property("issues[0]")
        .that.deep.includes({
          code: "custom_error",
        });
    });

    it("fails on error result from the given type", () => {
      const t = v.number().chain(v.string());
      expect(() => t.parse(1))
        .to.throw(v.ValitaError)
        .with.nested.property("issues[0]")
        .that.deep.includes({
          code: "invalid_type",
          expected: ["string"],
        });
    });

    it("allows passing in a custom error message from the given function", () => {
      const t = v.number().chain(() => v.err("test"));
      expect(() => t.parse(1))
        .to.throw(v.ValitaError)
        .with.nested.property("issues[0]")
        .that.deep.includes({
          code: "custom_error",
          message: "test",
        });
    });

    it("allows passing in a custom error message in an object from the given function", () => {
      const t = v.number().chain(() => v.err({ message: "test" }));
      expect(() => t.parse(1))
        .to.throw(v.ValitaError)
        .with.nested.property("issues[0]")
        .that.deep.includes({
          code: "custom_error",
          message: "test",
        });
    });

    it("allows passing in an error path from the given function", () => {
      const t = v.number().chain(() => v.err({ path: ["test"] }));
      expect(() => t.parse(1))
        .to.throw(v.ValitaError)
        .with.nested.property("issues[0]")
        .that.deep.includes({
          code: "custom_error",
          path: ["test"],
        });
    });

    it("runs multiple chains in order", () => {
      const t = v
        .string()
        .chain((s) => v.ok(s + "b"))
        .chain((s) => v.ok(s + "c"))
        .chain(v.string().map((s) => s + "d"));
      expect(t.parse("a")).to.equal("abcd");
    });

    it("passes a missing property's default value to the given type", () => {
      const t = v.object({
        a: v
          .string()
          .optional(() => "x")
          .chain(v.string().map((s) => s.toUpperCase())),
      });
      expect(t.parse({})).toEqual({ a: "X" });
      expect(t.parse({ a: undefined })).toEqual({ a: "X" });
    });

    it("matches a missing property's default value against the given union type", () => {
      const t = v.object({
        a: v
          .string()
          .optional(() => "x")
          .chain(v.union(v.literal("x"), v.literal("y"))),
      });
      expect(t.parse({})).toEqual({ a: "x" });
      expect(t.parse({ a: undefined })).toEqual({ a: "x" });
    });

    it("validates a missing property's default value fully with the given type", () => {
      const t = v.object({
        a: v
          .unknown()
          .optional(() => ({ b: 1 }))
          .chain(v.object({ b: v.string().optional() })),
      });
      expect(t.try({})).toMatchObject({ ok: false });
      expect(t.try({ a: undefined })).toMatchObject({ ok: false });
    });

    it("works together with .try()", () => {
      const s = v.string();
      const t = v.unknown().chain((x) => s.try(x));
      expectTypeOf<v.Infer<typeof t>>().toEqualTypeOf<string>();
      expect(t.parse("a")).to.equal("a");
      expect(() => t.parse(1)).to.throw(v.ValitaError);
    });
  });

  describe("optional", () => {
    it("returns an Optional", () => {
      expectTypeOf(v.unknown().optional()).toExtend<v.Optional>();
      expectTypeOf(v.unknown().optional()).not.toExtend<v.Type>();
    });

    it("contains the original parser in .inner", () => {
      const t = v.object({ a: v.string() });
      expect(t.optional().inner).toBe(t);
    });

    it("accepts the original type", () => {
      const t = v.string().optional();
      expect(t.parse("test")).toBe("test");
      expect(v.object({ a: t }).parse({ a: "test" })).toEqual({ a: "test" });
    });

    it("accepts undefined", () => {
      const t = v.string().optional();
      expect(t.parse(undefined)).toBeUndefined();
      expect(v.object({ a: t }).parse({ a: undefined })).toEqual({
        a: undefined,
      });
    });

    it("accepts missing property values", () => {
      const t = v.object({
        a: v.string().optional(),
      });
      expect(t.parse({})).toEqual({});
    });

    it("rejects values that are not undefined and the original type rejects", () => {
      const t = v.string().optional();
      expect(t.try(1)).toMatchObject({ ok: false });
      expect(v.object({ a: t }).try({ a: 1 })).toMatchObject({ ok: false });
    });

    it("adds undefined to output", () => {
      const _t = v.string().optional();
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<string | undefined>();
    });

    it("makes the output type optional", () => {
      const _t = v.object({ a: v.number().optional() });
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<{
        a?: number | undefined;
      }>();
    });

    it("short-circuits previous optionals", () => {
      const t = v.object({
        a: v
          .string()
          .optional()
          .map(() => 1)
          .optional(),
      });
      expect(t.parse({ a: undefined })).to.deep.equal({ a: undefined });
      expectTypeOf<v.Infer<typeof t>>().toEqualTypeOf<{ a?: 1 | undefined }>();
    });

    it("short-circuits undefined()", () => {
      const t = v.object({
        a: v
          .undefined()
          .map(() => 1)
          .optional(),
      });
      expect(t.parse({ a: undefined })).to.deep.equal({ a: undefined });
      expectTypeOf<v.Infer<typeof t>>().toEqualTypeOf<{ a?: 1 | undefined }>();
    });

    it("passes undefined to assert() for missing values", () => {
      let value: unknown = null;
      const t = v.object({
        missing: v
          .string()
          .optional()
          .assert((input) => {
            value = input;
            return true;
          }),
      });
      t.parse({});
      expect(value).toBe(undefined);
    });

    it("passes undefined to map() for missing values", () => {
      let value: unknown = null;
      const t = v.object({
        missing: v
          .string()
          .optional()
          .map((input) => {
            value = input;
          }),
      });
      t.parse({});
      expect(value).toBe(undefined);
    });

    it("passes undefined to chain() for missing values", () => {
      let value: unknown = null;
      const t = v.object({
        missing: v
          .string()
          .optional()
          .chain((input) => {
            value = input;
            return v.ok(true);
          }),
      });
      t.parse({});
      expect(value).toBe(undefined);
    });

    it("accepts a default value function that maps undefined input to a value", () => {
      const t = v.string().optional(() => 1);
      expect(t.parse(undefined)).toEqual(1);
    });

    it("applies the default value function when the wrapped parser maps to `undefined`", () => {
      const t = v
        .string()
        .map(() => undefined)
        .optional(() => 1);
      expect(t.parse("foo")).toEqual(1);
    });

    it("applies the default value function when the input value is missing", () => {
      const t = v.object({
        a: v.string().optional(() => 1),
      });
      expect(t.parse({})).toEqual({ a: 1 });
    });

    it("marks output properties as non-optional when given a default value functions", () => {
      const _t = v.object({
        a: v.string().optional(() => Math.random()),
      });
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<{
        a: string | number;
      }>();
    });

    it("includes the default value function output type to the inferred output type", () => {
      const _t = v.string().optional(() => Math.random());
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<string | number>();
    });

    it("replaces `undefined` with the default value function's output type", () => {
      const _t = v.undefined().optional(() => Math.random());
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<number>();
    });

    it("infers literal outputs from default value functions when possible when used standalone", () => {
      const _t1 = v.string().optional(() => 1);
      expectTypeOf<v.Infer<typeof _t1>>().toEqualTypeOf<string | 1>();

      const _t2 = v.number().optional(() => "foo");
      expectTypeOf<v.Infer<typeof _t2>>().toEqualTypeOf<number | "foo">();

      const _t3 = v.number().optional(() => true);
      expectTypeOf<v.Infer<typeof _t3>>().toEqualTypeOf<number | true>();

      const _t4 = v.string().optional(() => 1n);
      expectTypeOf<v.Infer<typeof _t4>>().toEqualTypeOf<string | 1n>();

      const _t5 = v.string().optional(() => null);
      expectTypeOf<v.Infer<typeof _t5>>().toEqualTypeOf<string | null>();

      const _t6 = v.string().optional(() => undefined);
      expectTypeOf<v.Infer<typeof _t6>>().toEqualTypeOf<string | undefined>();
    });

    it("infers literal outputs from default value functions when possible when used as a property", () => {
      const _t1 = v.object({ a: v.string().optional(() => 1) });
      expectTypeOf<v.Infer<typeof _t1>>().toEqualTypeOf<{ a: string | 1 }>();

      const _t2 = v.object({ a: v.number().optional(() => "foo") });
      expectTypeOf<v.Infer<typeof _t2>>().toEqualTypeOf<{
        a: number | "foo";
      }>();

      const _t3 = v.object({ a: v.number().optional(() => true) });
      expectTypeOf<v.Infer<typeof _t3>>().toEqualTypeOf<{ a: number | true }>();

      const _t4 = v.object({ a: v.string().optional(() => 1n) });
      expectTypeOf<v.Infer<typeof _t4>>().toEqualTypeOf<{ a: string | 1n }>();

      const _t5 = v.object({ a: v.string().optional(() => null) });
      expectTypeOf<v.Infer<typeof _t5>>().toEqualTypeOf<{ a: string | null }>();

      const _t6 = v.object({ a: v.string().optional(() => undefined) });
      expectTypeOf<v.Infer<typeof _t6>>().toEqualTypeOf<{
        a: string | undefined;
      }>();
    });

    it("infers original non-literal output type from the default value function when possible", () => {
      const _t = v.array(v.object({ a: v.string() })).optional(() => []);
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<Array<{ a: string }>>();
    });

    it("creates a new default value for each validation call", () => {
      const t = v.string().optional(() => []);
      expect(t.parse(undefined)).not.toBe(t.parse(undefined));
    });

    it("allows widening the default value function's output type with an explicit annotation", () => {
      const _t = v.undefined().optional<number | string>(() => 1);
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<number | string>();
    });
  });

  describe("nullable()", () => {
    it("accepts null", () => {
      const t = v.object({
        a: v.string().nullable(),
      });
      expect(t.parse({ a: null })).to.deep.equal({ a: null });
    });

    it("accepts the original type", () => {
      const t = v.object({
        a: v.string().nullable(),
      });
      expect(t.parse({ a: "test" })).to.deep.equal({ a: "test" });
    });

    it("adds null to output", () => {
      const _t = v.string().nullable();
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<string | null>();
    });

    it("makes the output type nullable", () => {
      const _t = v.object({ a: v.number().nullable() });
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<{ a: number | null }>();
    });

    it("short-circuits previous nulls", () => {
      const t = v.object({
        a: v
          .string()
          .nullable()
          .map(() => 1)
          .nullable(),
      });
      expect(t.parse({ a: null })).to.deep.equal({ a: null });
      expectTypeOf<v.Infer<typeof t>>().toEqualTypeOf<{ a: 1 | null }>();
    });

    it("short-circuits null()", () => {
      const t = v.object({
        a: v
          .null()
          .map(() => 1)
          .nullable(),
      });
      expect(t.parse({ a: null })).to.deep.equal({ a: null });
      expectTypeOf<v.Infer<typeof t>>().toEqualTypeOf<{ a: 1 | null }>();
    });

    it("accepts a default value function that maps null input to a value", () => {
      const t = v.string().nullable(() => 1);
      expect(t.parse(null)).toEqual(1);
    });

    it("applies the default value function when the wrapped parser maps to `null`", () => {
      const t = v
        .string()
        .map(() => null)
        .nullable(() => 1);
      expect(t.parse("foo")).toEqual(1);
    });

    it("includes the default value function output type to the inferred output type", () => {
      const _t = v.string().nullable(() => Math.random());
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<string | number>();
    });

    it("replaces `null` with the default value function's output type", () => {
      const _t = v.null().nullable(() => Math.random());
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<number>();
    });

    it("infers literal outputs from default value functions when possible when used standalone", () => {
      const _t1 = v.string().nullable(() => 1);
      expectTypeOf<v.Infer<typeof _t1>>().toEqualTypeOf<string | 1>();

      const _t2 = v.number().nullable(() => "foo");
      expectTypeOf<v.Infer<typeof _t2>>().toEqualTypeOf<number | "foo">();

      const _t3 = v.number().nullable(() => true);
      expectTypeOf<v.Infer<typeof _t3>>().toEqualTypeOf<number | true>();

      const _t4 = v.string().nullable(() => 1n);
      expectTypeOf<v.Infer<typeof _t4>>().toEqualTypeOf<string | 1n>();

      const _t5 = v.string().nullable(() => null);
      expectTypeOf<v.Infer<typeof _t5>>().toEqualTypeOf<string | null>();

      const _t6 = v.string().nullable(() => undefined);
      expectTypeOf<v.Infer<typeof _t6>>().toEqualTypeOf<string | undefined>();
    });

    it("infers literal outputs from default value functions when possible when used as a property", () => {
      const _t1 = v.object({ a: v.string().nullable(() => 1) });
      expectTypeOf<v.Infer<typeof _t1>>().toEqualTypeOf<{ a: string | 1 }>();

      const _t2 = v.object({ a: v.number().nullable(() => "foo") });
      expectTypeOf<v.Infer<typeof _t2>>().toEqualTypeOf<{
        a: number | "foo";
      }>();

      const _t3 = v.object({ a: v.number().nullable(() => true) });
      expectTypeOf<v.Infer<typeof _t3>>().toEqualTypeOf<{ a: number | true }>();

      const _t4 = v.object({ a: v.string().nullable(() => 1n) });
      expectTypeOf<v.Infer<typeof _t4>>().toEqualTypeOf<{ a: string | 1n }>();

      const _t5 = v.object({ a: v.string().nullable(() => null) });
      expectTypeOf<v.Infer<typeof _t5>>().toEqualTypeOf<{ a: string | null }>();

      const _t6 = v.object({ a: v.string().nullable(() => undefined) });
      expectTypeOf<v.Infer<typeof _t6>>().toEqualTypeOf<{
        a: string | undefined;
      }>();
    });

    it("infers original non-literal output type from the default value function when possible", () => {
      const _t = v.array(v.object({ a: v.string() })).nullable(() => []);
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<Array<{ a: string }>>();
    });

    it("creates a new default value for each validation call", () => {
      const t = v.string().nullable(() => []);
      expect(t.parse(null)).not.toBe(t.parse(null));
    });

    it("allows widening the default value function's output type with an explicit annotation", () => {
      const _t = v.null().nullable<number | string>(() => 1);
      expectTypeOf<v.Infer<typeof _t>>().toEqualTypeOf<number | string>();
    });
  });

  describe("as", () => {
    it("calls the function immediately and only once", () => {
      const original = v.number();
      const spy = vi.fn<(t: v.Type) => v.Type>((t) => v.object({ value: t }));

      const result = original.as(spy);
      expect(spy).toHaveBeenCalledExactlyOnceWith(original);

      expect(result.parse({ value: 1 })).toEqual({ value: 1 });
      expect(result.parse({ value: 2 })).toEqual({ value: 2 });
      expect(spy).toHaveBeenCalledExactlyOnceWith(original);
    });

    it("returns the function's result unchanged", () => {
      const expected = v.number();
      const result = v.string().as(() => expected);

      expect(result).toBe(expected);
      expectTypeOf(result).toEqualTypeOf<typeof expected>();
    });

    it("allows results other than validators", () => {
      const result = v.string().as(() => 1 as const);

      expect(result).to.equal(1);
      expectTypeOf(result).toEqualTypeOf<1>();
    });

    it("propagates errors from the function", () => {
      const error = new Error("modifier failed");

      expect(() =>
        v.string().as(() => {
          throw error;
        }),
      ).toThrow(error);
    });

    it("preserves the exact receiver type", () => {
      const original = v.string().optional();

      const result = original.as((t) => {
        expectTypeOf(t).toEqualTypeOf<typeof original>();
        return v.object({ a: t, b: v.number() });
      });

      expectTypeOf<v.Infer<typeof result>>().toEqualTypeOf<{
        a?: string;
        b: number;
      }>();
      expect(result.parse({ b: 1 })).toEqual({ b: 1 });
    });
  });
});
