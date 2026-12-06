import type { ImagePickerAsset } from 'expo-image-picker';
import { PhotoCaptureTime } from './photoCaptureTime';

export type GalleryResult =
    | {
        status: 'selected';
        photo: ImagePickerAsset;
        photoCaptureTime: PhotoCaptureTime;
    }
    | {
        status: 'cancelled';
    }
    | {
        status: 'permission-denied';
        canAskAgain: boolean;
    }
    | {
        status: 'error';
    };