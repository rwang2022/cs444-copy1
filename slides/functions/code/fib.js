#!/usr/bin/env nodejs

//.1.
function fib(n) {
  return (n <= 1) ? n : fib(n - 1) + fib(n - 2);
}

//memoizing fibonacci caches results
//in function property
function memo_fib(n) {
  memo_fib.memo = memo_fib.memo || {};
  if (memo_fib.memo[n] === undefined) {
    memo_fib.memo[n] =
      (n <= 1) ? n
      : memo_fib(n - 1) + memo_fib(n - 2);
  }
  return memo_fib.memo[n];
}
//.2.

const N = 45;
[fib, memo_fib].forEach(function(f) {
  console.time(f.name);
  console.log(`${f.name}(${N}) = ${f(N)}`);
  console.timeEnd(f.name);
});
