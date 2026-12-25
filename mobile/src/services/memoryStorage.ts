
import { Directory, File, Paths } from "expo-file-system";

import { PendingMemoryMedia } from "@/components/memory-media-picker";
import { CreateMemoryAttachment } from "./memoryService";
import { memo } from "react";

const memoriesDirectory = new Directory(Paths.document, "memories");

export async function saveMemoryMedia(memoryId: string, media: PendingMemoryMedia[]) : Promise<CreateMemoryAttachment[]> {
    const memoryDirectory = new Directory(memoriesDirectory, memoryId);

    memoryDirectory.create({
        idempotent: true,
        intermediates: true,
    });

    const savedAttachments: CreateMemoryAttachment[] = [];
    const copiedFiles: File[] = [];

    try {
        for (const item of media) {
            const sourceFile = new File(item.uri);

            if (!sourceFile.exists) {
                throw new Error(`Could not find selected file: ${item.fileName}`);
            }

            const safeName = item.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
            const destinationFile = new File(
                memoryDirectory,
                `${item.id}-${safeName}`
            );

            await sourceFile.copy(destinationFile);
            copiedFiles.push(destinationFile);

            savedAttachments.push({
                fileName: safeName,
                localUri: destinationFile.uri,
                mediaType: item.mediaType,
                fileSizeBytes: item.fileSizeBytes ?? sourceFile.size ?? null,
            });
        }
        return savedAttachments;
    }
    catch (error) {
        for (const file of copiedFiles) {
            try {
                file.delete();
            }
            catch {}
        }
        throw error;
    }
}


export function deleteMemoryMediaDirectory(memoryId: string) : void {
    const memoryDirectory = new Directory(memoriesDirectory, memoryId);

    if (memoryDirectory.exists) {
        memoryDirectory.delete();
    }
}