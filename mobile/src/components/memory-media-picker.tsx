

import {
    View, 
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ScrollView 
} from "react-native";

import { useState } from "react";
import * as ImagePicker from "expo-image-picker";


export interface PendingMemoryMedia {
    id: string;
    uri: string;
    fileName: string;
    mediaType: string;
    fileSizeBytes: number | null;
}

interface Props {
    media: PendingMemoryMedia[];
    onChange: (media: PendingMemoryMedia[]) => void;
    maxItems?: number;
}



export default function MemoryMediaPicker({media, onChange, maxItems = 10} : Props) {
    const [picking, setPicking] = useState(false);

    const pickMedia = async () => {
        const remaining = maxItems - media.length;

        if (remaining <= 0) {
            Alert.alert("Limit Reached", `You can upload up to ${maxItems} attachments.`);
            return;
        }

        try {
            setPicking(true);

            const permissions = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permissions.granted) {
                Alert.alert("Permissions Required", "Please allow access to your phoyos and videos in Settings");
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images", "videos"],
                allowsMultipleSelection: true,
                selectionLimit: remaining,
                orderedSelection: true,
                quality: 1,
            });

            if (result.canceled) return;

            const newMedia: PendingMemoryMedia[] = result.assets.map((asset) => ({
                id: `${Date.now()}-${Math.random()}`,
                uri: asset.uri,
                fileName: asset.fileName ?? `memory-${Date.now()}.${asset.type === "video" ? "mp4" : "jpg"}`,
                mediaType: asset.mimeType ?? (asset.type === "video" ? "video/mp4" : "image/jpeg"),
                fileSizeBytes: asset.fileSize ?? null,
            }));

            onChange([...media, ...newMedia]);
        }
        catch (error) {
            Alert.alert("Picker Error", error instanceof Error ? error.message : "Unable to select media.");
        }
        finally {
            setPicking(false);
        }
    };

    const removeMedia = (id: string) => {
        onChange(media.filter((item) => item.id !== id));
    };


    return (
        <View style={styles.container}>
            <View style={styles.heading}>
                <Text style={styles.title}>Photos and Videos</Text>
                <Text style={styles.counter}>
                    {media.length}/{maxItems}
                </Text>
            </View>

            <Text style={styles.description}>
                Add Photos and Videos that help tell the story.
            </Text>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.mediaList}
            >
                {media.map((item) => (
                    <View key={item.id} style={styles.mediaItem}>
                        {item.mediaType.startsWith("video/") ? (
                            <View style={styles.videoPreview}>
                                <Text style={styles.videoIcon}>▶</Text>
                                <Text style={styles.videoLabel}>VIDEO</Text>
                            </View>
                        ) : (
                            <Image 
                                source={ {uri: item.uri}}
                                style={styles.preview}
                            />
                        )}

                        <TouchableOpacity
                            style={styles.removeButton}
                            onPress={() => removeMedia(item.id)}
                        >
                            <Text style={styles.removeText}>×</Text>
                        </TouchableOpacity>
                    </View>
                ))}

                {media.length < maxItems && (
                    <TouchableOpacity
                        style={styles.addMediaButton}
                        onPress={pickMedia}
                        disabled={picking}
                    >
                        <Text style={styles.addIcon}>
                            {picking ? "..." : "+"}
                        </Text>
                        <Text style={styles.addText}>Add Media</Text>
                    </TouchableOpacity>
                )}
            </ScrollView>
        </View>
    )
}



const styles = StyleSheet.create({
    container: {
        marginBottom: 24,
    },
    heading: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    title: {
        fontSize: 15,
        fontWeight: "600",
        color: "#303D35",
    },
    counter: {
        fontSize: 13,
        color: "#888",
    },
    description: {
        fontSize: 13,
        color: "#888",
        marginBottom: 14,
    },
    mediaList: {
        gap: 12,
        paddingVertical: 4,
    },
    mediaItem: {
        width: 112,
        height: 112,
        position: "relative",
    },
    preview: {
        width: "100%",
        height: "100%",
        borderRadius: 14,
        backgroundColor: "#E8E7E0",
    },
    videoPreview: {
        flex: 1,
        backgroundColor: "#303D35",
        borderRadius: 14,
        justifyContent: "center",
        alignItems: "center",
    },
    videoIcon: {
        fontSize: 28,
        color: "#FFFFFF",
    },
    videoLabel: {
        color: "#FFFFFF",
        fontSize: 10,
        fontWeight: "700",
        marginTop: 6,
    },
    removeButton: {
        position: "absolute",
        top: 5,
        right: 5,
        width: 25,
        height: 25,
        borderRadius: 13,
        backgroundColor: "#303D35",
        justifyContent: "center",
        alignItems: "center",
    },
    removeText: {
        color: "#FFFFFF",
        fontSize: 19,
        lineHeight: 22,
    },
    addMediaButton: {
        width: 112,
        height: 112,
        borderRadius: 14,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: "#B8B9AF",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
    },
    addIcon: {
        fontSize: 30,
        color: "#526653",
    },
    addText: {
        color: "#526653",
        fontSize: 12,
        fontWeight: "600",
        marginTop: 4,
    },
});