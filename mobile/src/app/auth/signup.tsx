
import { useState } from "react";
import {
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from "react-native";
import { Link } from "expo-router";

import { signUp } from "@/services/authService";

export default function RegisterScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleRegister() {
        if (!email.trim() || !password || !confirmPassword) {
            Alert.alert("Missing details", "Please complete all fields.");
            return;
        }

        if (password.length < 8) {
            Alert.alert(
                "Weak password",
                "Your password must contain at least 8 characters."
            );
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert("Password mismatch", "Your passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const data = await signUp(email.trim(), password);

            if (data.session) {
                Alert.alert("Welcome!", "Your account has been created.");
            } else {
                Alert.alert(
                    "Account created",
                    "Please check your email to confirm your account before logging in."
                );
            }
        } catch (error: any) {
            Alert.alert("Registration failed", error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Start your journey.</Text>
                <Text style={styles.subtitle}>
                    Create a space for your memories, thoughts and achievements.
                </Text>

                <TextInput
                    style={styles.input}
                    placeholder="Email address"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    autoCapitalize="none"
                />

                <TextInput
                    style={styles.input}
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    autoCapitalize="none"
                />

                <Pressable
                    style={[styles.button, loading && styles.disabled]}
                    onPress={handleRegister}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.buttonText}>Create account</Text>
                    )}
                </Pressable>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        Already have an account?{" "}
                    </Text>
                    <Link href="/auth/login" style={styles.link}>
                        Log in
                    </Link>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F6F2",
        justifyContent: "center",
        padding: 24,
    },
    content: {
        width: "100%",
        maxWidth: 420,
        alignSelf: "center",
    },
    title: {
        fontSize: 34,
        fontWeight: "700",
        color: "#20201E",
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: "#77756F",
        marginBottom: 36,
        lineHeight: 24,
    },
    input: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E5E3DD",
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        marginBottom: 16,
        color: "#20201E",
    },
    button: {
        backgroundColor: "#303D35",
        padding: 17,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 8,
    },
    disabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "600",
    },
    footer: {
        flexDirection: "row",
        justifyContent: "center",
        marginTop: 28,
    },
    footerText: {
        color: "#77756F",
        fontSize: 15,
    },
    link: {
        color: "#303D35",
        fontWeight: "700",
        fontSize: 15,
    },
});
