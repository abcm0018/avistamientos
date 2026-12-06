import type { ImagePickerAsset } from "expo-image-picker";
import type { LocationObject } from "expo-location";
import { SightingLocation } from "./location";
import { PhotoCaptureTime } from "./photoCaptureTime";
import { SightingSubmissionResult } from "./sightingApi";
import { SightingTime } from "./sightingTime";

export type SightingType = 'adult' | 'nest';
export type PhotoSource = 'camera' | 'gallery';

export type SightingDraft = {
    photoSource: PhotoSource;
    location: SightingLocation | null;
    photo: ImagePickerAsset;
    photoAccepted: boolean,
    sightingType?: SightingType;
    observations?: string;
} & (
  | {
      photoSource: 'camera';
      captureReturnedAt: string,
      photoCaptureTime: PhotoCaptureTime;
  }
  | {
      photoSource: 'gallery';
      captureReturnedAt: null;
      photoCaptureTime: PhotoCaptureTime;
      sightingTime: SightingTime;
  }
)

export type SightingContextValue = {
    draft: SightingDraft | null;
    pendingLocation: LocationObject | null;
    saveDraft: (draft: SightingDraft) => void;
    clearDraft: () => void;
    savePendingLocation: (location: LocationObject) => void;
    clearPendingLocation: () => void;
    getSubmissionIdentity: (fingerprint: string) => {key: string, createdAt: string};
    submissionConfirmed: boolean;
    confirmSubmission: () => void;
    submissionResult: SightingSubmissionResult | null;
    saveSubmissionResult: (result: SightingSubmissionResult) => void;
    clearSubmissionResult: () => void;
}

export type ValidatedSightingDraft = (
    | (Extract<SightingDraft, { photoSource: 'camera' }> & {
        location: Extract<SightingLocation, { source: 'gps' }>;
    })
    | (Extract<SightingDraft, { photoSource: 'gallery' }> & {
        location: Extract<SightingLocation, { source: 'manual' }>;
    })
) & {
    photoAccepted: true;
    sightingType: SightingType;
};

export type SightingValidationResult =
  | {
      ok: true;
      draft: ValidatedSightingDraft;
    }
  | {
      ok: false;
      message: string;
    };
