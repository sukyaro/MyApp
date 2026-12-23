import API_BASE_URL from "../config/api";
import { supabase } from "../lib/supabase";

export interface Profile {
    id: string;
    displayName: string | null;
    createdAtUtc: string;
    updatedAtUtc: string;
}

async function getAccessToken(): Promise<string> {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
        throw new Error(error.message);
    }

    const token = data.session?.access_token;

    if (!token) {
        throw new Error("You must be logged in.");
    }

    return token;
}


export async function getProfile(): Promise<Profile> {
    const token = await getAccessToken();

    const response = await fetch(`${API_BASE_URL}/profile`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch profile with the error ${response.status}`);
    }

    return await response.json();
}


export async function updateProfile(displayName: string): Promise<Profile> {
    const token = await getAccessToken();

    const response = await fetch(`${API_BASE_URL}/profile`, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify( { displayName } ),
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch profile with the error ${response.status}`);
    }

    return await response.json();
}