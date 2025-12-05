/** A "word" is defined to be a maximal sequence of non-whitespace characters.
 */

// *Hint*: A string `str` can be split into an array of words using
// `str.split(/\s+/)`.


// #1: 3-points 
/** Given a string `text` returns a string which contains the same characters
 *  as `text` but in lexicographically sorted order.
 */
// Simply split into chars using split(''), sort (using toSorted()) and
// rejoin using join('').
function sortStrChars(text: string) : string {
  return text
    .split('')
    .toSorted()
    .join('');
}

// #2: 3-points
/** Given a string `text` returns an array giving the lengths of all the
 *  words in `text`.
 */
// This is simple application of `String:split()` followed by a use of
// `Array:map()`.  Note that since `split()` can produce an empty
// ."``word``.", we use `filter()` to remove such words.
function wordLengths(text: string) : number[] {
  return text.
    split(/\s+/).
    filter(w => w.length > 0).
    map(w => w.length);
}


// #3: 3-points
// This is a simple application of `String:split()` and
// `Array:filter()`.  In the `filter()` predicate we also take care
// of filtering out empty words produced by `split()`.
/** Return an array containing all the words in `text` whose length is
 *  a multiple of `multiple`.
 */
function selectWords(text: string, multiple=1) : string[] {
  return text.trim().split(/\s+/).
    filter(w => w.length > 0 && w.length % multiple === 0);
}


// #4: 5-points
/** Return an array of the words in `text` in lower-case except for
 *  the first character of each word which must be lower-case if the
 *  length of the word is even and upper-case if the length of the
 *  word is odd.  The case of a non-alphabetic character should not be
 *  changed.
 */
function casedWords(text: string) : string[] {
  return text.
    split(/\s+/).
    filter(w => w.length > 0).
    map(w => {
      const c = w[0];
      const c1 = (w.length % 2 === 0) ? c.toLowerCase() : c.toUpperCase();
      return c1 + w.slice(1).toLowerCase();
    });
}



// #5: 5-points
/** Return an array of the words in `text` with each character in each
 *  word having alternate case, with the case of the first character
 *  in the word being lower-case if its length is even and upper-case
 *  if its length is odd.  The case of a non-alphabetic character
 *  should not be changed but will count towards the case of a
 *  subsequent character.
 */
// Use index argument of `map()` to determine whether a word char
// is at a even or odd index.
function alternatingCase(text: string) : string[] {
  const wordFn =
    (word) => {
      const isLower = (word.length % 2 === 0);
      return word.
	split('').
	map((c, i) =>
	  ((i%2 === 0) === isLower)
	  ? c.toLowerCase()
	  : c.toUpperCase()).
	join('');
    };
  return text.split(/\s+/).
    filter(word => word.length > 0).
    map(wordFn);
}



// #6: 5-points
/** Return `text` with each alphabetic character rotated by `n`
 *  positions: i.e., if `n` is 4, `'a'` will become `'e'`, `'z'` will
 *  become `'d'`, `'y'` will become `'c'`, `'A'` will become `'E'`,
 *  `'Z'` will become `'D'`, and `'Y'` will become `'C'`.  You may
 *  assume that the character codes for the lower-case characters are
 *  contiguous with `code('a') + 1 === code('b')` and ... and
 *  `code('y') + 1 === code('z')`; similarly for the upper-case
 *  characters.
 *
 *  Note that using the default value of `n` results in
 *  .<https://en.wikipedia.org/wiki/ROT13> ROT13.
 */
function rotAlphabets(text: string, n=13): string {
  const aCode = 'a'.charCodeAt(0);
  const zCode = 'z'.charCodeAt(0);
  const rotLower = (c, n) => {
    const cCode = c.charCodeAt(0);
    const rotCode = (cCode + n);
    const retCode = rotCode > zCode ? rotCode - zCode - 1 + aCode : rotCode;
    return String.fromCharCode(retCode);
  };
  const rotUpper = (c, n) => rotLower(c.toLowerCase(), n).toUpperCase();
  return text.replace(/[a-z]/g, c => rotLower(c, n)).
    replace(/[A-Z]/g, c => rotUpper(c, n));
}



// #7: 5-points
/** The function should split `text` into `n` words having lengths
 *  `len_1`, `len_2`, ..., `len_n` and returns the value of
 *   the polynomial:
 *
 *   len_1 * x**0 + len_2 * x**1 + len_3 * x**2 + ... + len_n * x**(n-1)
 *
 *   The function should return 0 if there are no words in `text`
 */
function wordLenPoly(text: string, x: number) : number {
  const coeffs = text.
    split(/\s+/).
    filter(w => w.length > 0).
    map(w => w.length);
  return coeffs.reduce((acc, e, i) => acc + e*x**i, 0);
}


// #8: 5-points
/** When given a binary function `fn`, `map2()` should return an array
 *  containing the result of mapping the function over the elements of
 *  `arr1` and `arr2`.  If `arr1` and `arr2` have different
 *  lengths, then the length of the returned array should be that of
 *  the shorter input array
 */
function map2<T1, T2, T>(fn: (T1, T2) => T, arr1: T1[], arr2: T2[]) : T[] {
  return (arr1.length < arr2.length ? arr1 : arr2).
    map((_, i) => i).
    map(i => fn(arr1[i], arr2[i]));
}


// #9: 5-points
/** Return the result of mapping binary function `fn` over elements of
 *  `arr` and its reverse.  Your code may *not* use
 *  `Array.prototype.reverse()` or `Array.prototype.toReversed()`.
 */
function rmap2<T1, T2>(fn: (T1, T1) => T2, arr: T1[]) : T2[] {
  const n = arr.length;
  return arr.map((e, i) => fn(e, arr[n - 1 - i]));
}


// #10: 5-points
/** Returns an array `ret` having the same length as `arr`, with
 *  `ret[i]` being the sum of `arr[0]`, `arr[1]`, ..., `arr[i]`.
 */
// Accumulate the sums by adding current element to accumulated
// sum through previous element.
function partialSums(arr: number[]) : number[] {
  return arr
    .slice(1)
    .reduce((acc, e) => acc.concat([acc.at(-1) + e]),
	    arr.slice(0, 1));
}


// #11: 3-points
/** Returns an array `ret` having the same length as `arr`, with
 *  `ret[0]` being arr[0] and ret[i] for i > 0 being
 *  `fn(...fn(fn(arr[0], arr[1]), arr[2]), ..., arr[i])`.
 */
function partialFnAppls<T>(fn: (T, T) => T, arr: T[]): T[] {
  return arr.
    slice(1).
    reduce((acc, e) => acc.concat([fn(acc.at(-1), e)]),
	   arr.slice(0, 1));
}


export default {
  sortStrChars, wordLengths, selectWords, casedWords, alternatingCase,
  rotAlphabets, wordLenPoly, map2, rmap2, partialSums, partialFnAppls,
};
