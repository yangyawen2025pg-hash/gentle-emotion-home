import { useEffect, useRef } from "react";
import { Camera } from "@mediapipe/camera_utils";
import { Hands } from "@mediapipe/hands";

const CIRCLE_WINDOW_MS = 1800;
const CIRCLE_MIN_ROTATION = Math.PI * 1.45;
const CIRCLE_MIN_RADIUS = 0.055;
const CIRCLE_COOLDOWN_MS = 950;
const TAP_COOLDOWN_MS = 420;
const TAP_WINDOW_MS = 1000;
const EXPAND_RATIO = 1.18;
const RECOVER_RATIO = 0.93;

// A stable palm center is enough for the MVP swipe interaction.
function palmCenter(landmarks) {
  const points = [0, 5, 9, 13, 17].map((index) => landmarks[index]);
  return points.reduce((acc, point) => ({ x: acc.x + point.x / points.length, y: acc.y + point.y / points.length }), { x: 0, y: 0 });
}

function palmSize(landmarks) {
  const wrist = landmarks[0];
  const middle = landmarks[9];
  const dx = wrist.x - middle.x;
  const dy = wrist.y - middle.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export default function GestureCamera({
  active,
  canDraw,
  canReveal,
  onShuffleCircle,
  onForwardTap,
  onDoubleForwardTap,
  onHandDetected,
  onMessage
}) {
  const videoRef = useRef(null);
  const cameraRef = useRef(null);
  const latestRef = useRef({
    canDraw,
    canReveal,
    onShuffleCircle,
    onForwardTap,
    onDoubleForwardTap,
    onHandDetected,
    onMessage
  });
  const pathRef = useRef([]);
  const lastCircleAtRef = useRef(0);
  const lastTapAtRef = useRef(0);
  const tapTimesRef = useRef([]);
  const tapPhaseRef = useRef("idle");
  const tapBaselineRef = useRef(null);
  const tapPeakRef = useRef(0);

  latestRef.current = {
    canDraw,
    canReveal,
    onShuffleCircle,
    onForwardTap,
    onDoubleForwardTap,
    onHandDetected,
    onMessage
  };

  function detectClockwiseCircle(samples) {
    if (samples.length < 12) return false;
    const xs = samples.map((sample) => sample.x);
    const ys = samples.map((sample) => sample.y);
    const centerX = xs.reduce((sum, value) => sum + value, 0) / xs.length;
    const centerY = ys.reduce((sum, value) => sum + value, 0) / ys.length;
    const width = Math.max(...xs) - Math.min(...xs);
    const height = Math.max(...ys) - Math.min(...ys);
    const radius = Math.min(width, height) / 2;
    if (radius < CIRCLE_MIN_RADIUS || width / Math.max(height, 0.001) > 2.4 || height / Math.max(width, 0.001) > 2.4) {
      return false;
    }

    let rotation = 0;
    for (let index = 1; index < samples.length; index += 1) {
      const previous = Math.atan2(samples[index - 1].y - centerY, samples[index - 1].x - centerX);
      const current = Math.atan2(samples[index].y - centerY, samples[index].x - centerX);
      let delta = current - previous;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      rotation += delta;
    }

    // Camera coordinates use a downward y-axis, so positive angle accumulation means clockwise motion.
    return rotation > CIRCLE_MIN_ROTATION;
  }

  useEffect(() => {
    if (!active) return undefined;
    let hands;
    let disposed = false;

    async function setupCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        latestRef.current.onMessage("这个浏览器暂时不支持摄像头，你可以使用手动按钮完成占卜。");
        return;
      }

      try {
        hands = new Hands({
          locateFile: (file) => `/mediapipe/hands/${file}`
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 0,
          selfieMode: true,
          minDetectionConfidence: 0.55,
          minTrackingConfidence: 0.5
        });

        // MediaPipe calls this for every processed frame; gesture math is kept lightweight.
        hands.onResults((results) => {
          if (disposed) return;
          const landmarks = results.multiHandLandmarks?.[0];
          latestRef.current.onHandDetected(Boolean(landmarks));
          if (!landmarks) {
            pathRef.current = [];
            tapPhaseRef.current = "idle";
            tapBaselineRef.current = null;
            tapPeakRef.current = 0;
            return;
          }

          const now = Date.now();
          const center = palmCenter(landmarks);
          const size = palmSize(landmarks);

          pathRef.current = [...pathRef.current, { ...center, time: now }].filter((sample) => now - sample.time < CIRCLE_WINDOW_MS);

          if (now - lastCircleAtRef.current > CIRCLE_COOLDOWN_MS && detectClockwiseCircle(pathRef.current)) {
            lastCircleAtRef.current = now;
            pathRef.current = [];
            latestRef.current.onShuffleCircle();
          }

          // Forward tap: palm gets noticeably larger, then returns close to its baseline size.
          tapBaselineRef.current = tapBaselineRef.current == null
            ? size
            : tapBaselineRef.current * 0.92 + size * 0.08;

          if (tapPhaseRef.current === "idle" && size > tapBaselineRef.current * EXPAND_RATIO) {
            tapPhaseRef.current = "expanded";
            tapPeakRef.current = size;
          }

          if (tapPhaseRef.current === "expanded") {
            tapPeakRef.current = Math.max(tapPeakRef.current, size);
            if (size < tapPeakRef.current * RECOVER_RATIO && now - lastTapAtRef.current > TAP_COOLDOWN_MS) {
              lastTapAtRef.current = now;
              tapPhaseRef.current = "idle";
              tapBaselineRef.current = size;
              tapPeakRef.current = 0;

              if (latestRef.current.canReveal) {
                tapTimesRef.current = tapTimesRef.current.filter((time) => now - time < TAP_WINDOW_MS);
                tapTimesRef.current.push(now);
                if (tapTimesRef.current.length >= 2) {
                  tapTimesRef.current = [];
                  latestRef.current.onDoubleForwardTap();
                }
              } else if (latestRef.current.canDraw) {
                tapTimesRef.current = [];
                latestRef.current.onForwardTap();
              }
            }
          }
        });

        cameraRef.current = new Camera(videoRef.current, {
          onFrame: async () => {
            if (!disposed && videoRef.current) {
              await hands.send({ image: videoRef.current });
            }
          },
          width: 640,
          height: 480
        });

        await cameraRef.current.start();
        latestRef.current.onMessage("");
      } catch (error) {
        console.error(error);
        latestRef.current.onHandDetected(false);
        latestRef.current.onMessage("摄像头或手势识别加载失败，你仍然可以使用手动按钮完成占卜。");
      }
    }

    setupCamera();

    return () => {
      disposed = true;
      latestRef.current.onHandDetected(false);
      cameraRef.current?.stop();
      hands?.close();
      const stream = videoRef.current?.srcObject;
      stream?.getTracks?.().forEach((track) => track.stop());
    };
  }, [active]);

  return (
    <aside className="camera-preview" aria-label="摄像头预览">
      <video ref={videoRef} autoPlay playsInline muted />
      <span className="camera-label">手势感应中</span>
      <div className="camera-frame" />
    </aside>
  );
}
