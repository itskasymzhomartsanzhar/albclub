import React from 'react';
import './Button.scss';

const Button = ({
  children,
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  icon = false,
  onClick,
  disabled = false,
  className = ''
}) => {
  const buttonClass = `button button--${variant} button--${size} ${fullWidth ? 'button--full' : ''} ${icon ? 'button--icon' : ''} ${className}`;

  return (
    <button
      className={buttonClass}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Button;
