#!/usr/bin/env node

//.1.
//simulate getImage()
const TIMEOUT_MILLIS = 2000;
function getImage(imgUrl) {
  const imgFn = (url) => {
    t(`fetching ${url}`); return `fetched ${url}`;
  };
  return new Promise(resolve =>
    setTimeout(() => resolve(imgFn(imgUrl)),
	       TIMEOUT_MILLIS));
}
//.2.


async function getAllImages(imgUrls) {
  return await imgUrls.map(async u => await getImage(u));
}
//.3.

async function getAllImagesLoop(imgUrls) {
  const results = [];
  for (const imgUrl of imgUrls) {
    results.push(await getImage(imgUrl));
  }
  return results;
}

//.4.
function getAllImagesPromiseAll(imgUrls) {
  return Promise.all(imgUrls.map(async u => await getImage(u)));
}
//.5.

const IMG_URLS = [ 'image-1', 'image-2', 'image-3', ];

const GET_IMAGES_FN = getAllImagesPromiseAll;

p(`FETCH using ${GET_IMAGES_FN.name}()`);
p('GOT ', await GET_IMAGES_FN(IMG_URLS));

function p(...args) { args.forEach(a => console.dir(a, { depth: null })); }
function t(...args) {
  console.log(new Date().toLocaleTimeString());
  p(...args);
}

    
