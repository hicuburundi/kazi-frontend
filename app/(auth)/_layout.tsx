import React, { FC, ReactNode } from 'react';
import { useAuth } from '../../src/utils/auth-utilities';
import MessageBox from '../../src/components/MessageBox';
import { AppMessage } from '../../src/utils/auth-types';

// Define props for the layout wrapper
interface AuthLayoutProps {
    children: ReactNode;
    title: string;
}

/**
 * Common wrapper for all auth screens (Login, Register, Forgot Password).
 * Handles global messages and basic styling.
 */
const AuthLayout: FC<AuthLayoutProps> = ({ children, title }) => {
    const { message, setCurrentView, setMessage, audioUrl, speakMessage } = useAuth();
    
    // Function to dismiss the message box
    const dismissMessage = () => {
        setMessage({ text: '', type: 'info', title: '' } as AppMessage);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4 sm:p-6 font-sans">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 sm:p-10 transition-all duration-500">
                
                <h2 className="text-3xl font-extrabold text-gray-900 text-center mb-6">
                    {title}
                </h2>
                
                {/* Global Message Box */}
                <MessageBox msg={message} onClose={dismissMessage} />

                {/* Main Content (Login/Register Form) */}
                {children}

                {/* Footer Navigation Links */}
                <div className="mt-8 pt-6 border-t border-gray-200 text-sm space-y-3">
                    {/* Link to Login */}
                    {title !== 'Sign In' && (
                        <p className="text-center text-gray-600">
                            Already have an account? 
                            <button 
                                onClick={() => setCurrentView('login')} 
                                className="font-medium text-indigo-600 hover:text-indigo-500 ml-1 transition-colors"
                            >
                                Sign In
                            </button>
                        </p>
                    )}

                    {/* Link to Customer/Seller Registration */}
                    {(title === 'Sign In' || title === 'Sign Up') && (
                        <p className="text-center text-gray-600">
                            Looking to join as a Seller? 
                            <button 
                                onClick={() => setCurrentView('seller-register')} 
                                className="font-medium text-purple-600 hover:text-purple-500 ml-1 transition-colors"
                            >
                                Register your Shop
                            </button>
                        </p>
                    )}

                    {/* Link to Forgot Password */}
                    {title === 'Sign In' && (
                        <p className="text-center">
                            <button 
                                onClick={() => setCurrentView('forget-password')} 
                                className="font-medium text-yellow-600 hover:text-yellow-500 transition-colors"
                            >
                                Forgot your password?
                            </button>
                        </p>
                    )}
                </div>
                
                {/* TTS Playback Control */}
                {audioUrl && (
                    <div className="mt-6 p-3 bg-indigo-50 rounded-xl flex items-center justify-between shadow-inner">
                        <p className="text-indigo-700 text-xs font-medium">Message read aloud</p>
                        <audio controls src={audioUrl} className="h-8"></audio>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AuthLayout;