
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import {
    DiaryEntry,
    createDiaryEntry,
    getDiaryEntry,
    updateDiaryEntry,
} from "../services/diaryService";

interface DiaryEditorProps {
    entryId?: string;
}

export default function DiaryEditor({ entryId }: DiaryEditorProps) {
    const [entry, setEntry] = useState<DiaryEntry | null>(null);
    const [loading, setLoading] = useState(true);
    const [hasChanges, setHasChanges] = useState(false);
    const [saveStatus, setSaveStatus] = useState("Unsaved changes");
    const [error, setError] = useState<string | null>(null);

    const revision = useRef(0);

    // Load an existing entry or create a new draft.
    useEffect(() => {
        let active = true;

        async function initialise() {
            try {
                let result: DiaryEntry;

                if (entryId) {
                    result = await getDiaryEntry(entryId);
                } 
                else {
                    result = await createDiaryEntry({
                        title: "",
                        content: "",
                        mood: null,
                    });
                }

                if (active) {
                    setEntry(result);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Could not load diary entry."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        initialise();

        return () => {
            active = false;
        };
    }, [entryId]);

    // Automatically save changes after 900ms without typing.
    useEffect(() => {
        if (!entry || !hasChanges) return;
        if (!entry.content || !entry.content) return;

        const currentRevision = revision.current;

        const timer = setTimeout(async () => {
            try {
                setSaveStatus("Saving...");

                await updateDiaryEntry(entry.id, {
                    title: entry.title,
                    content: entry.content,
                    mood: entry.mood,
                    isDraft: entry.isDraft,
                });

                if (revision.current === currentRevision) {
                    setHasChanges(false);
                    setSaveStatus("Saved");
                }
            } catch (err) {
                setSaveStatus("Save failed");
                setError(
                    err instanceof Error
                        ? err.message
                        : "Could not save your entry."
                );
            }
        }, 900);

        return () => clearTimeout(timer);
    }, [entry, hasChanges]);

    function updateField(
        field: "title" | "content" | "mood",
        value: string
    ) {
        revision.current += 1;
        setSaveStatus("Unsaved changes");
        setError(null);
        setHasChanges(true);

        setEntry(previous => {
            if (!previous) return previous;

            return {
                ...previous,
                [field]: field === "mood" && !value.trim()
                    ? null
                    : value,
            };
        });
    }

    function finishEntry() {
        if (!entry) return;

        if (!entry.title.trim() || !entry.content.trim()) {
            setError("Please add both a title and some content before finishing.");
            return;
        }

        revision.current += 1;
        setEntry(previous =>
            previous ? { ...previous, isDraft: false } : previous
        );
        setHasChanges(true);
        setSaveStatus("Saving...");
        setError(null);
    }

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#526B58" />
            </View>
        );
    }

    if (!entry) {
        return (
            <View style={styles.center}>
                <Text style={styles.error}>
                    {error ?? "Diary entry could not be loaded."}
                </Text>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.heading}>
                    {entry.isDraft ? "Your draft" : "Your diary"}
                </Text>

                <View style={styles.saveRow}>
                    <View
                        style={[
                            styles.statusDot,
                            saveStatus === "Save failed" && styles.errorDot,
                        ]}
                    />
                    <Text style={styles.saveStatus}>{saveStatus}</Text>
                </View>

                <TextInput
                    style={styles.titleInput}
                    placeholder="Give your entry a title..."
                    placeholderTextColor="#A0A39C"
                    value={entry.title}
                    onChangeText={value => updateField("title", value)}
                    maxLength={200}
                />

                <Text style={styles.label}>YOUR THOUGHTS</Text>

                <TextInput
                    style={styles.contentInput}
                    placeholder="What's on your mind?"
                    placeholderTextColor="#A0A39C"
                    value={entry.content}
                    onChangeText={value => updateField("content", value)}
                    multiline
                    textAlignVertical="top"
                />

                <Text style={styles.label}>HOW ARE YOU FEELING?</Text>

                <TextInput
                    style={styles.moodInput}
                    placeholder="Add a mood (optional)"
                    placeholderTextColor="#A0A39C"
                    value={entry.mood ?? ""}
                    onChangeText={value => updateField("mood", value)}
                    maxLength={30}
                />

                {error && (
                    <Text style={styles.error}>{error}</Text>
                )}

                {entry.isDraft && (
                    <Pressable
                        style={styles.finishButton}
                        onPress={finishEntry}
                    >
                        <Text style={styles.finishButtonText}>
                            Finish entry
                        </Text>
                    </Pressable>
                )}

                <Text style={styles.footer}>
                    Your writing is saved automatically as you go.
                </Text>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F6F2",
    },
    content: {
        padding: 22,
        paddingTop: 65,
        paddingBottom: 45,
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F7F6F2",
        padding: 25,
    },
    heading: {
        fontSize: 28,
        fontWeight: "700",
        color: "#303D35",
    },
    saveRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 12,
        marginBottom: 30,
    },
    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        backgroundColor: "#526B58",
        marginRight: 8,
    },
    errorDot: {
        backgroundColor: "#B04444",
    },
    saveStatus: {
        fontSize: 12,
        color: "#858A82",
    },
    titleInput: {
        fontSize: 23,
        fontWeight: "600",
        color: "#303D35",
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#E2E3DC",
        marginBottom: 28,
    },
    label: {
        fontSize: 11,
        fontWeight: "700",
        letterSpacing: 1,
        color: "#858A82",
        marginBottom: 12,
    },
    contentInput: {
        minHeight: 240,
        fontSize: 16,
        lineHeight: 25,
        color: "#303D35",
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 17,
        marginBottom: 28,
    },
    moodInput: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 15,
        fontSize: 15,
        color: "#303D35",
    },
    finishButton: {
        backgroundColor: "#526B58",
        padding: 17,
        borderRadius: 14,
        alignItems: "center",
        marginTop: 30,
    },
    finishButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
    footer: {
        fontSize: 12,
        color: "#A0A39C",
        textAlign: "center",
        marginTop: 22,
    },
    error: {
        color: "#B04444",
        marginTop: 15,
        lineHeight: 20,
    },
});
