import React, { FC } from 'react';
import { useAuth } from '../src/utils/auth-utilities';
import Dashboard from './dashboard';
import LoginForm from './(auth)/login';
import RegisterForm from './(auth)/register';
import SellerRegisterForm from './(auth)/seller-register';
import ForgotPasswordForm from './(auth)/forget-password';

/**
 * AppNavigator handles the primary screen routing based on the global currentView state.
 */
const AppNavigator: FC = () => {
    const { authReady, currentView } = useAuth();

    if (!authReady) {
        // This is the loading state UI (the one you are currently seeing)
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 font-sans">
                 <div className="text-xl font-semibold text-indigo-600 animate-pulse p-8 rounded-xl shadow-lg bg-white">
                    <svg className="animate-spin h-8 w-8 text-indigo-500 mx-auto mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Loading Kazi App...
                 </div>
            </div>
        );
    }

    switch (currentView) {
        case 'dashboard':
            return <Dashboard />;
        case 'register':
            return <RegisterForm />;
        case 'seller-register':
            return <SellerRegisterForm />;
        case 'forget-password':
            return <ForgotPasswordForm />;
        case 'login':
        default:
            return <LoginForm />;
    }
};

export default AppNavigator;