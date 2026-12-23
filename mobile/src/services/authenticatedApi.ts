import API_BASE_URL from "../config/api";
import { supabase } from "../lib/supabase";

export async function getAuthTest() {
    const { data, error} = await supabase.auth.getSession();
    console.log(data.session?.access_token);

    if (error) {
        throw new Error(error.message);
    }

    const session = data.session;

    if (!session) {
        throw new Error("No active session found");
    }

    const response = await fetch(`${API_BASE_URL}/authtest`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${session.access_token}`
        },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch the test with the error ${response.status}");
    }

    return await response.json();
}