#!/usr/bin/env nodejs

//.1.
//strict mode is off
const assert = require('assert');

//top-level this in nodejs
assert(this === module.exports);

//plain function call without strict
function f1() {  return this; }
assert(f1() === global);

//.2.
//plain function call with strict
function f2() {
  'use strict';
  return this;
}
assert(f2() === undefined);

const obj1 = { a: 22, f: function() { return this; } }

//like plain function call
const g = obj1.f;
assert(g() === global);

//normal object call
assert(obj1.f() === obj1);

//change this using call
assert(obj1.f.call(obj1) === obj1);
assert(obj1.f.call(Array) === Array);


