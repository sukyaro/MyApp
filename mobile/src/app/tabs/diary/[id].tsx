
import { useLocalSearchParams } from "expo-router";
import DiaryEditor from "@/components/diary-editor";

export default function EditDiaryEntryScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();

    return <DiaryEditor entryId={id} />;
}
