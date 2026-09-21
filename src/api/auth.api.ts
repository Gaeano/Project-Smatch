import { apiClient } from "./client";


export const WriteUserToTable = async (
    firstName: string,
    lastName: string,
    accessToken: string,
) => {
    const endpoint = 'api/auth/register-qm';

    return await apiClient(endpoint, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
            FirstName: firstName,
            LastName: lastName
        }),
    });
};