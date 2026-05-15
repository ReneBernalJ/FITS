import { useEffect, useState } from "react";
import { View, ActivityIndicator, Text } from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";
import { getSignedVideoUrl } from "@/services/supabase/storage";

type Props = {
  /** Path en Supabase Storage o URL pública */
  source: string;
};

export function VideoPlayer({ source }: Props) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (source.startsWith("http")) {
          setUrl(source);
        } else {
          const signed = await getSignedVideoUrl(source);
          if (active) setUrl(signed);
        }
      } catch (e: any) {
        if (active) setError(e?.message ?? "Error cargando video");
      }
    })();
    return () => {
      active = false;
    };
  }, [source]);

  const player = useVideoPlayer(url ?? "", (p) => {
    p.loop = false;
  });

  if (error) {
    return (
      <View className="aspect-video bg-surface items-center justify-center">
        <Text className="text-accent-alt">{error}</Text>
      </View>
    );
  }
  if (!url) {
    return (
      <View className="aspect-video bg-surface items-center justify-center">
        <ActivityIndicator color="#00E676" />
      </View>
    );
  }
  return (
    <VideoView
      style={{ width: "100%", aspectRatio: 16 / 9, backgroundColor: "#000" }}
      player={player}
      allowsFullscreen
      allowsPictureInPicture
      contentFit="contain"
    />
  );
}
