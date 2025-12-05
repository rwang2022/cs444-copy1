import React from 'react';

import { Errors as E } from 'cs444-js-utils';

import * as T from '../lib/chat-types.js';
import { ChatWs } from '../lib/chat-ws.js';

type ChatProps = {
  ws: ChatWs,
};

export default function Chat(props: ChatProps) {
  //ws is an instance of `ChatWs` in ../lib/chat-ws.ts which
  //should contain wrappers to call necessary web services.
  const { ws } = props; 
  return <>
    {'TODO'}
  </>;
}

type ChatBoxProps = {
  chatName: T.NameX,
  roomName: T.NameX,
  ws: ChatWs,
  setErrors: ErrorsSetter,
};

function ChatBox(props: ChatBoxProps) {
  const { chatName, roomName, ws, setErrors } = props;
  //TODO
}

type ChatMsgsProps = {
  roomName: T.NameX,
  ws: ChatWs,
  setErrors: ErrorsSetter,
};

/** a type for a message displayed by ChatMsgs */
type DisplayMsg = {
  id: string,
  chatName: string,
  msg: string,
};

const MAX_MSGS = 5;
function ChatMsgs(props: ChatMsgsProps) {
  const { roomName, ws, setErrors } = props;
  //TODO
}

type ErrMsg = { message: string };
type ErrorsSetter = (errs: ErrMsg[]) => void;
type ErrorsProps = {
  errors: ErrMsg[],
};
function Errors(props: ErrorsProps) {
  const { errors } = props;
  return <ul id="errors">
    { errors.map((e) => <li key={e.message}>{e.message}</li>) }
  </ul>
}
