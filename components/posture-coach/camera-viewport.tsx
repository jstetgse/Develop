import { useState, type ReactNode, type RefObject } from "react";

export function CameraViewport({ videoRef, canvasRef, children }: {
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  children: ReactNode;
}) {
  const [aspectRatio, setAspectRatio] = useState(16 / 9);
  const updateSize = () => {
    const video = videoRef.current;
    if (video?.videoWidth && video.videoHeight) setAspectRatio(video.videoWidth / video.videoHeight);
  };
  return (
    <div className="app-camera-frame relative mt-2 overflow-hidden" style={{ aspectRatio }}>
      <video ref={videoRef} onLoadedMetadata={updateSize} onResize={updateSize}
        className="absolute inset-0 h-full w-full scale-x-[-1] object-contain" playsInline muted />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {children}
    </div>
  );
}
