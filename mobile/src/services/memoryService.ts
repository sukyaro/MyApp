
import API_BASE_URL from "@/config/api";
import { supabase } from "@/lib/supabase";


/// TYPES
export interface MemoryAttachment {
    id: string;
    memoryId: string;
    fileName: string;
    localUri: string;
    mediaType: string;
    fileSizeBytes: number | null;
    latitude: number | null;
    longitude: number | null;
    createdAtUtc: string;
}

export interface Memory {
    id: string;
    title: string;
    description: string | null;
    memoryDate: string;
    category: string | null;
    latitude: number | null;
    longitude: number | null;
    locationName: string | null;
    createdAtUtc: string;
    modifiedAtUtc: string;
    attachments: MemoryAttachment[];
}


export interface CreateMemory {
    title: string;
    description?: string | null;
    memoryDate: string;
    category?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    locationName?: string | null;
}

export interface UpdateMemory extends CreateMemory{}


export interface CreateMemoryAttachment {
    fileName: string;
    localUri: string;
    mediaType: string;
    fileSizeBytes?: number | null;
    latitude?: number | null;
    longitude?: number | null;
}


async function getAccessToken(): Promise<string> {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;

    const token = data.session?.access_token;

    if (!token) {
        throw new Error("You must be logged in!");
    }

    return token;
}


async function memoryRequest(endpoint: string, options: RequestInit = {}) {
    const token = await getAccessToken();
    console.log(token);

    const response = await fetch(`${API_BASE_URL}/memories${endpoint}`,
        {
            ...options,
            headers: {
                Authorization: `Bearer ${token}`,
                ...(options.body ? { "Content-Type": "application/json"} : {}),
                ...options.headers,
            },
        }
    );


    console.log(response);
    if (!response.ok) {
        const errorMessage = await response.text();
        console.log(errorMessage);
        throw new Error(errorMessage || `Failed to fetch the memory entry: ${response.status}`);
    }

    if (response.status === 204) {
        return null
    }

    const text = await response.text();
    
    try {
        return JSON.parse(text);
    } catch {
        return text as unknown;
    }
}


export async function getMemories(): Promise<Memory[]> {
    return memoryRequest("");
}

export async function getMemory(id: string): Promise<Memory> {
    return memoryRequest(`/${id}`);
}

export async function createMemory(memory: CreateMemory) : Promise<Memory> {
    return memoryRequest("", {
        method: "POST",
        body: JSON.stringify(memory),
    });
}

export async function updateMemory(memory: UpdateMemory, id: string) : Promise<Memory> {
    return memoryRequest(`/${id}`, {
        method: "PUT",
        body: JSON.stringify(memory),
    });
}

export async function deleteMemory(id: string) : Promise<void> {
    await memoryRequest(`/${id}`, {
        method: "DELETE",
    });
}

export async function addMemoryAttachment(memoryId: string, attachment: CreateMemoryAttachment) : Promise<MemoryAttachment> {
    return memoryRequest(`/${memoryId}/attachments`,  {
        method: "POST",
        body: JSON.stringify(attachment),
    });
}

export async function deleteMemoryAttachment(memoryId: string, attachmentId: string) : Promise<void> {
    await memoryRequest(`/${memoryId}/attachments/${attachmentId}`,  {
        method: "DELETE"
    });
}