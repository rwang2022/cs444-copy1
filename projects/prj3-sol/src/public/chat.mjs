// max # of messages to be displayed on chat page
const MAX_MSGS = 5;

async function doHTTP(method, url, data={}) {
  try {
    clearErrors();
    const attrs = (method === 'GET')
      ? { method }
      : { method,
	  headers: { 'Content-Type': 'application/json' },
	  body: JSON.stringify(data),
	};
    const response = await fetch(url, attrs);
    return chkError(await response.json());
  }
  catch (err) {
    return chkError({errors: [ { message: err.message } ] });
  }
}

async function doGet(url) { return doHTTP('GET', url); }

async function doPost(url, data={}) { return doHTTP('POST', url, data); }

function chkError(result) {
  if (result.errors) {
    const errors = document.querySelector('#errors');
    for (const { message } of result.errors) {
      errors.append(makeElement('li', {}, message));
    }
    errors.scrollIntoView({ block: 'center' });
    return null;
  }
  else {
    return result;
  }    
}

async function getRoom() {
  const roomName = new URL(document.location).searchParams.get('roomName');
  const room = await doGet(`/api/chat-rooms?roomName=${roomName}`);
  return room?.result;
}

async function getUser() {
  const chatName = new URL(document.location).searchParams.get('chatName');
  const user = await doGet(`/api/users?chatName=${chatName}`);
  return user?.result;
}

function makeMsgElement(chatName, msg) {
  const msgPara = makeElement('p');
  msgPara.append(makeElement('span', { class: 'chat-name' }, chatName), msg);
  return msgPara;
}

async function showMsgs(roomName) {
  const user = await doGet(`/api/chat-msgs/${roomName}?limit=${MAX_MSGS}`);
  const msgs = user?.result.toReversed();
  if (!msgs) return;
  const msgsElement = document.querySelector('#chat-msgs');
  for (const chatMsg of msgs) {
    const { chatName, msg } = chatMsg;
    msgsElement.append(makeMsgElement(chatName, msg));
  }
}

function setupMsgStream(roomName) {
  const url = `/api/chats/${roomName}`;
  const evtSource = new EventSource(url);
  const evtSourceHandler = ev => {
    const data = ev.data;
    appendMsg(JSON.parse(data));
  };
  evtSource.onmessage = evtSourceHandler;
  evtSource.onerror = e => console.error(e);
}

function appendMsg({chatName, msg}) {
  const msgsElement = document.querySelector('#chat-msgs');
  if (msgsElement.childElementCount >= MAX_MSGS) {
    msgsElement.removeChild(msgsElement.firstElementChild);
  }
  msgsElement.append(makeMsgElement(chatName, msg));
}
  
function setupForm({user, room}) {
  const form = document.querySelector('#chat');
  const { chatName } = user;
  const { roomName } = room;
  const url = `/api/chat-msgs`;
  const msgElement = document.querySelector('#msg');
  msgElement.addEventListener('keyup', async ev => {
    if (ev.key === 'Enter' && !ev.shiftKey) {
      ev.preventDefault();
      const msg = msgElement.value.trim();
      if (msg) {
	await doPost(url, { chatName, roomName, msg });
	msgElement.value = '';
      }
    }
  });
}

async function setup() {
  const room = await getRoom();
  if (!room) return;
  const user = await getUser();
  if (!user) return;
  const { roomName, descr } = room;
  const { userName, firstName, lastName } = user;
  document.querySelector('#chat-heading').innerHTML = descr;
  document.querySelector('#user-heading').append(`${firstName} ${lastName}`);
  showMsgs(roomName);
  setupForm({room, user});
  setupMsgStream(roomName);
}

document.addEventListener('DOMContentLoaded', setup);

/** Return a DOM element <tag ...attrs>...kids</tag> */
function makeElement(tag, attrs={}, ...kids) {
  const element = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => element.setAttribute(k, v));
  element.append(...kids);
  return element;
}
  
/** clear out #errors */
function clearErrors() {
  const errors = document.querySelector('#errors');
  errors.innerHTML = '';
}
