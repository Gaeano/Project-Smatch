import { createClient } from "@/src/utils/server";
import { EmailOtpType } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { WriteUserToTable } from "@/src/api/auth.api";
import { ApiRequestError } from "@/src/api/client";

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const tokenHash = searchParams.get('token_hash');
    const type = searchParams.get('type') as EmailOtpType | null;
    const requestedNext = searchParams.get('next');
    const next = requestedNext?.startsWith('/') && !requestedNext.startsWith('//')
        ? requestedNext
        : '/home';

    console.log('[auth/confirm] request received', {
        hasCode: Boolean(code),
        hasTokenHash: Boolean(tokenHash),
        type: type ?? null,
        next,
    });

    const supabase = await createClient();
    let result;
    let confirmationException: string | null = null;

    try {
        result = code
            ? await supabase.auth.exchangeCodeForSession(code)
            : tokenHash && type
                ? await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
                : null;
    } catch (error) {
        confirmationException = error instanceof Error ? error.message : 'Unknown error';
    }

    if (confirmationException || !result || result.error || !result.data.user || !result.data.session) {
        console.error('[auth/confirm] Supabase confirmation failed', {
            reason: confirmationException ?? result?.error?.message ?? 'Missing confirmation parameters',
            hasUser: Boolean(result?.data.user),
            hasSession: Boolean(result?.data.session),
        });
        return NextResponse.redirect(new URL('/error?message=invalid-token', request.url));
    }

    const { user, session } = result.data;
    const { first_name, last_name } = user.user_metadata;
    console.log('[auth/confirm] Supabase confirmation succeeded', {
        userIdSuffix: user.id.slice(-6),
        hasFirstName: Boolean(first_name),
        hasLastName: Boolean(last_name),
    });

    let backendError: unknown = null;
    try {
        await WriteUserToTable(first_name, last_name, session.access_token);
        console.log('[auth/confirm] backend call completed');
    } catch (err) {
        backendError = err;
    }

    if (backendError) {
        const errorCategory = backendError instanceof ApiRequestError
            ? backendError.category
            : 'unknown';
        const statusCode = backendError instanceof ApiRequestError
            ? backendError.status
            : null;
        console.error('[auth/confirm] backend call failed', {
            category: errorCategory,
            statusCode,
        });
        return NextResponse.redirect(new URL('/error?message=sync-failed', request.url));
    }

    console.log('[auth/confirm] redirecting', { target: next });
    return NextResponse.redirect(new URL(next, request.url));
}