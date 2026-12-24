
import { View, StyleSheet } from "react-native";
import { Stack, useSegments } from "expo-router";

import AppTabs from "@/components/app-tabs";
import AppHeader from "@/components/app-header";

export default function TabsLayout() {
    const segments = useSegments() as string[];

    const isDiarySubPage = segments.includes("new") ||
        segments.some(segment => segment === "[id]");

    return (
        <View style={styles.container}>
            {!isDiarySubPage && <AppHeader />}

            <View style={styles.navigation}>
                <AppTabs />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F6F2",
    },
    navigation: {
        flex: 1,
    },
});
