import React from 'react';

type CounterProps = {label: string, value: number};
export default function Counter(props: CounterProps) {
  return (
    <p><strong>{props.label}</strong>: {props.value}</p>
  );
}
