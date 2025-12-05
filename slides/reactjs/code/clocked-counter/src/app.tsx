// -*- mode: javascript; -*-
import React from 'react';
import ReactDom from 'react-dom';

import App from './components/app.js';

function main() {
  const app = <App/>;
  ReactDom.render(app, document.querySelector('#app'));		  
}

export default main;

