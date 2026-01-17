import React from 'react';

export const Input = ({ label, id, error, className = '', ...props }) => {
    return (
        <div className={`flex flex-col gap-1 ${className}`}>
            {label && (
                <label htmlFor={id} className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {label}
                </label>
            )}
            <input
                id={id}
                className={`
          flex h-10 w-full rounded-apple border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 
          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
          disabled:cursor-not-allowed disabled:opacity-50
          dark:bg-dark-elevated dark:border-gray-600 dark:text-white dark:focus:ring-primary-500
          transition-all
          ${error ? 'border-red-500 focus:ring-red-500' : ''}
        `}
                {...props}
            />
            {error && <span className="text-xs text-red-500">{error}</span>}
        </div>
    );
};
