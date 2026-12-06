import { useLocationRequest } from '@/hooks/useLocationRequest';
import { useSighting } from '@/hooks/useSighting';
import { ROUTES } from '@/navigation/routes';
import { capturePhoto } from '@/services/camera';
import { selectGalleryPhoto } from '@/services/gallery';
import { router } from 'expo-router';
import { useRef, useState } from 'react';

// Shared entry action: opening an informational screen never starts this flow.
export function useReportSighting() {
    const { isLoading, requestLocation } = useLocationRequest();
    const [ isCameraActive, setIsCameraActive ] = useState(false);
    const [ isGalleryActive, setIsGalleryActive ] = useState(false);
    const [ galleryError, setGalleryError ] = useState<string | null>(null);
    const { saveDraft, clearDraft, savePendingLocation, clearPendingLocation } = useSighting();
    const reportInProgress = useRef(false);

    const isBusy = isLoading || isCameraActive || isGalleryActive;

    async function handleReportPress() {
        if (reportInProgress.current) {
            return;
        }

        reportInProgress.current = true;
        clearDraft();

        try {
            const locationResult = await requestLocation({ forPhoto: true });

            if (locationResult === null) {
                return;
            }

            if (!locationResult.ok) {
                router.push({
                    pathname: ROUTES.location,
                    params: {
                        reason: locationResult.reason,
                        ...(typeof locationResult.canAskAgain === 'boolean'
                        ? { canAskAgain: String(locationResult.canAskAgain) }
                        : {}),
                    },
                });

                return;
            }

            savePendingLocation(locationResult.location);
            setIsCameraActive(true);

            const cameraResult = await capturePhoto();

            switch (cameraResult.status) {
                case 'captured':
                    saveDraft({
                        photoSource: 'camera',
                        location: {
                            source: 'gps',
                            measurement: locationResult.location,
                        },
                        photo: cameraResult.photo,
                        captureReturnedAt: cameraResult.captureReturnedAt,
                        photoCaptureTime: cameraResult.photoCaptureTime,
                        photoAccepted: false,

                    });

                    router.push(ROUTES.photoReview);
                    break;

                case 'cancelled':
                    clearPendingLocation();
                    break;

                case 'permission-denied':

                case 'error':
                    router.push({
                        pathname: ROUTES.camera,
                        params:{
                            mode: 'initial',
                            reason: cameraResult.status,
                            ...(cameraResult.status === 'permission-denied'
                                ? {
                                    canAskAgain: String(cameraResult.canAskAgain),
                                }
                                : {}),
                        },
                    })
                    break;
            }
        } finally {
            setIsCameraActive(false);
            reportInProgress.current = false;
        }
    }

    function clearGalleryError() {
        setGalleryError(null);
    }

    async function handleGalleryPress() {
        if (reportInProgress.current) {
            return;
        }

        reportInProgress.current = true;
        setIsGalleryActive(true);
        setGalleryError(null);

        try {
            const result = await selectGalleryPhoto();

            switch (result.status) {
                case 'selected':
                    clearDraft();

                    saveDraft({
                        photoSource: 'gallery',
                        location: null,
                        photo: result.photo,
                        captureReturnedAt: null,
                        photoCaptureTime: result.photoCaptureTime,
                        sightingTime: {
                            status: 'pending',
                        },
                        photoAccepted: false,
                    });

                    router.push(ROUTES.photoReview);
                    break;

                case 'cancelled':
                    break;

                case 'permission-denied':
                    setGalleryError(
                    result.canAskAgain
                        ? 'No se ha autorizado el acceso a la fotografía. Vuelve a intentarlo.'
                        : 'No se ha autorizado el acceso a la fotografía. Revisa los permisos de la aplicación en los ajustes del dispositivo.'
                );
                break;

            case 'error':
                setGalleryError(
                    'No hemos podido seleccionar la fotografía. Vuelve a intentarlo.'
                );
                break;
                }
            } catch (error) {
                console.warn(
                    'Error al iniciar el avistamiento desde la galería:',
                    error
                );

                setGalleryError(
                    'No hemos podido abrir la revisión de la fotografía. Vuelve a intentarlo.'
                );
            } finally {
                setIsGalleryActive(false);
                reportInProgress.current = false;
            }
        }

    return { isLoading, isCameraActive, isGalleryActive, isBusy, galleryError, clearGalleryError, handleReportPress, handleGalleryPress };
}
