/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { X, Camera, Volume2, VolumeX, AlertCircle, RefreshCw } from "lucide-react";

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (decodedText: string) => void;
  title?: string;
}

export default function QRScannerModal({
  isOpen,
  onClose,
  onScanSuccess,
  title = "Scan QR or Barcode",
}: QRScannerModalProps) {
  const [cameras, setCameras] = useState<any[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const [status, setStatus] = useState<"initializing" | "scanning" | "error" | "stopped">("initializing");
  const [errorMsg, setErrorMsg] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const elementId = "qr-reader-viewport";

  // Web Audio API beep sound for satisfying feedback
  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, ctx.currentTime); // Professional register beep
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch (e) {
      console.warn("Audio Context beep failed:", e);
    }
  };

  // Playback watchdog to prevent video from getting frozen on the first frame or during stream moves
  useEffect(() => {
    if (status !== "scanning" || !isOpen) return;

    let lastTime = -1;
    let freezeTicks = 0;

    const interval = setInterval(() => {
      const video = document.querySelector(`#${elementId} video`) as HTMLVideoElement | null;
      if (!video) return;

      const currentTime = video.currentTime;

      // Unpause if paused aggressively by the browser or container lifecycle
      if (video.paused && status === "scanning") {
        console.warn("[Watchdog] Camera video track paused by host. Programmatically unpausing...");
        video.play().catch((e) => console.warn("[Watchdog] Programmatic unpause failed:", e));
      }

      // If time does not advance while playing, we are stuck on a frozen frame
      if (currentTime === lastTime && currentTime > 0) {
        freezeTicks++;
        if (freezeTicks >= 3) { // Frozen for 1.5 seconds
          console.warn("[Watchdog] Video stream freeze detected! Forcing track kickstart...");
          freezeTicks = 0;
          
          video.setAttribute("playsinline", "true");
          video.setAttribute("webkit-playsinline", "true");
          video.setAttribute("muted", "true");
          video.muted = true;
          
          video.play()
            .then(() => {
              console.log("[Watchdog] Unfrozen stream played successfully.");
            })
            .catch((e) => {
              console.warn("[Watchdog] Unfreeze play attempt failed:", e);
              // Trigger a soft play resume direct command
              try {
                const stream = video.srcObject as MediaStream | null;
                const track = stream?.getVideoTracks?.()?.[0];
                if (track && track.readyState === "live") {
                  track.enabled = false;
                  track.enabled = true;
                }
              } catch (trackErr) {
                console.warn("[Watchdog] Failed to toggle tracks:", trackErr);
              }
            });
        }
      } else {
        freezeTicks = 0;
      }
      lastTime = currentTime;
    }, 500);

    return () => clearInterval(interval);
  }, [status, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      cleanupScanner();
      return;
    }

    setStatus("initializing");
    setErrorMsg("");

    // Setup micro timeout to ensure container is fully rendered in React virtual DOM
    const timer = setTimeout(() => {
      startScanner();
    }, 280);

    return () => {
      clearTimeout(timer);
      cleanupScanner();
    };
  }, [isOpen]);

  const cleanupScanner = async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
      } catch (err) {
        console.error("Failed to release camera clean-up hook:", err);
      } finally {
        scannerRef.current = null;
        setStatus("stopped");
      }
    }
    // Deep-clean the container DOM to purge lingering video buffers or frozen nodes
    const element = document.getElementById(elementId);
    if (element) {
      element.innerHTML = "";
    }
  };

  const startScanner = async (cameraId?: string) => {
    try {
      const element = document.getElementById(elementId);
      if (!element) {
        throw new Error("Embedded viewport engine error. Target missing.");
      }

      // Ensure target element is completely vacant before initialization
      element.innerHTML = "";

      const html5QrCode = new Html5Qrcode(elementId);
      scannerRef.current = html5QrCode;

      // Use target normalized resolution constraint boundaries to avoid locking down auxiliary 
      // depth/macro sensors or leaking heap buffers through high-res video feeds
      let cameraConfig: MediaTrackConstraints;
      if (cameraId) {
        cameraConfig = {
          deviceId: { exact: cameraId },
          width: { min: 640, ideal: 1024, max: 1280 },
          height: { min: 480, ideal: 768, max: 960 }
        };
      } else if (selectedCameraId) {
        cameraConfig = {
          deviceId: { exact: selectedCameraId },
          width: { min: 640, ideal: 1024, max: 1280 },
          height: { min: 480, ideal: 768, max: 960 }
        };
      } else {
        cameraConfig = {
          facingMode: "environment",
          width: { min: 640, ideal: 1024, max: 1280 },
          height: { min: 480, ideal: 768, max: 960 }
        };
      }

      setStatus("scanning");

      await html5QrCode.start(
        cameraConfig,
        {
          fps: 20,
          qrbox: (w, h) => {
            const size = Math.min(w, h) * 0.72;
            return { width: size, height: size };
          },
        },
        (decodedText) => {
          playBeep();
          onScanSuccess(decodedText);
          cleanupScanner();
          onClose();
        },
        () => {
          // Silent callback during idle scanning frames
        }
      );

      // Successfully connected. Query list of camera devices
      try {
        const devices = await Html5Qrcode.getCameras();
        setCameras(devices);

        // Fetch actual running track's ID to keep switches synchronous and prevent unaligned select lists
        const videoElement = document.querySelector(`#${elementId} video`) as HTMLVideoElement | null;
        if (videoElement) {
          videoElement.setAttribute("playsinline", "true");
          videoElement.setAttribute("webkit-playsinline", "true");
          videoElement.setAttribute("muted", "true");
          videoElement.muted = true;
          videoElement.play().catch(() => {});

          const activeStream = videoElement.srcObject as MediaStream | null;
          const activeTrack = activeStream?.getVideoTracks?.()?.[0];
          const trackSettings = activeTrack?.getSettings?.();
          if (trackSettings?.deviceId) {
            setSelectedCameraId(trackSettings.deviceId);
          } else if (!cameraId && !selectedCameraId && devices.length > 0) {
            const backCam = devices.find((d: any) =>
              d.label.toLowerCase().includes("back") ||
              d.label.toLowerCase().includes("environment") ||
              d.label.toLowerCase().includes("rear") ||
              d.label.toLowerCase().includes("lens")
            );
            setSelectedCameraId(backCam ? backCam.id : devices[0].id);
          }
        }
      } catch (err) {
        console.warn("Could not query full media devices post-startup:", err);
      }

    } catch (err: any) {
      console.warn("Camera initial start failed with given exact ID configuration. Retrying basic layout...", err);
      
      // Fallback try: If high constraints or specific ID locked up, fall back automatically to standard environment
      if (cameraId || selectedCameraId) {
        try {
          await cleanupScanner();
          setStatus("initializing");
          
          const element = document.getElementById(elementId);
          if (element) element.innerHTML = "";
          
          const fallbackQr = new Html5Qrcode(elementId);
          scannerRef.current = fallbackQr;
          setStatus("scanning");
          
          await fallbackQr.start(
            { facingMode: "environment" },
            {
              fps: 15,
              qrbox: (w, h) => {
                const size = Math.min(w, h) * 0.72;
                return { width: size, height: size };
              },
            },
            (decodedText) => {
              playBeep();
              onScanSuccess(decodedText);
              cleanupScanner();
              onClose();
            },
            () => {}
          );
          
          const videoElement = document.querySelector(`#${elementId} video`) as HTMLVideoElement | null;
          if (videoElement) {
            videoElement.setAttribute("playsinline", "true");
            videoElement.setAttribute("webkit-playsinline", "true");
            videoElement.setAttribute("muted", "true");
            videoElement.muted = true;
            videoElement.play().catch(() => {});
          }
          return;
        } catch (fallbackErr: any) {
          console.error("Camera absolute fallback failing:", fallbackErr);
          setErrorMsg(fallbackErr.message || "Failed to start camera device.");
          setStatus("error");
        }
      } else {
        setErrorMsg(
          err.message ||
            "Could not acquire hardware connection locks. Please permit camera overlay access."
        );
        setStatus("error");
      }
    }
  };

  const toggleCamera = async () => {
    if (cameras.length <= 1) return;
    const currentIdx = cameras.findIndex((c) => c.id === selectedCameraId);
    
    // Switch to next indexed lens
    const nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % cameras.length;
    const nextCameraId = cameras[nextIdx].id;
    
    setSelectedCameraId(nextCameraId);
    
    await cleanupScanner();
    setStatus("initializing");
    
    setTimeout(() => {
      startScanner(nextCameraId);
    }, 250);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in-fast">
      <div className="relative w-full max-w-sm bg-slate-900 border border-slate-700/70 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header toolbar */}
        <div className="p-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-900/40">
          <div className="flex items-center gap-2">
            <Camera className="h-4.5 w-4.5 text-emerald-400" />
            <h3 className="font-bold text-slate-150 text-xs tracking-wide uppercase">{title}</h3>
          </div>
          <div className="flex items-center gap-2">
            {/* Audio configuration */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition"
              title={soundEnabled ? "Disable tactile scan beep" : "Enable tactile scan beep"}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-rose-400" />}
            </button>
            {/* Close modal */}
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Live physical camera frame rendering scope */}
        <div className="relative flex-1 bg-slate-950 min-h-[280px] flex items-center justify-center overflow-hidden">
          {status === "initializing" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-400 z-10 bg-slate-950">
              <RefreshCw className="h-7 w-7 text-emerald-500 animate-spin" />
              <p className="text-[11px] text-slate-400 font-medium">Booting camera sensor array...</p>
            </div>
          )}

          {status === "error" && (
            <div className="absolute inset-0 p-5 flex flex-col items-center justify-center text-center gap-2.5 text-slate-400 z-20 bg-slate-950 overflow-y-auto">
              <AlertCircle className="h-8 w-8 text-rose-500 shrink-0" />
              <p className="text-xs font-semibold text-rose-300">Camera Access Blocked</p>
              
              <div className="bg-slate-900/90 border border-rose-950/70 p-3 rounded-lg max-w-[320px] text-left text-[10px] space-y-2 leading-relaxed text-slate-300">
                <p className="font-medium text-amber-300 underline underline-offset-2">How to fix in 3 quick steps:</p>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-350">
                  <li>
                    <span className="font-bold text-slate-100">Unlock Browser Block:</span> Click the <span className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-100">🔒 Lock</span> or settings icon in your browser's address bar to toggle <strong className="text-emerald-400">Camera permission to "Allow"</strong>.
                  </li>
                  <li>
                    <span className="font-bold text-slate-100">Use Standalone Mode:</span> If running inside the AI Studio frame preview, click the <span className="font-bold text-emerald-400 text-[11px] underline">Open in new tab</span> arrow in the top right header to bypass frame security limits.
                  </li>
                  <li>
                    <span className="font-bold text-slate-100">Reload Device:</span> After permitting access, tap retry below or refresh your browser tab.
                  </li>
                </ol>
              </div>

              <p className="text-[9px] text-slate-500 max-w-[280px] font-mono leading-tight break-words">
                System error: {errorMsg}
              </p>

              <div className="flex gap-2 shrink-0 mt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStatus("initializing");
                    setTimeout(() => startScanner(), 100);
                  }}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-550 text-white text-[10px] rounded-lg font-bold transition cursor-pointer shadow-md"
                >
                  Retry Connection
                </button>
                <button
                  type="button"
                  onClick={() => {
                    // Try to open development app url in secondary window as ultimate rescue flow so the security prompts are direct.
                    window.open(window.location.href, "_blank");
                  }}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 text-[10px] rounded-lg border border-slate-700 font-bold transition cursor-pointer"
                >
                  Open in New Tab ↗
                </button>
              </div>
            </div>
          )}

          {/* Mount Hook Target Container for html5-qrcode output */}
          <div id={elementId} className="w-full h-full min-h-[280px] bg-slate-950"></div>

          {/* Beautiful retro and futuristic laser HUD overlays */}
          {status === "scanning" && (
            <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4">
              {/* Overlay reticle */}
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center">
                <div className="relative w-40 h-40 border border-emerald-500/10 rounded-lg bg-slate-950/20">
                  {/* Glowing hardware scope corners */}
                  <div className="absolute -top-[1.5px] -left-[1.5px] w-5 h-5 border-t-2 border-l-2 border-emerald-400 rounded-tl"></div>
                  <div className="absolute -top-[1.5px] -right-[1.5px] w-5 h-5 border-t-2 border-r-2 border-emerald-400 rounded-tr"></div>
                  <div className="absolute -bottom-[1.5px] -left-[1.5px] w-5 h-5 border-b-2 border-l-2 border-emerald-400 rounded-bl"></div>
                  <div className="absolute -bottom-[1.5px] -right-[1.5px] w-5 h-5 border-b-2 border-r-2 border-emerald-400 rounded-br"></div>

                  {/* Horizontal cycling vector scanning line */}
                  <div className="absolute inset-x-0 h-[1.5px] bg-emerald-400/90 shadow-[0_0_8px_rgba(52,211,153,1)] animate-sweep-laser"></div>
                </div>
              </div>

              {/* Instructional overlay label */}
              <div className="w-fit text-center z-10 bg-slate-900/80 border border-slate-800/80 px-2.5 py-1 rounded text-[9px] text-slate-300 max-w-[220px] mx-auto pointer-events-auto shadow-md">
                Fit barcode or grocery product label inside the borders
              </div>

              {cameras.length > 1 && (
                <button
                  type="button"
                  onClick={toggleCamera}
                  className="mx-auto mt-auto px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-[10px] rounded-lg shadow-lg flex items-center gap-1.5 z-10 pointer-events-auto transition cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" /> Switch Camera View
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer info metadata */}
        <div className="px-4 py-2.5 bg-slate-900/90 border-t border-slate-800 flex justify-between items-center text-[9px] text-slate-400 font-mono">
          <span>Lens Status: Active</span>
          <span>UPC, EAN, Code128, QR</span>
        </div>
      </div>

      <style>{`
        @keyframes sweep-laser {
          0% { top: 0%; opacity: 0.9; }
          50% { top: 100%; opacity: 0.9; }
          100% { top: 0%; opacity: 0.9; }
        }
        .animate-sweep-laser {
          animation: sweep-laser 2.2s infinite linear;
        }
        .animate-fade-in-fast {
          animation: fadeInFast 0.15s ease-out forwards;
        }
        @keyframes fadeInFast {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        #qr-reader-viewport video {
          object-fit: cover !important;
          width: 100% !important;
          height: 100% !important;
          min-height: 280px;
        }
      `}</style>
    </div>
  );
}
