
import {
    View,
    Text,
    Image,
    ScrollView,
    StyleSheet,
    ActivityIndicator
} from "react-native"

import { useCallback, useState } from "react";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";

import { getMemory, Memory } from "@/services/memoryService";

import MemoryVideoPlayer from "@/components/memory-video-player";


export default function MemoryDetailsScreen() {
    const { id } = useLocalSearchParams<{ id: string}>();
    const router = useRouter();

    const [memory, setMemory] = useState<Memory | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadMemory = async () => {
        try {
            setError(null);
            const data = await getMemory(id);
            setMemory(data);
        }
        catch (error) {
            setError(error instanceof Error ? error.message : "Unable to load this memmory");
        }
        finally {
            setLoading(false);
        }
    };


    useFocusEffect(
        useCallback(() => {
            loadMemory();
        }, [id])
    );

    const formatDate = (date: string) => 
        new Date(date).toLocaleDateString("en-GB",  {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#303D35" />
            </View>
        )
    }


    if (error || !memory) {
        return (
            <View style={styles.centered}>
                <Text style={styles.error}>
                    {error ?? "Memory not found."}
                </Text>
                <Text
                    style={styles.backLink}
                    onPress={() => router.back()}
                >
                    Go Back
                </Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsHorizontalScrollIndicator={false}
        >
            <Text
                style={styles.backLink}
                onPress={() => router.back()}
            >
                ‹ Back to memories
            </Text>

            <Text style={styles.title}>{memory.title}</Text>

            <Text style={styles.date}>
                {formatDate(memory.memoryDate)}
            </Text>

            {memory.category && (
                <View style={styles.categoryBadge}>
                    <Text style={styles.categoryText}>
                        {memory.category}
                    </Text>
                </View>
            )}

            {memory.description && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        About this Memory
                    </Text>

                    <Text style={styles.description}>
                        {memory.description}
                    </Text>
                </View>
            )}

            {memory.locationName && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        Location
                    </Text>

                    <Text style={styles.location}>
                        {memory.locationName}
                    </Text>
                </View>
            )}

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                    Photos and Videos
                </Text>

                {memory.attachments.length === 0 ? (
                    <Text style={styles.emptyText}>
                        No Photos or Videos have been added to this memory.
                    </Text>    
                ) : (
                    <View style={styles.mediaContainer}>
                        {memory.attachments.map((attachment) => (
                            <View
                                key={attachment.id}
                                style={styles.mediaItem}
                            >
                                {attachment.mediaType.startsWith("video/") ? (
                                    <MemoryVideoPlayer uri={attachment.localUri}/>
                                ) : (
                                    <Image
                                        source={{uri: attachment.localUri}}
                                        style={styles.photo}
                                        resizeMode="cover"
                                    />
                                )}

                                <Text style={styles.fileName}>
                                    {attachment.fileName}
                                </Text>
                            </View>
                        ))}
                    </View>
                )}
            </View>

            <Text style={styles.updatedDate}>
                Last Updated: {formatDate(memory.modifiedAtUtc)}
            </Text>

        </ScrollView>
    )
}







const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F6F2",
        paddingTop: 40,
    },
    content: {
        padding: 24,
        paddingBottom: 50,
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F7F6F2",
        padding: 24,
    },
    backLink: {
        color: "#526653",
        fontSize: 15,
        fontWeight: "600",
        marginBottom: 24,
    },
    title: {
        fontSize: 29,
        fontWeight: "700",
        color: "#303D35",
    },
    date: {
        color: "#888",
        fontSize: 14,
        marginTop: 8,
    },
    categoryBadge: {
        alignSelf: "flex-start",
        backgroundColor: "#EEF1EC",
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 15,
        marginTop: 14,
    },
    categoryText: {
        color: "#526653",
        fontSize: 12,
        fontWeight: "600",
    },
    section: {
        marginTop: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#303D35",
        marginBottom: 12,
    },
    description: {
        fontSize: 15,
        lineHeight: 24,
        color: "#555",
    },
    location: {
        fontSize: 15,
        color: "#555",
    },
    emptyText: {
        fontSize: 14,
        color: "#888",
        lineHeight: 21,
    },
    mediaContainer: {
        gap: 20,
    },
    mediaItem: {
        gap: 8,
    },
    photo: {
        width: "100%",
        height: 250,
        borderRadius: 14,
        backgroundColor: "#E8E7E0",
    },
    fileName: {
        fontSize: 12,
        color: "#888",
    },
    updatedDate: {
        fontSize: 12,
        color: "#999",
        marginTop: 35,
    },
    error: {
        color: "#B33A3A",
        textAlign: "center",
        marginBottom: 15,
    },
});