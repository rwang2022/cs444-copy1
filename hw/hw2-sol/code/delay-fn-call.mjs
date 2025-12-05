#!/usr/bin/env node

function delayFnCall(maxMillisDelay, fn, ...args) {
  return new Promise((resolve, reject) => {
    const timeoutMillis = Math.random() * maxMillisDelay;

    setTimeout(async () => resolve(await fn(...args)),
               timeoutMillis);
  });
}

const MAX_SERVICE_DELAY_MILLIS = 5000;
async function delayedService(arg) {
  return await delayFnCall(MAX_SERVICE_DELAY_MILLIS,
			   getService, arg);
}

//code to exercise above
const p = console.log;
function t(msg) {
  p(msg, ' @ ', new Date().toLocaleTimeString());
}

async function getService(msg) {
  t(`service(${msg})`);
  return `${msg} returned`;
}

t('calling first');
p(await delayedService('first'));

t('calling again');
p(await delayedService('again'));
