
import {
    createContext, 
    useContext,
    useEffect,
    useState,
    ReactNode,
} from "react";

import { Session, User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

interface AuthContextType {
    session: Session | null;
    user: User | null;
    loading: boolean;
    signOut: () => Promise<void>;
}

interface AuthProviderProps {
    children: ReactNode;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);


export function AuthProvider({ children } : AuthProviderProps) {
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

        const { data: { subscription }, } = supabase.auth.onAuthStateChange((event, session) => {
            if (mounted) {
                setSession(session);
                setLoading(false);
            }
        });

        supabase.auth.getSession().then(( { data, error }) => {
            if (!mounted) return;

            if (error) {
                console.error("Failed to retreive the session: ", error);
            }

            setSession(data.session);
            setLoading(false);
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);

    async function signOut() {
        const { error } = await supabase.auth.signOut();

        if (error) {
            throw error;
        }
    }

    return (
        <AuthContext.Provider value={{ session, user: session?.user ?? null, loading, signOut: signOut }}>
            { children}
        </AuthContext.Provider>
    )
}


export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within the AuthProvider");
    }

    return context;
}
