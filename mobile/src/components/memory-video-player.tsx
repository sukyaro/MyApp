import { StyleSheet, View } from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";

interface Props {
    uri: string;
}


export default function MemoryVideoPlayer({ uri }: Props) {
    const player = useVideoPlayer(uri, (player) => {
        player.loop = false;
    });

    return (
        <View style={styles.container}>
            <VideoView 
                player={player}
                style={styles.video}
                nativeControls
                contentFit="contain"
            />
        </View>
    )
}






const styles = StyleSheet.create({
    container: {
        width: "100%",
        height: 230,
        backgroundColor: "#000000",
        borderRadius: 14,
        overflow: "hidden",
    },
    video: {
        width: "100%",
        height: "100%",
    },
});