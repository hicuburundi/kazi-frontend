import { 
    getFirestore, doc, onSnapshot, Firestore, 
    collection, query, where, getDocs, Query, DocumentData, 
    getDoc, setDoc, updateDoc
} from 'firebase/firestore';
import { useAuth } from './auth-utilities';
import { useEffect, useState } from 'react';
import { Auth, getAuth } from 'firebase/auth';

// Define the shape of a generic Kazi User profile
export interface KaziUserProfile {
    uid: string;
    email: string;
    role: 'customer' | 'seller';
    displayName?: string;
    shopName?: string;
    taxId?: string;
    isVerified: boolean;
    createdAt: string;
}

// Define the shape of a Task (Kazi)
export interface KaziTask {
    id: string;
    title: string;
    description: string;
    status: 'open' | 'assigned' | 'complete';
    postedBy: string; // user ID
    assignedTo?: string; // seller ID
    budget: number;
    createdAt: number;
}

// Global variables should be initialized in _layout.tsx, we rely on existing initialisation
// Define the Firebase instances (must be initialized elsewhere, e.g., in _layout.tsx)
let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;

// Initialize Firestore and Auth instances
// This is called once during the app's initial setup in _layout.tsx
export const initializeDataServices = (db: Firestore, auth: Auth) => {
    dbInstance = db;
    authInstance = auth;
};

// --- Firestore Hooks for Real-Time Data Fetching ---

/**
 * Hook to fetch the current user's profile (customer or seller) in real-time.
 * It checks both private (customer) and public (seller) collections.
 */
export const useKaziProfile = () => {
    const { user, authReady, appId, setMessage } = useAuth();
    const [profile, setProfile] = useState<KaziUserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!dbInstance || !authReady || !user) {
            setProfile(null);
            setIsLoading(false);
            return;
        }

        const userId = user.uid;

        // 1. Try fetching from the private customer collection
        const customerDocRef = doc(dbInstance, `artifacts/${appId}/users/${userId}/kazi_users`, userId);
        
        // 2. Try fetching from the public seller collection
        const sellerDocRef = doc(dbInstance, `artifacts/${appId}/public/data/kazi_sellers`, userId);

        let unsubscribeCustomer: (() => void) | undefined;
        let unsubscribeSeller: (() => void) | undefined;
        let isProfileFound = false;

        // Check Customer Profile
        unsubscribeCustomer = onSnapshot(customerDocRef, (docSnap) => {
            if (docSnap.exists() && !isProfileFound) {
                const data = docSnap.data() as Omit<KaziUserProfile, 'isVerified'>;
                setProfile({ ...data, isVerified: true }); // Customers are considered verified
                isProfileFound = true;
                setIsLoading(false);
                if (unsubscribeSeller) unsubscribeSeller(); // Stop listening to the other collection
            } else if (!isProfileFound) {
                // If customer not found, start listening for seller profile
                unsubscribeSeller = onSnapshot(sellerDocRef, (docSnap) => {
                    if (docSnap.exists()) {
                        setProfile(docSnap.data() as KaziUserProfile);
                        isProfileFound = true;
                        setIsLoading(false);
                    } else if (!isProfileFound) {
                        // If neither found, maybe the anonymous user is not registered yet
                        setProfile(null);
                        setIsLoading(false);
                    }
                }, (error) => {
                    console.error("Error fetching seller profile:", error);
                    setIsLoading(false);
                    setMessage({ text: 'Error fetching seller profile.', type: 'error', title: 'Data Error' });
                });
            }
        }, (error) => {
            console.error("Error fetching customer profile:", error);
            // Fall through to check seller profile if customer check fails
            if (!isProfileFound) {
                 unsubscribeSeller = onSnapshot(sellerDocRef, (docSnap) => {
                    if (docSnap.exists()) {
                        setProfile(docSnap.data() as KaziUserProfile);
                        isProfileFound = true;
                        setIsLoading(false);
                    } else if (!isProfileFound) {
                        setProfile(null);
                        setIsLoading(false);
                    }
                }, (error) => {
                    console.error("Error fetching seller profile:", error);
                    setIsLoading(false);
                    setMessage({ text: 'Error fetching seller profile.', type: 'error', title: 'Data Error' });
                });
            }
        });

        return () => {
            if (unsubscribeCustomer) unsubscribeCustomer();
            if (unsubscribeSeller) unsubscribeSeller();
        };
    }, [user, authReady, appId]);

    return { profile, isLoading };
};

/**
 * Hook to fetch all Kazi tasks/gigs, sorted by creation date (handled client-side).
 */
export const useKaziTasks = () => {
    const { authReady, appId, setMessage } = useAuth();
    const [tasks, setTasks] = useState<KaziTask[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!dbInstance || !authReady) {
            setTasks([]);
            setIsLoading(false);
            return;
        }

        const tasksCollectionRef = collection(dbInstance, `artifacts/${appId}/public/data/kazi_tasks`);
        // Note: Firestore query is simple, sorting is done client-side to avoid index issues
        const q = tasksCollectionRef; 

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedTasks: KaziTask[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data() as Omit<KaziTask, 'id'>;
                fetchedTasks.push({ id: doc.id, ...data });
            });

            // Sort tasks by creation date descending
            fetchedTasks.sort((a, b) => b.createdAt - a.createdAt); 

            setTasks(fetchedTasks);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching tasks:", error);
            setIsLoading(false);
            setMessage({ text: 'Error fetching public task list.', type: 'error', title: 'Data Error' });
        });

        return () => unsubscribe();
    }, [authReady, appId]);

    return { tasks, isLoading };
};

// --- Data Action Handlers ---

/**
 * Creates a new task/gig document in the public collection.
 */
export const createTask = async (
    title: string, 
    description: string, 
    budget: number, 
    userId: string, 
    appId: string
): Promise<boolean> => {
    if (!dbInstance) throw new Error("Firestore not initialized.");

    const taskData: Omit<KaziTask, 'id'> = {
        title,
        description,
        status: 'open',
        postedBy: userId,
        budget,
        createdAt: Date.now(),
    };

    try {
        const tasksCollectionRef = collection(dbInstance, `artifacts/${appId}/public/data/kazi_tasks`);
        await setDoc(doc(tasksCollectionRef), taskData); // Generate a new ID automatically
        return true;
    } catch (error) {
        console.error("Error creating task:", error);
        return false;
    }
};

/**
 * Placeholder for updating a task (e.g., assigning a seller, changing status).
 */
export const updateTaskStatus = async (
    taskId: string, 
    newStatus: KaziTask['status'], 
    appId: string, 
    assignedTo?: string
): Promise<boolean> => {
    if (!dbInstance) throw new Error("Firestore not initialized.");

    const taskDocRef = doc(dbInstance, `artifacts/${appId}/public/data/kazi_tasks`, taskId);
    
    const updateData: Partial<KaziTask> = { status: newStatus };
    if (assignedTo) {
        updateData.assignedTo = assignedTo;
    }

    try {
        await updateDoc(taskDocRef, updateData);
        return true;
    } catch (error) {
        console.error("Error updating task status:", error);
        return false;
    }
};