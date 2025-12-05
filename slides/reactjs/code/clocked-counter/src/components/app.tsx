import React from 'react';

import Clock from './clock.js';
import Counter from './counter.js';
import Range from './range.js';

export default function App() {
  const [period, setPeriod] = React.useState(1/FREQS.min);
  const [count, setCount] = React.useState(0);

  const freqChange = (freq: number) => setPeriod(1/freq);
  const tick = () => setCount(c => c + 1);
  //return react fragment
  return <> 
    <Counter label="Count" value={count} key="count"/>
    <Range label="Frequency" {...FREQS} unit="Hz." onChange={freqChange}
           key="range"/>
    <Clock label="Clock" period={period} tick={tick} key="clock"/>
  </>;
}

const FREQS = { min: 0.5, max: 5, step: 0.1 };

