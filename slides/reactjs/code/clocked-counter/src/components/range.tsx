import React from 'react';


type RangeProps = {
  onChange: (ev: number) => void,
  min?: number,
  max?: number,
  step?: number,
  unit?: string,
  label?: string,
};

export default function Range(props: RangeProps) {
  const [value, setValue] = React.useState(props.min);
  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(event.target.value);
    setValue(value);
    if (props.onChange) props.onChange(value);
  };

  const { label, min, max, step, unit } = props;
  return (
      <p><strong>{label}</strong>:
        <input type="range" min={min} max={max} step={step}
               value={value} onChange={onChange}/>
        {value}
        {unit}
      </p>
  );
}

Range.defaultProps = {
  label: 'Value',
  min: 0,
  max: 100,
  step: 1,
  unit: ''
};

