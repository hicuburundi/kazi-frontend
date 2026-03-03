import React, { useState, useEffect, useCallback, FC } from 'react';
import {
    getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged,
    createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signOut, Auth, User as FirebaseUser
} from 'firebase/auth';
import { initializeApp, FirebaseApp } from 'firebase/app';
import { getFirestore, doc, setDoc, setLogLevel, Firestore } from 'firebase/firestore';
import { AuthContext, base64ToArrayBuffer, pcmToWav, fetchWithRetry } from '../src/utils/auth-utilities';
import { initializeDataServices } from '../src/utils/data-utilities'; // <-- IMPORTED HERE
import { AppMessage, AuthContextType } from '../src/utils/auth-types';
import AppNavigator from './AppNavigator';

// Set Firebase log level to Debug for visibility
setLogLevel('debug');

// --- Global Configuration ---
declare const __app_id: string | undefined;
declare const __firebase_config: string | undefined;
declare const __initial_auth_token: string | null | undefined;

const appId = typeof __app_id !== 'undefined' ? __app_id : 'kazi-default-app-id';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

const TTS_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=`;
const API_KEY = ""; // Canvas provides this dynamically


// --- Auth Provider Component ---
const AuthProvider: FC<{ children: React.ReactNode }> = ({ children }) => {
    const [authReady, setAuthReady] = useState<boolean>(false);
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [db, setDb] = useState<Firestore | null>(null);
    const [auth, setAuth] = useState<Auth | null>(null);
    const [currentView, setCurrentView] = useState<AuthContextType['currentView']>('login'); 
    const [message, setMessage] = useState<AppMessage>({ text: '', type: 'info', title: '' });
    const [audioUrl, setAudioUrl] = useState<string | null>(null);

    // --- TTS Function (omitted for brevity, assume it's the same) ---
    const speakMessage = useCallback<AuthContextType['speakMessage']>(async (text, voiceName = "Kore") => {
        if (!text) return;
        setAudioUrl(null); 

        const payload = {
            contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
            generationConfig: {
                responseModalities: ["AUDIO"],
                speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName } }
                }
            },
            model: "gemini-2.5-flash-preview-tts"
        };

        try {
            const response = await fetchWithRetry(TTS_API_URL + API_KEY, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const result = await response.json();
            const part = result?.candidates?.[0]?.content?.parts?.[0];
            const audioData = part?.inlineData?.data;
            const mimeType = part?.inlineData?.mimeType;

            if (audioData && mimeType && mimeType.startsWith("audio/L16;")) {
                const match = mimeType.match(/rate=(\d+)/);
                const sampleRate = match ? parseInt(match[1], 10) : 16000;

                const pcmData = base64ToArrayBuffer(audioData);
                const pcm16 = new Int16Array(pcmData);
                const wavBlob = pcmToWav(pcm16, sampleRate);
                const url = URL.createObjectURL(wavBlob);
                setAudioUrl(url);
                new Audio(url).play();
            } else {
                console.error("TTS Response missing audio data or unexpected mimeType:", mimeType, result);
                setMessage({ text: 'Error generating audio. Check console.', type: 'error', title: 'Audio Error' });
            }
        } catch (error) {
            console.error("Error generating TTS audio:", error);
            setMessage({ text: 'API error during audio generation.', type: 'error', title: 'API Error' });
        }
    }, []);

    // --- Firebase Initialization and Authentication ---
    useEffect(() => {
        if (Object.keys(firebaseConfig).length === 0) {
            setMessage({ text: 'Firebase configuration is missing. Cannot initialize app.', type: 'error', title: 'Setup Error' });
            setAuthReady(true); // Allow UI to load the error message
            return;
        }

        try {
            const app: FirebaseApp = initializeApp(firebaseConfig);
            const firestoreDb: Firestore = getFirestore(app);
            const firebaseAuth: Auth = getAuth(app);
            
            // Initialize data services with the established instances
            initializeDataServices(firestoreDb, firebaseAuth); // <-- INITIALIZED HERE

            setDb(firestoreDb);
            setAuth(firebaseAuth);

            const authenticate = async () => {
                try {
                    if (initialAuthToken) {
                        await signInWithCustomToken(firebaseAuth, initialAuthToken);
                        console.log("Signed in with Custom Token.");
                    } else {
                        await signInAnonymously(firebaseAuth);
                        console.log("Signed in Anonymously.");
                    }
                } catch (error: any) {
                    console.error("Initial Authentication failed:", error);
                    // Do not set message here; onAuthStateChanged handles final state
                }
            };
            authenticate();

            const unsubscribe = onAuthStateChanged(firebaseAuth, (currentUser) => {
                setUser(currentUser);
                
                // Set authReady to true only after the first auth state check completes
                setAuthReady(true); 

                if (currentUser && currentUser.email) {
                    // User is signed in with email/password
                    setCurrentView('dashboard');
                } else if (!currentUser || !currentUser.email) {
                    // User is anonymous or logged out (after sign out)
                    setCurrentView('login');
                }
            });

            return () => unsubscribe();
        } catch (e) {
            console.error("Error initializing Firebase:", e);
            setMessage({ text: 'Firebase initialization failed. Check your configuration.', type: 'error', title: 'Init Error' });
            setAuthReady(true);
        }
    }, []);

    // --- Firestore Handlers (Same as before) ---
    const saveCustomerProfile = async (uid: string, data: { email: string, displayName: string }) => {
        if (!db) throw new Error("Firestore not initialized.");
        const userDocRef = doc(db, `artifacts/${appId}/users/${uid}/kazi_users`, uid);
        await setDoc(userDocRef, {
            uid, role: 'customer', ...data, createdAt: new Date().toISOString(), isVerified: true // Added isVerified
        });
    };

    const saveSellerProfile = async (uid: string, data: { email: string, shopName: string, taxId: string }) => {
        if (!db) throw new Error("Firestore not initialized.");
        // Seller profiles are stored in a public collection
        const sellerDocRef = doc(db, `artifacts/${appId}/public/data/kazi_sellers`, uid);
        await setDoc(sellerDocRef, {
            uid, role: 'seller', ...data, createdAt: new Date().toISOString(), isVerified: false
        });
    };

    // --- Auth Action Handlers (Same as before) ---

    const handleSignOut: AuthContextType['handleSignOut'] = async () => {
        if (!auth) return;
        try {
            await signOut(auth);
            // onAuthStateChanged handles setting user/view after sign out
            setMessage({ text: 'You have been successfully signed out.', type: 'info', title: 'Sign Out' });
            speakMessage("You have been successfully signed out.");
        } catch (e: any) {
            setMessage({ text: `Sign out failed: ${e.message}`, type: 'error', title: 'Sign Out Error' });
        }
    };

    const handleLogin: AuthContextType['handleLogin'] = async (email, password) => {
        if (!authReady || !auth) return;
        setMessage({ text: 'Logging in...', type: 'info', title: 'Action in Progress' });
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            setMessage({ text: `Welcome back, ${userCredential.user.email}!`, type: 'success', title: 'Login Successful' });
            speakMessage(`Welcome back, ${userCredential.user.email}!`);
        } catch (error: any) {
            setMessage({ text: `Login failed: ${error.message}`, type: 'error', title: 'Login Error' });
            speakMessage(`Login failed. Please check your email and password.`);
        }
    };

    const handleRegister: AuthContextType['handleRegister'] = async (email, password, name) => {
        if (!authReady || !auth || !db) return;
        setMessage({ text: 'Creating customer account...', type: 'info', title: 'Action in Progress' });
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const uid = userCredential.user.uid;
            await saveCustomerProfile(uid, { email, displayName: name });

            setMessage({ text: `Customer account created and logged in! Welcome, ${name}.`, type: 'success', title: 'Registration Successful' });
            speakMessage(`Customer account created and logged in. Welcome, ${name}.`);
        } catch (error: any) {
            setMessage({ text: `Registration failed: ${error.message}`, type: 'error', title: 'Registration Error' });
            speakMessage(`Registration failed. ${error.message.substring(0, 50)}`);
        }
    };

    const handleSellerRegister: AuthContextType['handleSellerRegister'] = async (email, password, shopName, taxId) => {
        if (!authReady || !auth || !db) return;
        setMessage({ text: 'Creating seller account...', type: 'info', title: 'Action in Progress' });
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const uid = userCredential.user.uid;
            await saveSellerProfile(uid, { email, shopName, taxId });

            setMessage({ text: `Seller account created and logged in! Shop: ${shopName}.`, type: 'success', title: 'Seller Registration Successful' });
            speakMessage(`Seller account created and logged in! Shop: ${shopName}.`);
        } catch (error: any) {
            setMessage({ text: `Seller Registration failed: ${error.message}`, type: 'error', title: 'Seller Registration Error' });
            speakMessage(`Seller Registration failed. ${error.message.substring(0, 50)}`);
        }
    };

    const handlePasswordReset: AuthContextType['handlePasswordReset'] = async (email) => {
        if (!authReady || !auth) return;
        setMessage({ text: 'Sending password reset link...', type: 'info', title: 'Action in Progress' });
        try {
            await sendPasswordResetEmail(auth, email);
            setMessage({ text: `Password reset email sent to ${email}. Check your inbox.`, type: 'success', title: 'Reset Sent' });
            speakMessage(`Password reset email sent. Please check your inbox for instructions.`);
            setCurrentView('login');
        } catch (error: any) {
            setMessage({ text: `Reset failed: ${error.message}`, type: 'error', title: 'Reset Error' });
            speakMessage(`Password reset failed. Please ensure the email address is correct.`);
        }
    };

    const contextValue: AuthContextType = {
        user, authReady, currentView, setCurrentView, message, setMessage, audioUrl, appId,
        handleSignOut, handleLogin, handleRegister, handleSellerRegister, handlePasswordReset, speakMessage,
    };

    // The context is guaranteed to be non-null here, so we cast to AuthContextType
    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};


// --- Main Application Component (Exports Default) ---
const App: FC = () => {
    return (
        <AuthProvider>
            <AppNavigator />
        </AuthProvider>
    );
};

export default App;