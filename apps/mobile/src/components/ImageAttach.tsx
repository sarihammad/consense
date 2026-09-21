import { useMemo, useState } from "react";
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGES_PER_QUESTION,
  tierAllowsImages,
  type Tier,
} from "@consense/core";
import { API_BASE_URL } from "../config";
import { FONT, type Colors } from "../theme";
import { useTheme } from "../ThemeContext";

interface Attachment {
  id: string;
  uri: string;
  url?: string;
  uploading: boolean;
  error?: string;
}

/** Long-edge cap before upload — comfortably past what any panelist's vision
 *  input actually resolves, and keeps the upload well under the 4MB server
 *  cap (see /api/blob/upload-direct) without a visible quality hit. */
const MAX_DIMENSION = 1568;

/**
 * Attach up to a few images to a question — Pro-only, mirrors web's
 * ImageAttach. Uploads through /api/blob/upload-direct rather than web's
 * direct-to-Blob flow: @vercel/blob/client's upload() is browser-oriented
 * and doesn't work reliably in React Native (confirmed, not assumed), so
 * this app compresses client-side and sends through a small server route
 * instead. FormData with a {uri, name, type} entry is React Native's actual
 * supported way to upload a local file — there's no raw-binary-body fetch
 * that works reliably against a local file:// URI here.
 */
export function ImageAttach({
  onChange,
  tier,
  disabled,
  getToken,
}: {
  onChange: (urls: string[]) => void;
  tier: Tier;
  disabled?: boolean;
  getToken?: () => Promise<string | null>;
}) {
  const { colors: c } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const [items, setItems] = useState<Attachment[]>([]);
  const allowed = tierAllowsImages(tier);

  const patch = (id: string, fields: Partial<Attachment> | null) => {
    setItems((prev) => {
      const next =
        fields === null ? prev.filter((a) => a.id !== id) : prev.map((a) => (a.id === id ? { ...a, ...fields } : a));
      onChange(next.filter((a) => a.url).map((a) => a.url!));
      return next;
    });
  };

  const uploadOne = async (id: string, uri: string) => {
    try {
      const manipulated = await ImageManipulator.manipulate(uri)
        .resize({ width: MAX_DIMENSION })
        .renderAsync();
      const saved = await manipulated.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });

      const form = new FormData();
      // React Native's fetch recognizes this {uri, name, type} shape and
      // streams the local file — it is not a real Web File/Blob object.
      form.append("file", { uri: saved.uri, name: "image.jpg", type: "image/jpeg" } as unknown as Blob);

      const token = (await getToken?.()) ?? undefined;
      const res = await fetch(`${API_BASE_URL}/api/blob/upload-direct`, {
        method: "POST",
        headers: token ? { authorization: `Bearer ${token}` } : {},
        body: form,
      });
      if (!res.ok) throw new Error(await res.text());
      const data = (await res.json()) as { url: string };
      patch(id, { uploading: false, url: data.url });
    } catch {
      patch(id, { uploading: false, error: "Upload failed" });
    }
  };

  const addFromPicker = (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled) return;
    const room = MAX_IMAGES_PER_QUESTION - items.length;
    for (const asset of result.assets.slice(0, Math.max(0, room))) {
      if (asset.mimeType && !ALLOWED_IMAGE_MIME_TYPES.includes(asset.mimeType)) continue;
      const id = crypto.randomUUID();
      setItems((prev) => [...prev, { id, uri: asset.uri, uploading: true }]);
      uploadOne(id, asset.uri);
    }
  };

  const pickFromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      quality: 1,
      allowsMultipleSelection: true,
      selectionLimit: MAX_IMAGES_PER_QUESTION - items.length,
    });
    addFromPicker(result);
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: "images", quality: 1 });
    addFromPicker(result);
  };

  const openPicker = () => {
    if (items.length >= MAX_IMAGES_PER_QUESTION) return;
    Alert.alert("Attach an image", undefined, [
      { text: "Take Photo", onPress: takePhoto },
      { text: "Choose from Library", onPress: pickFromLibrary },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const remove = (a: Attachment) => patch(a.id, null);

  if (!allowed) {
    return <Text style={s.upsell}>Attach images · a Pro feature</Text>;
  }

  return (
    <View style={s.row}>
      {items.map((a) => (
        <View key={a.id} style={s.thumbWrap}>
          <Image source={{ uri: a.uri }} style={[s.thumb, a.uploading && s.thumbUploading]} />
          {a.uploading && <Text style={s.uploadingLabel}>…</Text>}
          <TouchableOpacity style={s.removeBtn} onPress={() => remove(a)}>
            <Text style={s.removeText}>✕</Text>
          </TouchableOpacity>
        </View>
      ))}
      {items.length < MAX_IMAGES_PER_QUESTION && (
        <TouchableOpacity style={s.addBtn} disabled={disabled} onPress={openPicker}>
          <Text style={s.addText}>+</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function makeStyles(c: Colors) {
  return StyleSheet.create({
  upsell: { color: c.textTertiary, fontSize: 12 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  thumbWrap: { width: 48, height: 48 },
  thumb: { width: 48, height: 48, borderRadius: 8, borderWidth: 1, borderColor: c.border },
  thumbUploading: { opacity: 0.5 },
  uploadingLabel: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    textAlign: "center",
    textAlignVertical: "center",
    color: c.textSecondary,
    fontSize: 12,
  },
  removeBtn: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: "center",
    justifyContent: "center",
  },
  removeText: { color: c.textSecondary, fontSize: 9 },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: c.borderStrong,
    backgroundColor: c.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  addText: { color: c.textSecondary, fontSize: 18, fontFamily: FONT.bold },
  });
}
