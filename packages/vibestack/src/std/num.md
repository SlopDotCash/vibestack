# Numbers

Standard bounded and arbitrary-precision integer types, exact bounds, range
predicates, and monotonicity laws. Import as `import num.* from "./num"` or
`import num as Num from "./num"`.

## Bounded integer types

### Fixed-width and arbitrary-precision integer aliases

Every type aliases Quint `int` so arithmetic works directly in simulation and
proofs while code generators map each type to its exact target width and wire
representation.

```rules
Kind SafeInt means integer.
Kind I64 means integer.
Kind U64 means integer.
Kind I128 means integer.
Kind U128 means integer.
Kind I256 means integer.
Kind U256 means integer.
Kind BigInt means integer.
```

## Exact bounds

### Inclusive bounds for every fixed-width integer type

```rules
Value MIN_SAFE_INT of SafeInt equals -9007199254740991.
Value MAX_SAFE_INT of SafeInt equals 9007199254740991.
Value MIN_I64 of I64 equals -9223372036854775808.
Value MAX_I64 of I64 equals 9223372036854775807.
Value MAX_U64 of U64 equals 18446744073709551615.
Value MIN_I128 of I128 equals -170141183460469231731687303715884105728.
Value MAX_I128 of I128 equals 170141183460469231731687303715884105727.
Value MAX_U128 of U128 equals 340282366920938463463374607431768211455.
Value MIN_I256 of I256 equals -57896044618658097711785492504343953926634992332820282019728792003956564819968.
Value MAX_I256 of I256 equals 57896044618658097711785492504343953926634992332820282019728792003956564819967.
Value MAX_U256 of U256 equals 115792089237316195423570985008687907853269984665640564039457584007913129639935.
```

## Range predicates

### Checking whether an integer fits in a bounded type

```rules
Check isSafeInt(x of BigInt) when MIN_SAFE_INT is at most x and x is at most MAX_SAFE_INT.
Check isI64(x of BigInt) when MIN_I64 is at most x and x is at most MAX_I64.
Check isU64(x of BigInt) when 0 is at most x and x is at most MAX_U64.
Check isI128(x of BigInt) when MIN_I128 is at most x and x is at most MAX_I128.
Check isU128(x of BigInt) when 0 is at most x and x is at most MAX_U128.
Check isI256(x of BigInt) when MIN_I256 is at most x and x is at most MAX_I256.
Check isU256(x of BigInt) when 0 is at most x and x is at most MAX_U256.
```

## Monotonicity laws

### Wider integer types contain narrower ones

```rules
Check lawSafeIntFitsInI64(x of BigInt) when isSafeInt(x) implies isI64(x).
Check lawU64FitsInU128(x of BigInt) when isU64(x) implies isU128(x).
Check lawU128FitsInU256(x of BigInt) when isU128(x) implies isU256(x).
```
