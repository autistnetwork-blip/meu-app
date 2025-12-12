import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading, 
  className = '', 
  disabled,
  ...props 
}) => {
  const baseStyles = "px-6 py-3 rounded-2xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 shadow-sm";
  
  const variants = {
    primary: "bg-tea-primary text-white hover:bg-blue-600 shadow-blue-200",
    secondary: "bg-white text-tea-dark border-2 border-gray-100 hover:border-tea-primary hover:text-tea-primary",
    ghost: "bg-transparent text-gray-500 hover:bg-gray-100",
    danger: "bg-tea-secondary text-white hover:bg-red-500 shadow-red-200",
    success: "bg-tea-green text-white hover:bg-green-600 shadow-green-200"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
      ) : children}
    </button>
  );
};