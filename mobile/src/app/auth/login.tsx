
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
import { Link, router } from "expo-router";

import { signIn } from "@/services/authService";

export default function LoginScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleLogin() {
        if (!email.trim() || !password) {
            Alert.alert("Missing details", "Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            await signIn(email.trim(), password);

        } catch (error: any) {
            Alert.alert("Login failed", error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Welcome back.</Text>
                <Text style={styles.subtitle}>
                    Your memories are always worth revisiting.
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

                <Pressable
                    style={[styles.button, loading && styles.disabled]}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.buttonText}>Log in</Text>
                    )}
                </Pressable>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        Don't have an account?{" "}
                    </Text>
                    <Link href="/auth/signup" style={styles.link}>
                        Sign up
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
