import { User as FirebaseUser } from 'firebase/auth';

/**
 * Interface for the global message state
 */
export interface AppMessage {
    text: string;
    type: 'success' | 'error' | 'info';
    title: string;
}

/**
 * Interface for the Auth Context value
 */
export interface AuthContextType {
    user: FirebaseUser | null;
    authReady: boolean;
    currentView: 'login' | 'register' | 'seller-register' | 'forget-password' | 'dashboard';
    setCurrentView: (view: AuthContextType['currentView']) => void;
    message: AppMessage;
    setMessage: React.Dispatch<React.SetStateAction<AppMessage>>;
    audioUrl: string | null;
    appId: string;
    
    // Auth Handlers
    handleSignOut: () => Promise<void>;
    handleLogin: (email: string, password: string) => Promise<void>;
    handleRegister: (email: string, password: string, name: string) => Promise<void>;
    handleSellerRegister: (email: string, password: string, shopName: string, taxId: string) => Promise<void>;
    handlePasswordReset: (email: string) => Promise<void>;
    speakMessage: (text: string, voiceName?: string) => Promise<void>;
}