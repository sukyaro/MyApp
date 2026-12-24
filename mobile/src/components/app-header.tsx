
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";

export default function AppHeader() {
    const router = useRouter();
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.content}>
                <Text style={styles.appName}>Memma</Text>

                <Pressable
                    onPress={() => router.push("/tabs/profile")}
                    style={styles.profileButton}
                >
                    <SymbolView name="person.fill" size={22} tintColor="#303D35"/>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#F7F6F2",
        paddingHorizontal: 22,
    },
    content: {
        height: 48,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    appName: {
        fontSize: 22,
        fontWeight: "700",
        color: "#303D35",
        letterSpacing: -0.5,
    },
    profileButton: {
        width: 40,
        height: 40,
        alignItems: "center",
        justifyContent: "center",
    },
});
