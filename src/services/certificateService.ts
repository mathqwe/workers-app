import * as DocumentPicker from 'expo-document-picker';
import { Platform } from 'react-native';

export type PickedEvidence = {
  fileName: string;
  fileUri?: string;
  mimeType?: string;
  size?: number;
};

export async function pickEvidenceFile(): Promise<PickedEvidence | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'image/*'],
    copyToCacheDirectory: true,
    multiple: false,
    base64: false,
  });
  const asset = result.assets?.[0];
  if (!asset) return null;

  // On web the object URL only lives in the current tab. Keep the evidence metadata.
  if (Platform.OS === 'web' && asset.uri.startsWith('blob:')) URL.revokeObjectURL(asset.uri);

  return {
    fileName: asset.name,
    fileUri: Platform.OS === 'web' ? undefined : asset.uri,
    mimeType: asset.mimeType,
    size: asset.size,
  };
}
