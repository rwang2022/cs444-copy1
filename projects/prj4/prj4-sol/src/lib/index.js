import App from "../components/app.tsx";

const DEFAULT_WS_URL = 'https://localhost:2345';

import React from 'react';
import * as ReactDOM from 'react-dom/client';

console.log('hello world');

const app = React.createElement(App, {wsUrl: getWsUrl()});
ReactDOM.createRoot(document.querySelector('#app')).render(app);

function getWsUrl() {
  const url = new URL(document.location.href);
  return url?.searchParams?.get('ws-url') ?? DEFAULT_WS_URL;
}
