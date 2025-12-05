import React from 'react';

import Chat from './chat.js';

import { ChatWs, makeChatWs } from '../lib/chat-ws.js';

type AppProps = {
  wsUrl: string,
};

export default function App(props: AppProps) {
  const ws = makeChatWs(props.wsUrl);
  return <Chat ws={ws}/>
}

