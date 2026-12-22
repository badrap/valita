# @badrap/valita

## 0.5.7

### Patch Changes

- [#139](https://github.com/badrap/valita/pull/139) [`b0f875d`](https://github.com/badrap/valita/commit/b0f875dafb393a3bb8c5c0886b5d9b3ec52f78db) Thanks [@bardrop](https://github.com/bardrop)! - fix: make types given to `.chain(...)` parse a missing optional value the same way as `undefined`

- [`3708418`](https://github.com/badrap/valita/commit/37084182dac2ee75b3668f440c5a56895fa0fd65) Thanks [@jviide](https://github.com/jviide)! - fix: match `NaN` with `v.literal(NaN)`

- [#141](https://github.com/badrap/valita/pull/141) [`c3ba307`](https://github.com/badrap/valita/commit/c3ba30739f467f1aace9a59e91ce7d9267b36026) Thanks [@bardrop](https://github.com/bardrop)! - fix: show `Infinity` and `-Infinity` literals correctly in `invalid_literal` messages instead of `null`

## 0.5.6

### Patch Changes

- [#138](https://github.com/badrap/valita/pull/138) [`e6bf394`](https://github.com/badrap/valita/commit/e6bf394eed79772e12e11e277a77b9420649414a) Thanks [@bardrop](https://github.com/bardrop)! - fix: list only the first 6 keys in `unrecognized_keys` messages with 8 or more keys

- [#136](https://github.com/badrap/valita/pull/136) [`917cd83`](https://github.com/badrap/valita/commit/917cd8353699dd9aa1cefdd55a597c5689e52695) Thanks [@bardrop](https://github.com/bardrop)! - fix: add the missing space and item count to tuple `invalid_length` messages

## 0.5.5

### Patch Changes

- [`28ecd86`](https://github.com/badrap/valita/commit/28ecd86e6c7cafa4f2906f2ee5b52685f002dff8) Thanks [@jviide](https://github.com/jviide)! - fix: don't add missing optional keys to cloned outputs

- [`3fda657`](https://github.com/badrap/valita/commit/3fda657eae26b5e3ecfa1677e5d097ec6ace24d2) Thanks [@jviide](https://github.com/jviide)! - Add rudimentary support for Standard Schema v1

  Input types are currently always inferred to be `unknown`.

- [`3fda657`](https://github.com/badrap/valita/commit/3fda657eae26b5e3ecfa1677e5d097ec6ace24d2) Thanks [@jviide](https://github.com/jviide)! - Allow .optional() to be used as standalone parsers

## 0.5.4

### Patch Changes

- [`d10dbca`](https://github.com/badrap/valita/commit/d10dbca6d8efc3ad324d73f4bfc8327caf67c1bf) Thanks [@jviide](https://github.com/jviide)! - Disable staged publishing until npm sorts out compatibility issues with trusted publishing.

## 0.5.3

Republish of v0.5.2 that lacked provenance attestations due to staged publishing and trusted publishing interaction.

## 0.5.2

### Patch Changes

- [`4eebd69`](https://github.com/badrap/valita/commit/4eebd695bb9eaa7cdf424f7ff255e69618353c32) Thanks [@jviide](https://github.com/jviide)! - Expose `.restType` for objects

- [`0d581e0`](https://github.com/badrap/valita/commit/0d581e07c4a27cade9b39917539d07ac6c7e44a7) Thanks [@jviide](https://github.com/jviide)! - Expose `.prefix`, `.restType` and `.suffix` in arrays and tuples

## 0.5.1

### Patch Changes

- [`59b556e`](https://github.com/badrap/valita/commit/59b556e7095c3bee73bb0d7b88ed4a4e44e376ac) Thanks [@jviide](https://github.com/jviide)! - Don't publish declaration map

## 0.5.0

### Minor Changes

- [`2c5e1b5`](https://github.com/badrap/valita/commit/2c5e1b53287ee318e2490b911ba6b40976a1e22d) Thanks [@jviide](https://github.com/jviide)! - **BREAKING:** Stop publishing to deno.land/x

- [`086c1a9`](https://github.com/badrap/valita/commit/086c1a9d6fc52184f8b250b55db9822fcbaf6700) Thanks [@jviide](https://github.com/jviide)! - **BREAKING:** Remove `Issue#error` and `Issue#tree` properties

- [`fa3c1a1`](https://github.com/badrap/valita/commit/fa3c1a173beade9825b4775906669488a13940e0) Thanks [@jviide](https://github.com/jviide)! - **BREAKING:** Switch to ESM-only publishing

- [`ad4d464`](https://github.com/badrap/valita/commit/ad4d464cda64613d6b1efd0c92ea92ea4332ad8b) Thanks [@jviide](https://github.com/jviide)! - **BREAKING:** Remove `.default(x)` - use `.optional(() => x)` instead

- [`0328b01`](https://github.com/badrap/valita/commit/0328b0122b6c9bac291cb635d586b019a7fbf6e9) Thanks [@jviide](https://github.com/jviide)! - **BREAKING:** Remove (undocumented) `ObjectType#check` method

- [`bc2f69e`](https://github.com/badrap/valita/commit/bc2f69e143f627c264e3da205364106b44806642) Thanks [@jviide](https://github.com/jviide)! - **BREAKING:** Bump Node.js requirement to v22

## 0.4.6

### Patch Changes

- [`7c42103`](https://github.com/badrap/valita/commit/7c421030709162c44de0b321132bda768846ebef) Thanks [@jviide](https://github.com/jviide)! - Publish npm packages using trusted publishing

## 0.4.5

### Patch Changes

- [`d312e6d`](https://github.com/badrap/valita/commit/d312e6da5813887d2baa8e7d6806280b9324b4b9) Thanks [@jviide](https://github.com/jviide)! - feat: always normalize custom errors

  Custom errors listed in issue lists (`ValitaError.issue` and `ValitaResult.issue`) are now always normalized to match the type `{ code: "custom_error", path: (string | number)[], message?: string | undefined }`.

- [`e66a42e`](https://github.com/badrap/valita/commit/e66a42e994254429583febbe58f0f8df915ccc5c) Thanks [@jviide](https://github.com/jviide)! - Allow passing a type to .chain()

  The `.chain()` method of types now accepts other types as-is:

  ```ts
  v.string() // Accept strings as input,
    .map((s) => Number(s)) // then parse the strings to numbers,
    .chain(v.literal(1)); // and ensure that the parsed number is 1.
  ```

  The parsing mode is propagated to the chained type:

  ```ts
  const example = v.unknown().parse(v.object({ a: v.number() }));

  example.parse({ a: 1, b: 2 }, { mode: "strip" });
  // { a: 1 }
  ```

## 0.4.4

### Patch Changes

- [`b9d9c30`](https://github.com/badrap/valita/commit/b9d9c30dd365dedf33f80540b71b08c8f4dd3825) Thanks [@jviide](https://github.com/jviide)! - Add support for `.nullable(() => x)`

  The `.nullable()` method now supports default value functions_similarly to `.optional()`.

## 0.4.3

### Patch Changes

- [#76](https://github.com/badrap/valita/pull/76) [`4acc481`](https://github.com/badrap/valita/commit/4acc481afe701fcdfe8be35b6d5b2ce13138c715) Thanks [@jozan](https://github.com/jozan)! - export `ParseOptions` type

## 0.4.2

### Patch Changes

- [`c648586`](https://github.com/badrap/valita/commit/c6485866829a9f235d7bb6e790cb721a0a321c1a) Thanks [@jviide](https://github.com/jviide)! - Include an array of sub-issues in "invalid_union" issues

## 0.4.1

### Patch Changes

- [`4b0a837`](https://github.com/badrap/valita/commit/4b0a837f2db81439f0cd9f6e570c10558895dec8) Thanks [@jviide](https://github.com/jviide)! - Make Optional#type public

## 0.4.0

### Minor Changes

- [`c4f7eaf`](https://github.com/badrap/valita/commit/c4f7eaf5303672abd0e7eae78fe161f89c5233d1) Thanks [@jviide](https://github.com/jviide)! - Require Node.js v18

- [`01ff112`](https://github.com/badrap/valita/commit/01ff112217b249eed30218fe936a989428dccaca) Thanks [@jviide](https://github.com/jviide)! - Mark multiple internal methods and properties as internal

## 0.3.16

### Patch Changes

- [`59b89be`](https://github.com/badrap/valita/commit/59b89bef1e0a8371571e66a05cdedf915d07c23f) Thanks [@arv](https://github.com/arv) for reporting this! - Revert changes since v0.3.12 as they were backwards incompatible

## 0.3.15

### Patch Changes

- [`4a1e635`](https://github.com/badrap/valita/commit/4a1e63595ddaa40afdff60daaf5a1e904ab61dbc) Thanks [@jviide](https://github.com/jviide)! - Fix more slow types pointed out by JSR

## 0.3.14

### Patch Changes

- [`5be204e`](https://github.com/badrap/valita/commit/5be204e6e29af285b32bc560913c7686ad96b027) Thanks [@jviide](https://github.com/jviide)! - Fix slow types pointed out by JSR

## 0.3.12

### Patch Changes

- [`8aaad50`](https://github.com/badrap/valita/commit/8aaad504c693047b62a1ae5f57d406f4f2f4cad4) Thanks [@jviide](https://github.com/jviide)! - Mark `.optional(() => ...)` as non-experimental and recommend it over the now-deprecated `.default(x)`

## 0.3.11

### Patch Changes

- [`f78c082`](https://github.com/badrap/valita/commit/f78c0825b1a59d6f6cd7e73354526ee517a2bd0b) Thanks [@jviide](https://github.com/jviide)! - Add **experimental** support for `.optional(() => x)`

  The `.optional()` method now supports _default value functions_ for replacing `undefined` and missing values from the input and wrapped validator. The functionality is similar to `.default(x)`, except that `defaultFn` has to be a function and is executed for each validation run. This allows patterns like the following:

  ```ts
  const Item = v.object({ id: v.string() });

  const Items = v.array(Item).optional(() => []);
  ```

  This avoids a common pitfall with using `.default([])` for the same pattern. As the newly created empty arrays are not shared, mutating them is safe(r) as it doesn't affect other validation outputs.

  This feature is marked **experimental** for the time being.

## 0.3.10

### Patch Changes

- [`43513b6`](https://github.com/badrap/valita/commit/43513b60087a17e15378fcac1bfce3275d7a6bd4) Thanks [@jviide](https://github.com/jviide)! - Add support for variadic tuple types

  Tuple and array types now have a new method, `.concat()` that can be used to create [variadic tuple types](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-0.html#variadic-tuple-types).

- [`43513b6`](https://github.com/badrap/valita/commit/43513b60087a17e15378fcac1bfce3275d7a6bd4) Thanks [@jviide](https://github.com/jviide)! - Make `v.array()` a shorthand for `v.array(v.unknown())`

## 0.3.9

### Patch Changes

- [`e452c08`](https://github.com/badrap/valita/commit/e452c088855277740404cdf019790141e55938e3) Thanks [@jviide](https://github.com/jviide)! - Avoid dual package hazard

## 0.3.8

### Patch Changes

- [`d2f85db`](https://github.com/badrap/valita/commit/d2f85dbd08da70f572b67c63cbe754a265d3b49f) Thanks [@jviide](https://github.com/jviide)! - Fix release automation, name scripts bump/release instead of version/publish

## 0.3.7

### Patch Changes

- [#57](https://github.com/badrap/valita/pull/57) [`d162bb9`](https://github.com/badrap/valita/commit/d162bb9367bea6131943d36cb9848947d80ff4e3) Thanks [@jviide](https://github.com/jviide)! - Add changesets-based releases
