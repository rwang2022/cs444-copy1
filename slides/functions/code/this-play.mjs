#!/usr/bin/env nodejs

//.1.
//strict mode is on 
import assert from 'assert';  

//top-level this in nodejs
assert(this === undefined);

//plain function call using strict
function f1() {  return this; }
assert(f1() === undefined);

//.2.
//plain function call with explicit strict
function f2() {
  'use strict';
  return this;
}
assert(f2() === undefined);

const obj1 = { a: 22, f: function() { return this; } }

//like plain function call
const g = obj1.f;
assert(g() === undefined);

//normal object call
assert(obj1.f() === obj1);

//change this using call
assert(obj1.f.call(obj1) === obj1);
assert(obj1.f.call(Array) === Array);


