import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken, decode } from 'next-auth/jwt';
import type { SessionUser } from './lib/core/entity/auth-models';
import { getServerEnv } from './lib/infrastructure/config/env.server';

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api/auth (NextAuth routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - auth/* (auth pages)
         */
        '/((?!api/auth|_next/static|_next/image|.*\\.png$|.*\\.jpg$|favicon.ico|auth/.*).*)',
    ],
};

function reLogin(request: NextRequest, publicHost: string) {
    // Redirect to the login page with ?expired=true and delete the session
    // cookie in the same response.  Routing through GET /api/auth/signout does
    // NOT clear the cookie (only a POST does), so the login page would still
    // see an active session — causing the "Already authenticated" loop.
    const loginPage = new URL(`/auth/login?expired=true&callbackUrl=${encodeURIComponent(request.nextUrl.pathname)}`, publicHost);
    const response = NextResponse.redirect(loginPage);
    // JWT strategy has no server-side session; deleting the cookie is sufficient.
    response.cookies.delete(getSessionCookieName());
    return response;
}

function initiateLogin(request: NextRequest, publicHost: string) {
    const loginPage = new URL(`/auth/login?callbackUrl=${encodeURIComponent(request.nextUrl.pathname)}`, publicHost);
    return NextResponse.redirect(loginPage);
}

/**
 * Validate that a Rucio token is not expired
 */
function isTokenExpired(user: SessionUser): boolean {
    const expirationTime = new Date(user.rucioAuthTokenExpires).getTime();
    const currentTime = new Date().getTime();
    return currentTime >= expirationTime;
}

/**
 * Determine if we should use secure cookies based on NEXTAUTH_URL
 */
function shouldUseSecureCookies(): boolean {
    const nextAuthUrl = getServerEnv().NEXTAUTH_URL;
    return nextAuthUrl?.startsWith('https://') ?? false;
}

/**
 * Get the appropriate cookie name based on secure cookie setting
 */
function getSessionCookieName(): string {
    return shouldUseSecureCookies() ? '__Secure-authjs.session-token' : 'authjs.session-token';
}

export async function proxy(request: NextRequest) {
    try {
        const env = getServerEnv();
        const publicHost = env.NEXT_PUBLIC_WEBUI_HOST || `${request.nextUrl.protocol}//${request.nextUrl.host}`;
        const cookieName = getSessionCookieName();
        const secret = env.NEXTAUTH_SECRET;

        // Try getToken with explicit parameters
        const token = await getToken({
            req: request,
            secret: secret,
            secureCookie: shouldUseSecureCookies(),
            cookieName: cookieName,
            salt: cookieName,
        });

        console.log('[Proxy] getToken result:', {
            hasToken: !!token,
            hasUser: !!token?.user,
            cookieName,
            useSecure: shouldUseSecureCookies(),
        });

        // If getToken failed, try manual decode to see the error
        if (!token) {
            const cookieValue = request.cookies.get(cookieName)?.value;
            console.log('[Proxy] Cookie check:', {
                cookieName,
                hasCookie: !!cookieValue,
                cookieLength: cookieValue?.length,
            });

            if (cookieValue) {
                try {
                    const decoded = await decode({
                        token: cookieValue,
                        secret: secret!,
                        salt: cookieName,
                    });
                    console.log('[Proxy] Manual decode result:', {
                        success: !!decoded,
                        hasUser: !!decoded?.user,
                    });
                } catch (decodeError) {
                    console.error('[Proxy] Manual decode error:', decodeError);
                }
            }
        }

        // Check if token exists
        if (!token || !token.user) {
            return initiateLogin(request, publicHost);
        }

        const user = token.user as SessionUser;

        // Check if user is logged in and has a Rucio auth token
        if (!user.isLoggedIn || !user.rucioAuthToken) {
            return reLogin(request, publicHost);
        }

        // Check if rucio token is valid
        if (isTokenExpired(user)) {
            return reLogin(request, publicHost);
        }

        // All checks have passed, allow the request
        return NextResponse.next();
    } catch (error) {
        console.error('Proxy error:', error);
        return new Response('Internal Server Error. Could not authenticate or redirect to login page', { status: 500 });
    }
}
