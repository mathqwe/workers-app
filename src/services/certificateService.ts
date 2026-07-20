import * as DocumentPicker from 'expo-document-picker';
export type PickedEvidence={fileName:string;fileUri:string;mimeType?:string;size?:number};
export async function pickEvidenceFile():Promise<PickedEvidence|null>{const result=await DocumentPicker.getDocumentAsync({type:['application/pdf','image/*'],copyToCacheDirectory:true,multiple:false});if(result.canceled||!result.assets[0])return null;const asset=result.assets[0];return{fileName:asset.name,fileUri:asset.uri,mimeType:asset.mimeType,size:asset.size};}
