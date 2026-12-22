import type { ButtonHTMLAttributes } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
};

export function Button({ variant = 'primary', className = '', type = 'button', ...rest }: ButtonProps) {
  const look =
    variant === 'primary'
      ? 'bg-black text-snow border-1.5 border-black'
      : 'bg-white text-black border-1.5 border-black';
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center whitespace-pre rounded-full px-6 py-[14px] font-sans text-[15px] font-semibold leading-5 transition-opacity disabled:cursor-not-allowed disabled:opacity-35 ${look} ${className}`}
      {...rest}
    />
  );
}
