import React, { FC } from 'react';
import { AppMessage } from '../utils/auth-types'; // Ensure correct path to types

interface MessageBoxProps {
    msg: AppMessage;
    // Optional handler to dismiss the message
    onClose?: () => void; 
}

const MessageBox: FC<MessageBoxProps> = ({ msg, onClose }) => {
    if (!msg.text) return null;

    const baseClasses = "p-4 mt-4 mb-6 rounded-xl border flex items-start space-x-3 transition-all duration-300 shadow-lg";
    let colorClasses = "";
    let iconPath: string; // SVG path for the icon

    switch (msg.type) {
        case 'success':
            colorClasses = "bg-green-100 border-green-400 text-green-700";
            iconPath = "M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z";
            break;
        case 'error':
            colorClasses = "bg-red-100 border-red-400 text-red-700";
            iconPath = "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z";
            break;
        case 'info':
        default:
            colorClasses = "bg-blue-100 border-blue-400 text-blue-700";
            iconPath = "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2h1a1 1 0 100-2H9z";
            break;
    }

    return (
        <div className={`${baseClasses} ${colorClasses}`} role="alert">
            <svg className="h-5 w-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d={iconPath} clipRule="evenodd" />
            </svg>
            <div className="flex flex-col flex-grow">
                {msg.title && <p className="font-bold text-sm">{msg.title}</p>}
                <p className="text-sm">{msg.text}</p>
            </div>
            {onClose && (
                <button 
                    onClick={onClose} 
                    className={`ml-4 text-gray-500 hover:text-gray-700 transition-colors duration-150`}
                    aria-label="Close message"
                >
                    &times;
                </button>
            )}
        </div>
    );
};

export default MessageBox;