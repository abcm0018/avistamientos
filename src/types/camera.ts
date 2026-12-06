import type { ImagePickerAsset } from 'expo-image-picker';
import { PhotoCaptureTime } from './photoCaptureTime';

export type CameraPermissionResult =
    | {
        status: 'granted';
    }
    | {
        status: 'permission-denied';
        canAskAgain: boolean;
    }
    | {
        status: 'error';
    };

export type CameraResult =
    | {
        status: 'captured';
        photo: ImagePickerAsset;
        captureReturnedAt: string,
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