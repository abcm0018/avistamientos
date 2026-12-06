import { SightingDraft } from "./sighting";
import { SightingMetadataV2 } from "./sightingMetadataV2";

export type SightingMetaData = SightingMetadataV2;

// Datos preparados por la aplicación
export type SightingSubmission = {
  photo: SightingDraft['photo'];
  metadata: SightingMetaData;
  idempotencyKey: string;
}

export type SightingApiResponse =
  | {
    status: 'accepted',
    message: string,
  }
  | {
    status: 'rejected',
    message: string,
  }

export type SightingSubmissionError =
    | 'configuration'
    | 'validation'
    | 'preparation'
    | 'network'
    | 'timeout'
    | 'server'
    | 'invalid-response'
    | 'idempotency-conflict';


// Resultado que utilizará el hook de envío y las pantallas
export type SightingSubmissionResult =
    | {
        status: 'accepted';
        message: string;
    }
    | {
        status: 'rejected';
        message: string;
    }
    | {
        status: 'error';
        reason: SightingSubmissionError;
        message: string;
    };