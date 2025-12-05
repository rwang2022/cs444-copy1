import React from 'react';

type ClockProps = {
  period: number,
  tick: () => void,
  label: string,
};

export default function Clock(props: ClockProps) {
  const [state, setState] = React.useState('');
  const [clockId, setClockId] = React.useState(0);

  const animateTick = () => {
    setState('off');
    const timer = setTimeout(() => {
      setState('on');
      window.clearTimeout(timer);
    }, props.period/2*1000);
  };

  const tick = () => {
    if (props.tick) props.tick();
    animateTick();
  };

  const resetClock = (period: number) => {
    if (clockId) { window.clearInterval(clockId); setClockId(-1); }
    if (period > 0) setClockId(window.setInterval(() => tick(), period*1000));
  };

  React.useEffect(() => {
    resetClock(props.period);
    //return function cleanup() { resetClock(-1); };
  }, [props.period]);

  const { label } = props;
  const klass = state;
  return (
    <p>
      <strong>{label}</strong>:
      <span id="clock"className={klass}>&nbsp;</span>
    </p>
  );
}
