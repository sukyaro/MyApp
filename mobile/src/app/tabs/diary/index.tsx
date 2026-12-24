
import { useSafeAreaFrame } from "react-native-safe-area-context";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { useCallback, useState } from "react";
import { View, 
         Text, 
         StyleSheet,
         ActivityIndicator,
         FlatList, 
         Pressable,
         RefreshControl,
         Alert } 
        from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { DiaryEntry, getDiaryEntries, deleteDiaryEntry } from "@/services/diaryService";


export default function DiaryPage() {
    const insets = useSafeAreaFrame();
    const router = useRouter();
    const [entries, setEntries] = useState<DiaryEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadEntries = useCallback(async () => {
        try {
            setError(null);
            const data = await getDiaryEntries();
            setEntries(data);
        }
        catch (error) {
            setError(error instanceof Error ? error.message : "An unknown error has occured");
        }
        finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(useCallback(() => {
        loadEntries();
    }, [loadEntries]));

    const drafts = entries.filter(entry => entry.isDraft);
    const completeEntries = entries.filter(entry => !entry.isDraft);

    
    
    function formatDate(date: string) {
        return new Date(date).toLocaleDateString("en-GB",  {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }



    function renderEntry({ item }: { item: DiaryEntry }) {
        return (
            <Swipeable
                overshootRight={false}
                friction={2}
                rightThreshold={40}
                renderRightActions={() => (
                    <Pressable
                        style={styles.deleteAction}
                        onPress={() => handleDeleteEntry(item.id)}
                    >
                        <Text style={styles.deleteActionText}>
                            Delete
                        </Text>
                    </Pressable>
                )}
            >
                <Pressable
                    style={styles.entryCard}
                    onPress={() => {
                        router.push({
                            pathname: "/tabs/diary/[id]",
                            params: { id: item.id },
                        });
                    }}
                >
                    <View style={styles.entryHeader}>
                        <Text style={styles.entryTitle} numberOfLines={1}>
                            {item.title.trim() || "Untitled entry"}
                        </Text>

                        {item.isDraft && (
                            <Text style={styles.draftBadge}>DRAFT</Text>
                        )}
                    </View>

                    <Text style={styles.entryPreview} numberOfLines={2}>
                        {item.content || "No content yet..."}
                    </Text>

                    <View style={styles.entryFooter}>
                        <Text style={styles.entryDate}>
                            {formatDate(item.updatedAtUtc)}
                        </Text>

                        {item.mood && (
                            <Text style={styles.entryMood}>
                                {item.mood}
                            </Text>
                        )}
                    </View>
                </Pressable>
            </Swipeable>
        );
    }



    function renderSection(title: string, data: DiaryEntry[]) {
        if (data.length === 0) {
            return null;
        }

        return (
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                    {title} {data.length}
                </Text>

                {data.map(entry => (
                    <View key={entry.id}>
                        {renderEntry({ item: entry})}
                    </View>
                ))}
            </View>
        );
    }

    async function handleDeleteEntry(id: string) {
        Alert.alert(
            "Delete Diary Entry?",
            "Are you sure you want to delete this entry?",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await deleteDiaryEntry(id);

                            setEntries(current => current.filter(entry => entry.id !== id));
                            Alert.alert("Entry Deleted", "Your diary entry was removed successfully");
                        }
                        catch (error) {
                            Alert.alert(
                                "Deletion Failed",
                                error instanceof Error ? error.message : "Could not delete diary entry"
                            );
                        }
                    }
                }
            ]
        )
    }

    if (loading) {
        return (
            <View style={styles.centre}>
                <ActivityIndicator size="large" color="#526B58"/>
            </View>
        )
    }

    return (
        <View style={styles.container}>
            <FlatList<DiaryEntry>
                data={[]}
                renderItem={() => null}
                keyExtractor={item => item.id}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => {
                            setRefreshing(true);
                            loadEntries();
                        }}
                    />
                }
                ListHeaderComponent={
                    <View>
                        <Text style={styles.heading}>My Diary</Text>

                        <Text style={styles.subtitle}>This is the place for your thoughts, memories and little moments.</Text>

                        {error && (
                            <Text style={styles.error}>{error}</Text>
                        )}

                        {renderSection("Drafts", drafts)}
                        {renderSection("Your Entries", completeEntries)}

                        {entries.length === 0 && !error && (
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyTitle}>
                                    Your Story Starts Here.
                                </Text>

                                <Text style={styles.emptyText}>
                                    Write about your day, capture a thought or reflect on a moment.
                                </Text>
                            </View>
                        )}
                    </View>
                }
            />
    
            <Pressable
                style={[styles.addButton, { marginBottom: insets.y + 100}]}
                onPress={() => router.push("/tabs/diary/new")}
            >
                <Text style={styles.addButtonText}>+ New Entry</Text>
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F6F2",
        paddingHorizontal: 22,
    },
    centre: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F7F6F2",
    },
    heading: {
        fontSize: 30,
        fontWeight: "700",
        color: "#303D35",
        marginTop: 10,
    },
    subtitle: {
        fontSize: 15,
        color: "#858A82",
        marginTop: 8,
        marginBottom: 28,
        lineHeight: 22,
    },
    section: {
        marginBottom: 28,
    },
    sectionTitle: {
        fontSize: 19,
        fontWeight: "700",
        color: "#303D35",
        marginBottom: 14,
    },
    entryCard: {
        backgroundColor: "#FFFFFF",
        padding: 17,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#EAEAE4",
    },
    entryHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
    },
    entryTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#303D35",
        flex: 1,
    },
    draftBadge: {
        fontSize: 10,
        fontWeight: "700",
        color: "#9A7946",
        backgroundColor: "#F5EBD9",
        paddingHorizontal: 9,
        paddingVertical: 5,
        borderRadius: 8,
    },
    entryPreview: {
        fontSize: 14,
        color: "#858A82",
        marginTop: 9,
        lineHeight: 20,
    },
    entryFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 13,
    },
    entryDate: {
        fontSize: 12,
        color: "#A0A39C",
    },
    entryMood: {
        fontSize: 12,
        color: "#526B58",
        fontWeight: "600",
    },
    emptyState: {
        alignItems: "center",
        marginTop: 80,
        paddingHorizontal: 20,
    },
    emptyTitle: {
        fontSize: 21,
        fontWeight: "700",
        color: "#303D35",
        textAlign: "center",
    },
    emptyText: {
        fontSize: 14,
        color: "#858A82",
        textAlign: "center",
        lineHeight: 22,
        marginTop: 10,
    },
    error: {
        color: "#B04444",
        marginBottom: 20,
    },
    addButton: {
        backgroundColor: "#526B58",
        paddingVertical: 17,
        borderRadius: 16,
        alignItems: "center",
    },
    addButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
    deleteAction: {
        backgroundColor: "#D9534F",
        justifyContent: "center",
        alignItems: "center",
        width: 85,
        borderRadius: 16,
        marginBottom: 12,
        marginLeft: 8,
    },

    deleteActionText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
    },
});

