import { Platform } from "react-native";
import * as ImagePicker from "expo-image-picker";
import type { LocalPhoto } from "../../api/types";
import { ApiError } from "../../api/client";
export async function choosePhotos(limit: number): Promise<LocalPhoto[]> {
  if (limit < 1) return [];
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
    quality: 0.85,
  });
  if (result.canceled) return [];
  return result.assets.slice(0, limit).map((asset, index) => {
    if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024)
      throw new ApiError("Escolha fotos de até 5 MB.");
    return {
      uri: asset.uri,
      name: asset.fileName ?? `foto-${Date.now()}-${index}.jpg`,
      type: asset.mimeType ?? "image/jpeg",
    };
  });
}
export async function appendPhoto(
  form: FormData,
  field: string,
  photo: LocalPhoto,
): Promise<void> {
  if (Platform.OS === "web") {
    const response = await fetch(photo.uri);
    const blob = await response.blob();
    form.append(field, blob, photo.name);
  } else {
    // React Native FormData aceita descritores de arquivo, diferente do DOM.
    form.append(field, {
      uri: photo.uri,
      name: photo.name,
      type: photo.type,
    } as unknown as Blob);
  }
}
