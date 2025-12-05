#!/usr/bin/env node

//.1.

function syncFn() {
  return 22;
}

async function asyncFn() {
  p('async function entry');
  const v = await syncFn();
  p('async function exit');
  return v;
}

async function asyncFnNoAwait() {
  p('async function entry');
  const v = syncFn();
  p('async function exit');
  return v;
}

function main() {
  const fn = (process.argv.length === 2) ? asyncFn : asyncFnNoAwait;
  fn().then(v => {
    p(`main: async function returned ${v}`);
  });
  p('exiting main');
}

main();

function p(...args) { console.log(...args); }
