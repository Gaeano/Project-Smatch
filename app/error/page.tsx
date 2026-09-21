import Link from 'next/link';

type ErrorPageProps = {
    searchParams: Promise<{ message?: string }>;
};

const messages: Record<string, string> = {
    'invalid-token': 'This confirmation link is invalid or has already been used. Request a new confirmation email and open it once.',
    'sync-failed': 'Your email was confirmed, but we could not finish setting up your account. Please sign in and try again.',
};

export default async function ErrorPage({ searchParams }: ErrorPageProps) {
    const { message } = await searchParams;

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
            <section className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <h1 className="text-2xl font-bold text-gray-900">Something went wrong</h1>
                <p className="mt-4 text-gray-600">
                    {messages[message ?? ''] ?? 'We could not complete that request. Please try again.'}
                </p>
                <Link className="mt-6 inline-block rounded-md bg-blue-600 px-4 py-2 font-semibold text-white" href="/login">
                    Go to sign in
                </Link>
            </section>
        </main>
    );
}