
const getBaseUrl = () =>{
    if (typeof window !== 'undefined') {
        return process.env.NEXT_PUBLIC_API_URL;
    }

    return process.env.API_URL;
};

export class ApiRequestError extends Error {
    status: number | null;
    category: 'configuration' | 'network' | 'http';

    constructor(
        message: string,
        category: 'configuration' | 'network' | 'http',
        status: number | null = null,
    ) {
        super(message);
        this.name = 'ApiRequestError';
        this.category = category;
        this.status = status;
    }
}

export const apiClient = async (endpoint: string, options: RequestInit = {}) => {
    const baseUrl = getBaseUrl();
    if (!baseUrl) {
        throw new ApiRequestError('API base URL is not configured', 'configuration');
    }

    const url = `${baseUrl}${endpoint}`;
    console.log('[apiClient] request', {
        url,
        method: options.method ?? 'GET',
    });
    
    let response: Response;
    try {
        response = await fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
        });
    } catch {
        throw new ApiRequestError('API request could not be sent', 'network');
    }

    console.log('[apiClient] response', {
        url,
        status: response.status,
        ok: response.ok,
    });

    if (!response.ok){
        throw new ApiRequestError('API request returned an error', 'http', response.status);
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
};