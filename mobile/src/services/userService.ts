import API_BASE_URL from "../config/api";

export interface User {
    id: string;
    name: string;
    createdAt: string;
}

export interface CreateUserRequest {
    name: string;
}


export async function getUsers(): Promise<User[]> {
    const response = await fetch(`${API_BASE_URL}/users`);
    if (!response.ok) {
        throw new Error("Failed to fetch users");
    }
    return response.json();
}

export async function getUserByName(name: string): Promise<User | null> {
    const response = await fetch(`${API_BASE_URL}/users/name/${encodeURIComponent(name)}`);

    if (response.status === 404) {
        return null; // no such user
    }

    if (!response.ok) {
        throw new Error("Failed to fetch user by name");
    }

    return await response.json();
}


export async function createUser(request: CreateUserRequest) : Promise<User> {
    const response = await fetch(`${API_BASE_URL}/users`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
    });

    if (!response.ok) {
        throw new Error("Failed to create a user");
    }

    return response.json();
}