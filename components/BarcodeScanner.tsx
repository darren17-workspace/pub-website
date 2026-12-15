"use client";

import { useEffect, useRef, useState } from "react";
import { isValidBarcode } from "@/lib/barcode";

export default function BarcodeScanner({ onFound }: { onFound: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const found = useRef(onFound);
  const [error, setError] = useState("");

  useEffect(() => {
    found.current = onFound;
  }, [onFound]);

  useEffect(() => {
    let stopped = false;
    let done = false;
    let controls: { stop: () => void } | undefined;

    async function start() {
      try {
        const { BrowserMultiFormatOneDReader } = await import("@zxing/browser");
        if (stopped || !video.current) return;
        const running = await new BrowserMultiFormatOneDReader().decodeFromConstraints(
          { video: { facingMode: "environment" } }, // the back camera on phones
          video.current,
          (result) => {
            const code = result?.getText();
            if (!code || done || stopped || !isValidBarcode(code)) return;
            done = true;
            found.current(code);
          }
        );
        if (stopped) running.stop();
        else controls = running;
      } catch {
        if (!stopped) setError("Could not open the camera. Type the number instead.");
      }
    }
    void start();

    return () => {
      stopped = true;
      controls?.stop();
    };
  }, []);

  if (error) return <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>;

  return (
    <video ref={video} muted playsInline aria-label="Camera: point at the barcode" className="w-full rounded-xl bg-black" />
  );
}