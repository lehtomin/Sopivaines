import { useEffect, useRef, useState } from 'react';
import { normalizeBarcode } from '../domain/product';
import { createDetector } from '../scanner';

const SCAN_INTERVAL_MS = 150;

function describeError(error: unknown): string {
  const name = error instanceof DOMException ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'Kameran käyttö on estetty. Salli kamera selaimen asetuksista tai syötä viivakoodi käsin.';
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') {
    return 'Laitteesta ei löytynyt kameraa. Syötä viivakoodi käsin.';
  }
  if (name === 'NotReadableError') {
    return 'Kamera on toisen sovelluksen käytössä. Sulje se ja yritä uudelleen.';
  }
  return 'Kameran käynnistys epäonnistui. Syötä viivakoodi käsin.';
}

interface Props {
  onDetected: (code: string) => void;
  onClose: () => void;
}

export function Scanner({ onDetected, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onDetectedRef = useRef(onDetected);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  useEffect(() => {
    let stopped = false;
    let stream: MediaStream | undefined;
    let timer: number | undefined;

    const stop = () => {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Kamera toimii vain suojatulla yhteydellä (https). Syötä viivakoodi käsin.');
        return;
      }
      try {
        const media = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        stream = media;
        const video = videoRef.current;
        if (stopped || !video) {
          stop();
          return;
        }
        video.srcObject = media;
        await video.play();
        const detector = await createDetector();

        const scan = async () => {
          if (stopped) return;
          let code: string | undefined;
          try {
            const found = await detector.detect(video);
            code = found.map((item) => normalizeBarcode(item.rawValue)).find((value) => value !== null) ?? undefined;
          } catch {
            // The video frame was not ready yet; try again on the next tick.
          }
          if (stopped) return;
          if (code) {
            stop();
            navigator.vibrate?.(60);
            onDetectedRef.current(code);
            return;
          }
          timer = window.setTimeout(scan, SCAN_INTERVAL_MS);
        };
        void scan();
      } catch (cause) {
        if (!stopped) {
          stop();
          setError(describeError(cause));
        }
      }
    }

    void start();
    return stop;
  }, []);

  return (
    <div className="scanner">
      {error ? (
        <p className="notice notice-warn" role="alert">
          {error}
        </p>
      ) : (
        <div className="viewfinder">
          <video ref={videoRef} playsInline muted aria-label="Kameran kuva" />
          <div className="viewfinder-frame" aria-hidden="true" />
          <p className="viewfinder-hint">Kohdista viivakoodi kehykseen</p>
        </div>
      )}
      <button type="button" className="button button-secondary" onClick={onClose}>
        Sulje kamera
      </button>
    </div>
  );
}
