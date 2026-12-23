

import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { getProfile, updateProfile } from "@/services/profileService";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";

export default function ProfileScreen() {
    const { user, signOut } = useAuth();

    const [displayName, setDisplayName] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        loadProfile();
    }, []);

    async function loadProfile() {
        try {
            const profile = await getProfile();
            setDisplayName(profile.displayName ?? "");
            getToken();
        } catch (error: any) {
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
        }
    }

    async function getToken() {
        try {
            const { data, error } = await supabase.auth.getSession();

            if (error) { 
                console.error("Heres the erorr: ", error);
            }
            else {
                console.log(data.session?.access_token);
            }
        } catch (error: any) {
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleSave() {
        if (!displayName.trim()) {
            Alert.alert("Missing name", "Please enter a display name.");
            return;
        }

        try {
            setSaving(true);

            const updatedProfile = await updateProfile(displayName.trim());
            console.log("Profile updated:", updatedProfile);
            setDisplayName(updatedProfile.displayName ?? "");

            Alert.alert("Success", "Your profile has been updated.");
        } catch (error: any) {
            console.log("Error updating profile: ", error);
            Alert.alert("Update failed", error.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleLogout() {
        try {
            setLoggingOut(true);
            await signOut();
            // The root navigation detects the signed-out state
            // and automatically redirects to Login.
        } catch (error: any) {
            Alert.alert("Logout failed", error.message);
        } finally {
            setLoggingOut(false);
        }
    }

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#303D35" />
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
        >
            <Text style={styles.title}>Your profile</Text>
            <Text style={styles.subtitle}>
                Your personal space.
            </Text>

            <View style={styles.card}>
                <Text style={styles.label}>Email address</Text>
                <Text style={styles.email}>{user?.email ?? "Unknown"}</Text>

                <View style={styles.divider} />

                <Text style={styles.label}>Display name</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter your name"
                    value={displayName}
                    onChangeText={setDisplayName}
                    autoCapitalize="words"
                    maxLength={50}
                />

                <Pressable
                    style={[styles.button, saving && styles.disabled]}
                    onPress={handleSave}
                    disabled={saving}
                >
                    {saving ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.buttonText}>Save changes</Text>
                    )}
                </Pressable>
            </View>

            <Pressable
                style={[styles.logoutButton, loggingOut && styles.disabled]}
                onPress={handleLogout}
                disabled={loggingOut}
            >
                {loggingOut ? (
                    <ActivityIndicator color="#A33A32" />
                ) : (
                    <Text style={styles.logoutText}>Log out</Text>
                )}
            </Pressable>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F6F2",
    },
    content: {
        padding: 24,
        paddingTop: 70,
        paddingBottom: 40,
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F7F6F2",
    },
    title: {
        fontSize: 32,
        fontWeight: "700",
        color: "#20201E",
    },
    subtitle: {
        fontSize: 16,
        color: "#77756F",
        marginTop: 8,
        marginBottom: 30,
    },
    card: {
        backgroundColor: "#FFFFFF",
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#E5E3DD",
    },
    label: {
        fontSize: 14,
        color: "#77756F",
        marginBottom: 8,
    },
    email: {
        fontSize: 16,
        color: "#20201E",
    },
    divider: {
        height: 1,
        backgroundColor: "#EAE8E2",
        marginVertical: 20,
    },
    input: {
        backgroundColor: "#F7F6F2",
        borderWidth: 1,
        borderColor: "#E5E3DD",
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        color: "#20201E",
    },
    button: {
        backgroundColor: "#303D35",
        padding: 16,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 18,
    },
    disabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "600",
    },
    logoutButton: {
        borderWidth: 1,
        borderColor: "#D9B8B4",
        padding: 16,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 28,
    },
    logoutText: {
        color: "#A33A32",
        fontSize: 16,
        fontWeight: "600",
    },
});
