#!/usr/bin/env node

export default function trace(obj) {
  const idResults  = new Map();
  doTrace(obj, idResults);
  return [...idResults.entries()];
}


function doTrace(obj, idResults, objIds=new Map()) {
  const type = typeof obj;
  if (obj === null || (type !== 'function' && type !== 'object')) {
    const _val =
	  obj === null ? 'null'
	: obj === undefined ? 'undefined' 
        : obj.toString();
    return { _type: 'primitive', _val };
  }
  else if (objIds.get(obj)) {
    return { _type: 'ref', _ref: objIds.get(obj), };
  }
  else {
    const result = {};
    const objId = objIds.size + 1;
    objIds.set(obj, objId); idResults.set(objId, result);
    result._type = type;
    if (type === 'function') {
      result._name = obj.name;
      result._prototype = doTrace(obj.prototype, idResults, objIds);
      result._code = obj.toString();
    }
    result._constructor = doTrace(obj.constructor, idResults, objIds);
    for (const [k, v] of Object.entries(obj)) {
      result[k] = doTrace(v, idResults, objIds);
    }
    result._proto = doTrace(Object.getPrototypeOf(obj), idResults, objIds);
    return { _type: 'ref', _ref: objId };
  }
}


if (process) {
  const path = new URL(import.meta.url).pathname;
  if (process.argv[1] === path) {
    function Complex(x, y) { this.x = x; this.y = y; }
    Complex.prototype.toString = function() {
      return `${this.x} + ${this.y}i`;
    }
    Complex.prototype.magnitude = function() {
      return Math.sqrt(this.x*this.x + this.y*this.y);
    }
    //const traceOut = trace({ c1: 1 });
    const traceOut = trace({ c1: new Complex(1, 1), c2: new Complex(3, 4) });
    console.log(JSON.stringify(traceOut, null, 2));
  }
}
