'use client'

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/src/utils/client';

export default function VerifyEmailPage() {
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const checkSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user.email_confirmed_at) {
                router.replace('/home');
            }
        };

        checkSession();

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                checkSession();
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);

        const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN' && session?.user.email_confirmed_at) {
                router.replace('/home');
            }
        });

        const interval = setInterval(checkSession, 3000);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            authListener.subscription.unsubscribe();
            clearInterval(interval);
        };
    }, [router, supabase]);

    const forceSessionCheck = async () => {
    const { data } = await supabase.auth.refreshSession();
    if (data.session?.user.email_confirmed_at) {
        router.replace('/home');
    } else {
        alert("We couldn't find your verified session yet. If you clicked the link on a different device, please go to the Login page instead.");
    }
    };
    

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
            <div className="max-w-md w-full space-y-8 text-center bg-white p-10 rounded-xl shadow-lg border border-gray-100">
                
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
                    <svg className="h-12 w-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                </div>

                <div className="space-y-4">
                    <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
                        Check your email
                    </h2>
                    <p className="text-lg text-gray-600 font-medium">
                        We sent a link to your email. You will be automatically redirected once confirmed.
                    </p>
                </div>

                <div className="pt-6 flex justify-center items-center space-x-2 text-sm text-gray-500">
                    <svg className="animate-spin h-5 w-5 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Waiting for confirmation...</span>
                </div>

                <div className="pt-8">
                    <button 
                        onClick={forceSessionCheck}
                        className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
                    >
                        I have clicked the link
                    </button>
                    
                    <div className="mt-4 text-sm text-gray-500">
                        Verified on your phone? <a href="/login" className="text-blue-600 hover:underline">Log in here</a>.
                    </div>
                </div>

            </div>
        </div>
    );
}