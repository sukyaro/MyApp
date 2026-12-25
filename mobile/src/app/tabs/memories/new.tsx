
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    Platform
} from "react-native";

import { useState } from "react";
import { useRouter } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker"
import { createMemory, deleteMemory, addMemoryAttachment } from "@/services/memoryService";
import MemoryMediaPicker, { PendingMemoryMedia } from "@/components/memory-media-picker";
import { saveMemoryMedia, deleteMemoryMediaDirectory } from "@/services/memoryStorage";


const CATEGORIES = [
    "Achievements",
    "Travel",
    "Family",
    "Friends",
    "Experiences",
    "Other"
]


export default function NewMemoryScreen() {
    const router = useRouter();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState<string | null>(null);
    const [locationName, setLocationName] = useState("");
    const [media, setMedia] = useState<PendingMemoryMedia[]>([]);

    const [memoryDate, setMemoryDate] = useState(() => {
        const date = new Date();
        date.setHours(12, 0, 0, 0);
        return date;
    })

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const formatDate = (date: Date) => {
        return date.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    const handleDateChange = (event: {type:string}, selectedDate?: Date) => {
        if (Platform.OS === "android") {
            setShowDatePicker(false);
        }

        if (selectedDate) {
            selectedDate.setHours(12, 0, 0, 0);
            setMemoryDate(selectedDate);
        }
    }


    const handleSave = async () => {
        if (!title.trim()) {
            setError("Please Provide your memory a title");
            return;
        }

        let createdMemoryId: string | null = null;
        let filesSaved = false;

        try {
            setSaving(true);
            setError(null);

            const memory = await createMemory({
                title: title.trim(),
                description: description.trim() || null,
                memoryDate: memoryDate.toISOString(),
                category,
                locationName: locationName.trim() || null,
                latitude: null,
                longitude: null
            });

            createdMemoryId = memory.id;

            if (media.length > 0) {
                const attachments = await saveMemoryMedia(memory.id, media);
                filesSaved = true;

                for (const attachment of attachments) {
                    await addMemoryAttachment(memory.id, attachment);
                }
            }

            Alert.alert(
                "Memory Saved", 
                "Your memory has been saved",
                [{
                    text: "Ok",
                    onPress: () => router.back(),
                }]
            );
        }
        catch (err) {
            let rollbackSucceeded = false;

            if (createdMemoryId) {
                try {
                    await deleteMemory(createdMemoryId);
                    rollbackSucceeded = true;
                }
                catch {
                    rollbackSucceeded = false;
                }
            }

            if (filesSaved && rollbackSucceeded && createdMemoryId) {
                try {
                    deleteMemoryMediaDirectory(createdMemoryId);
                }
                catch (error) {
                    console.error("Failed to clean up local media: ", error);
                }
            }

            const message = err instanceof Error ? err.message : "Something went wrong while saving";
            setError(rollbackSucceeded || !createdMemoryId ? message : `${message} Your memory could not be rolled back, so its local files have been preservbed.`);
        }
        finally {
            setSaving(false);
        }
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
        >
            <TouchableOpacity
                onPress={() => router.back()}
                style={styles.backButton}
            >
                <Text style={styles.backText}>‹ Back to memories</Text>
            </TouchableOpacity>
            <Text style={styles.heading}>Create a memory</Text>
            <Text style={styles.subtitle}>
                Capture a moment you never want to forget
            </Text>
            <View style={styles.section}>
                <Text style={styles.label}>Title *</Text>
                <TextInput 
                    style={styles.input}
                    placeholder="Give this memory a name..."
                    placeholderTextColor="#999"
                    value={title}
                    onChangeText={setTitle}
                    maxLength={200}
                />
            </View>
            <View style={styles.section}>
                <Text style={styles.label}>Description</Text>
                <TextInput 
                    style={[styles.input, styles.textArea]}
                    placeholder="Describe this memory... Why is it Special?"
                    placeholderTextColor="#999"
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    textAlignVertical="top"
                />                    
            </View>
            <View style={styles.section}>
                <Text style={styles.label}>When did this happen?</Text>
                <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => setShowDatePicker(true)}
                >
                    <Text style={styles.dateText}>
                        {formatDate(memoryDate)}
                    </Text>
                    <Text style={styles.dateIcon}>▦</Text>
                </TouchableOpacity>
                {showDatePicker && (
                    <View style={styles.datePickerContainer}>
                        <DateTimePicker 
                            value={memoryDate}
                            mode="date"
                            display={
                                Platform.OS === "ios" ? "spinner" : "default"
                            }
                            maximumDate={new Date()}
                            onChange={handleDateChange}
                        />
                        {Platform.OS === "ios" && (
                            <TouchableOpacity
                                style={styles.dateDoneButton}
                                onPress={() => setShowDatePicker(false)}
                            >
                                <Text style={styles.dateDoneButton}>Done</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </View>
            <View style={styles.section}>
                <Text style={styles.label}>Category</Text>
                <View style={styles.categoryContainer}>
                    {CATEGORIES.map((item) => {
                        const selected = category === item;
                        return (
                            <TouchableOpacity
                                key={item}
                                style={[styles.categoryButton, selected && styles.categorySelected]}
                                onPress={() => setCategory(selected ? null : item)}
                            >
                                <Text style={[styles.categoryButtonText, selected && styles.categorySelectedText]}>
                                    {item}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>
            <View style={styles.section}>
                <Text style={styles.label}>Location (optional)</Text>
                <TextInput 
                    style={styles.input}
                    placeholder="Where did this happen?"
                    placeholderTextColor="#999"
                    value={locationName}
                    onChangeText={setLocationName}
                    maxLength={300}
                />  
                <Text style={styles.helperText}>
                    You can add a location later using your photos or entering it manually.
                </Text>
            </View>

            <MemoryMediaPicker 
                media={media}
                onChange={setMedia}
                maxItems={10}
            />

            {error && (
                <Text style={styles.errorText}>{error}</Text>
            )}
            <TouchableOpacity
                style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                onPress={handleSave}
                disabled={saving}
                activeOpacity={0.8}
            >
                {saving ? (
                    <Text style={styles.saveButton}>Saving Memory...</Text>
                ) : (
                    <Text style={styles.saveButton}>Save Memory</Text>
                )}
            </TouchableOpacity>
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
        paddingBottom: 50,
    },
    backButton: {
        marginBottom: 24,
    },
    backText: {
        color: "#526653",
        fontSize: 15,
        fontWeight: "600",
    },
    heading: {
        fontSize: 28,
        fontWeight: "700",
        color: "#303D35",
    },
    subtitle: {
        fontSize: 14,
        color: "#777",
        marginTop: 8,
        marginBottom: 30,
    },
    section: {
        marginBottom: 24,
    },
    label: {
        fontSize: 15,
        fontWeight: "600",
        color: "#303D35",
        marginBottom: 10,
    },
    input: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E8E7E0",
        borderRadius: 13,
        paddingHorizontal: 15,
        paddingVertical: 14,
        fontSize: 15,
        color: "#303D35",
    },
    textArea: {
        minHeight: 125,
        paddingTop: 14,
    },
    dateButton: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E8E7E0",
        borderRadius: 13,
        padding: 15,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    dateText: {
        color: "#303D35",
        fontSize: 15,
    },
    dateIcon: {
        color: "#526653",
        fontSize: 20,
    },
    datePickerContainer: {
        backgroundColor: "#FFFFFF",
        borderRadius: 13,
        marginTop: 10,
        padding: 10,
    },
    dateDoneButton: {
        alignSelf: "flex-end",
        padding: 10,
    },
    dateDoneText: {
        color: "#526653",
        fontWeight: "600",
    },
    categoryContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
    },
    categoryButton: {
        paddingHorizontal: 15,
        paddingVertical: 10,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E8E7E0",
        borderRadius: 20,
    },
    categorySelected: {
        backgroundColor: "#303D35",
        borderColor: "#303D35",
    },
    categoryButtonText: {
        fontSize: 13,
        color: "#555",
        fontWeight: "500",
    },
    categorySelectedText: {
        color: "#FFFFFF",
    },
    helperText: {
        color: "#888",
        fontSize: 12,
        marginTop: 8,
        lineHeight: 18,
    },
    errorText: {
        color: "#B33A3A",
        fontSize: 13,
        marginBottom: 15,
    },
    saveButton: {
        backgroundColor: "#303D35",
        paddingVertical: 16,
        borderRadius: 14,
        alignItems: "center",
        marginTop: 10,
    },
    saveButtonDisabled: {
        opacity: 0.6,
    },
    saveButtonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "600",
    },
});