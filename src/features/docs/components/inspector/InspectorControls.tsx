'use client';

import type { ReactNode } from 'react';

export function ControlRow({
  label,
  token,
  value,
  children,
}: {
  label: string;
  token?: string;
  value?: string | number;
  children: ReactNode;
}) {
  return (
    <div className="inspector-row">
      <div className="inspector-row-head">
        <label className="inspector-label" title={token ? `CSS variable: ${token}` : label}>
          {label}
        </label>
        {value !== undefined && (
          <span className="inspector-value">{value}</span>
        )}
      </div>
      {children}
    </div>
  );
}

export function RangeControl({
  label,
  token,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  label: string;
  token?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <ControlRow label={label} token={token} value={`${value}${unit}`}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="inspector-range"
      />
    </ControlRow>
  );
}

export function SelectControl<T extends string>({
  label,
  token,
  value,
  options,
  onChange,
}: {
  label: string;
  token?: string;
  value: T;
  options: readonly { label: string; value: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <ControlRow label={label} token={token}>
      <select
        value={value}
        aria-label={label}
        onChange={(e) => onChange(e.target.value as T)}
        className="inspector-select"
      >
        {options.map((option) => (
          <option key={option.label} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </ControlRow>
  );
}
