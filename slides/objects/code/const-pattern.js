#!/usr/bin/env node

//.1.
class C {
  static #C = 42;
  static get constant() { return C.#C; }
}

console.log(C.constant);
