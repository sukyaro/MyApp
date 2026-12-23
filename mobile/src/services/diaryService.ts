
import API_BASE_URL from "@/config/api";
import { supabase } from "@/lib/supabase";

export interface DiaryEntry {
    id: string;
    title: string;
    content: string;
    mood?: string | null;
    isDraft: boolean;
    createdAtUtc: string;
    updatedAtUtc: string;
}


export interface CreateDiaryEntry {
    title: string;
    content: string;
    mood?: string | null;
}


export interface UpdateDiaryEntry {
    title: string;
    content: string;
    mood?: string | null;
    isDraft: boolean;
}


async function getAccessToken(): Promise<string> {
    const {data, error} = await supabase.auth.getSession();
    if (error) throw error

    const token = data.session?.access_token;

    if (!token) {
        throw new Error("You must be logged in");
    }

    return token;
}

// 
async function diaryRequest<T>(
    endpoint: string,
    method: string = "GET",
    body?: object
): Promise<T> {
    const token = await getAccessToken();

    const response = await fetch(`${API_BASE_URL}/diary${endpoint}`,  {
        method,
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
    });
    

    if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(errorMessage || `Failed to fetch the diary entry: ${response.status}`);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    const text = await response.text();
    if (!text) {
        return undefined as T;
    }
    
    try {
        return JSON.parse(text) as T;
    } catch {
        return text as unknown as T;
    }
}

// Get All Diary Entries
export async function getDiaryEntries(): Promise<DiaryEntry[]> {
    return diaryRequest<DiaryEntry[]>("");
}


// Retrieve one diary entry (by id)
export async function getDiaryEntry(id: string): Promise<DiaryEntry> {
    return diaryRequest<DiaryEntry>(`/${id}`);
}


// Create a new diary entry
export async function createDiaryEntry(entry: CreateDiaryEntry): Promise<DiaryEntry> {
    return diaryRequest<DiaryEntry>("", "POST", entry);
}


// Update an existing diary entry
export async function updateDiaryEntry(id: string, entry: UpdateDiaryEntry): Promise<DiaryEntry> {
    return diaryRequest<DiaryEntry>(`/${id}`, "PUT", entry);
}


// Delete a diary entry
export async function deleteDiaryEntry(id: string): Promise<void> {
    return diaryRequest<void>(`/${id}`, "DELETE");
}
