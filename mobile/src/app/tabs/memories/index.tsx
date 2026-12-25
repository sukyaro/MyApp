
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl
} from "react-native";

import { useCallback, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";

import { getMemories, Memory } from "@/services/memoryService";


export default function MemoriesScreen() {
    const router = useRouter();

    const [memories, setMemories] = useState<Memory[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadMemories = async () => {
        try {
            setError(null);
            const data = await getMemories();
            setMemories(data);
        }
        catch (error) {
            setError(error instanceof Error ? error.message : "Could not fetch Memories");
        }
        finally {
            setLoading(false);
            setRefreshing(false);
        }
    };


    useFocusEffect(
        useCallback(() => {
            loadMemories();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        loadMemories();
    }

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString("en-GB",  {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    const renderMemory = ({ item } : { item : Memory }) => (
        <TouchableOpacity
            style={styles.memoryCard}
            onPress={() => 
                router.push({
                    pathname: "/tabs/memories/[id]",
                    params: {id: item.id},
                })}
            activeOpacity={0.8}
        >
            <View style={styles.cardHeader}>
                <Text style={styles.memoryTitle}>
                    {item.title}
                </Text>

                {item.category && (
                    <View style={styles.categoryBadge}>
                        <Text style={styles.categoryText}>
                            {item.category}
                        </Text>
                    </View>
                )}
            </View>

            <Text style={styles.memoryDate}>
                {formatDate(item.memoryDate)}
            </Text>

            {item.description ? (
                <Text
                    style={styles.memoryDescription}
                    numberOfLines={3}
                >
                    {item.description}
                </Text>
            ) : null}

            <Text style={styles.attachmentCount}>
                {item.attachments.length === 0
                    ? "No Attachments"
                    : `${item.attachments.length} attachment${item.attachments.length === 1 ? "" : "s"}`
                }
            </Text>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#303D35"/>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.headingContainer}>
                <View>
                    <Text style={styles.heading}>Your Memories</Text>
                    <Text style={styles.subtitle}>
                        Keep the moments worth remembering.
                    </Text>
                </View>
            </View>

            <TouchableOpacity
                style={styles.addButton}
                onPress={() => 
                    router.push("/tabs/memories/new")
                }
            >
                <Text style={styles.addButtonText}>+</Text>

            </TouchableOpacity>

        {error ? (
            <View style={styles.centered}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity onPress={loadMemories}>
                    <Text style={styles.retryText}>Try Again</Text>
                </TouchableOpacity>
            </View>
        ) : memories.length === 0 ? (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>
                    Your story begins here.
                </Text>
                <Text style={styles.emptyDescription}>
                    Save your favourite moments, achievements
                    and experiences. You can revisit them
                    whenever you need a reminder of how far
                    you've come.
                </Text>

                <TouchableOpacity
                    style={styles.createButton}
                    onPress={() =>
                        router.push("/tabs/memories/new")
                    }
                >
                    <Text style={styles.createButtonText}>
                        Create your first memory
                    </Text>
                </TouchableOpacity>
            </View>
        ) : (
            <FlatList 
                data={memories}
                keyExtractor={(item) => item.id}
                renderItem={renderMemory}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#303D35"
                    />
                }
            />
        )}
        </View>
    );
}












const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F6F2",
        paddingHorizontal: 24,
    },
    headingContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        // paddingTop: 24,
        paddingBottom: 24,
    },
    heading: {
        fontSize: 28,
        fontWeight: "700",
        color: "#303D35",
    },
    subtitle: {
        fontSize: 14,
        color: "#777",
        marginTop: 6,
    },
    addButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#303D35",
        justifyContent: "center",
        alignItems: "center",
    },
    addButtonText: {
        color: "#FFFFFF",
        fontSize: 28,
        fontWeight: "300",
        marginTop: -3,
    },
    listContent: {
        paddingBottom: 30,
        gap: 14,
    },
    memoryCard: {
        backgroundColor: "#FFFFFF",
        padding: 18,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: "#ECEBE5",
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
    },
    memoryTitle: {
        flex: 1,
        fontSize: 18,
        fontWeight: "600",
        color: "#303D35",
    },
    categoryBadge: {
        backgroundColor: "#EEF1EC",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
    },
    categoryText: {
        color: "#526653",
        fontSize: 11,
        fontWeight: "600",
    },
    memoryDate: {
        color: "#888",
        fontSize: 12,
        marginTop: 8,
    },
    memoryDescription: {
        color: "#555",
        fontSize: 14,
        lineHeight: 21,
        marginTop: 12,
    },
    attachmentCount: {
        color: "#888",
        fontSize: 12,
        marginTop: 14,
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 16,
    },
    emptyTitle: {
        fontSize: 23,
        fontWeight: "700",
        color: "#303D35",
        textAlign: "center",
    },
    emptyDescription: {
        fontSize: 15,
        lineHeight: 23,
        color: "#777",
        textAlign: "center",
        marginTop: 12,
        marginBottom: 24,
    },
    createButton: {
        backgroundColor: "#303D35",
        paddingHorizontal: 22,
        paddingVertical: 14,
        borderRadius: 14,
    },
    createButtonText: {
        color: "#FFFFFF",
        fontWeight: "600",
        fontSize: 14,
    },
    errorText: {
        color: "#B33A3A",
        textAlign: "center",
        marginBottom: 12,
    },
    retryText: {
        color: "#303D35",
        fontWeight: "600",
    },
});