import React, { useState, useEffect, useRef, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  Stage,
  PerspectiveCamera,
  Environment,
  useGLTF,
} from "@react-three/drei";
import {
  Camera,
  Upload,
  Smartphone,
  Monitor,
  Box,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  Maximize2,
} from "lucide-react";

// --- Placeholder for the 3D Model ---
// In a real app, this loads the .glb file from your backend
function MeshModel({ url }) {
  try {
    const { scene } = useGLTF(
      url ||
        "https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/duck/model.gltf",
    );
    return <primitive object={scene} scale={1.5} />;
  } catch (e) {
    return (
      <mesh>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="hotpink" wireframe />
      </mesh>
    );
  }
}

export default function App() {
  const [view, setView] = useState("landing"); // landing, mobile_capture, desktop_viewer
  const [status, setStatus] = useState("idle"); // idle, uploading, processing, done
  const [progress, setProgress] = useState(0);
  const [activeModel, setActiveModel] = useState(null);
  const videoRef = useRef(null);
  const [isRecording, setIsRecording] = useState(false);

  // Auto-detect view based on screen width for a better "Hackathon" demo
  useEffect(() => {
    if (window.innerWidth < 768 && view === "landing") {
      setView("mobile_capture");
    }
  }, [view]);

  const startCapture = () => {
    setStatus("uploading");
    let p = 0;
    const interval = setInterval(() => {
      p += 2;
      setProgress(p);
      if (p === 30) setStatus("processing");
      if (p >= 100) {
        clearInterval(interval);
        setStatus("done");
        setActiveModel(true);
      }
    }, 150);
  };

  // --- SUB-VIEWS ---

  const LandingPage = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-slate-950">
      <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center mb-8 shadow-2xl shadow-blue-500/20">
        <Box size={40} className="text-white" />
      </div>
      <h1 className="text-4xl font-black text-white mb-4 italic tracking-tight">
        GeoMesh<span className="text-blue-500">.io</span>
      </h1>
      <p className="text-slate-400 max-w-md mb-12">
        Pure geometry-based 3D reconstruction. No AI training. No datasets. Just
        math.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
        <button
          onClick={() => setView("mobile_capture")}
          className="flex items-center justify-between p-6 bg-slate-900 border border-slate-800 rounded-2xl hover:border-blue-500 transition-all text-left"
        >
          <div>
            <Smartphone className="text-blue-500 mb-2" />
            <h3 className="text-white font-bold text-lg">Mobile Scanner</h3>
            <p className="text-slate-500 text-sm">Capture & upload video</p>
          </div>
          <ChevronRight className="text-slate-700" />
        </button>

        <button
          onClick={() => setView("desktop_viewer")}
          className="flex items-center justify-between p-6 bg-slate-900 border border-slate-800 rounded-2xl hover:border-blue-500 transition-all text-left"
        >
          <div>
            <Monitor className="text-green-500 mb-2" />
            <h3 className="text-white font-bold text-lg">Desktop Viewer</h3>
            <p className="text-slate-500 text-sm">Inspect 3D Models</p>
          </div>
          <ChevronRight className="text-slate-700" />
        </button>
      </div>
    </div>
  );

  const MobileCapture = () => (
    <div className="flex flex-col min-h-screen bg-black text-white">
      <div className="p-4 flex justify-between items-center border-b border-white/10">
        <button
          onClick={() => setView("landing")}
          className="text-slate-400 text-sm"
        >
          Cancel
        </button>
        <span className="font-bold text-sm uppercase tracking-widest">
          Scanner Node
        </span>
        <div className="w-8" />
      </div>

      <div className="flex-1 relative flex items-center justify-center bg-slate-900 overflow-hidden">
        {status === "idle" ? (
          <div className="text-center p-8">
            <div className="w-16 h-16 rounded-full border-2 border-white/20 flex items-center justify-center mx-auto mb-4">
              <Camera className="text-white" />
            </div>
            <p className="text-sm text-slate-400 mb-6 uppercase tracking-wider">
              Instructions
            </p>
            <ul className="text-left text-xs space-y-3 text-slate-300 max-w-xs mx-auto">
              <li className="flex gap-2 items-start">
                <CheckCircle size={14} className="text-blue-500 mt-0.5" /> Move
                slowly around the object.
              </li>
              <li className="flex gap-2 items-start">
                <CheckCircle size={14} className="text-blue-500 mt-0.5" /> Keep
                the object in the center.
              </li>
              <li className="flex gap-2 items-start">
                <CheckCircle size={14} className="text-blue-500 mt-0.5" /> Use a
                well-lit room.
              </li>
            </ul>
          </div>
        ) : (
          <div className="text-center p-8 w-full max-w-xs">
            <Loader2
              className={`w-12 h-12 text-blue-500 mx-auto mb-4 ${status === "processing" ? "animate-spin" : ""}`}
            />
            <h2 className="text-xl font-bold mb-2 uppercase tracking-tighter">
              {status === "uploading" ? "Uploading..." : "Processing..."}
            </h2>
            <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
              <div
                className="bg-blue-500 h-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-500 mt-4 uppercase font-medium">
              Stage:{" "}
              {status === "uploading"
                ? "Syncing Video Data"
                : "COLMAP: SIFT Feature Extraction"}
            </p>
          </div>
        )}
      </div>

      <div className="p-10 flex justify-center items-center bg-slate-950">
        {status === "idle" ? (
          <button
            onClick={startCapture}
            className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center group active:scale-95 transition-transform"
          >
            <div className="w-16 h-16 bg-red-600 rounded-full group-hover:scale-90 transition-transform" />
          </button>
        ) : status === "done" ? (
          <button
            onClick={() => setView("desktop_viewer")}
            className="w-full bg-blue-600 py-4 rounded-xl font-bold uppercase tracking-widest text-sm"
          >
            Open in Desktop Viewer
          </button>
        ) : (
          <p className="text-slate-500 text-xs italic">
            Do not close this window
          </p>
        )}
      </div>
    </div>
  );

  const DesktopViewer = () => (
    <div className="flex h-screen bg-slate-950 text-white overflow-hidden">
      {/* Sidebar */}
      <aside className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col p-6">
        <div
          className="flex items-center gap-2 mb-10 cursor-pointer"
          onClick={() => setView("landing")}
        >
          <Box className="text-blue-500" size={24} />
          <h2 className="text-xl font-black">GeoMesh</h2>
        </div>

        <div className="flex-1">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
            Your Reconstructions
          </h3>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                onClick={() => (i === 1 ? setActiveModel(true) : null)}
                className={`p-4 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${i === 1 ? "bg-blue-600/10 border-blue-600/50" : "bg-slate-800 border-slate-700 opacity-50"}`}
              >
                <div className="w-10 h-10 bg-slate-700 rounded-lg flex items-center justify-center">
                  <Box
                    size={18}
                    className={i === 1 ? "text-blue-400" : "text-slate-500"}
                  />
                </div>
                <div>
                  <p className="text-sm font-bold">
                    Project_{i < 10 ? "0" + i : i}
                  </p>
                  <p className="text-[10px] text-slate-500 uppercase">
                    {i === 1 ? "Verified Mesh" : "Archived"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-auto p-4 bg-slate-800 rounded-xl border border-slate-700">
          <p className="text-xs text-slate-400 flex items-center gap-2">
            <Smartphone size={14} className="text-green-500" /> Phone Connected
          </p>
        </div>
      </aside>

      {/* Main Viewport */}
      <main className="flex-1 relative flex flex-col">
        {/* Top Header */}
        <header className="p-4 bg-slate-900/50 border-b border-slate-800 flex justify-between items-center backdrop-blur-md">
          <div className="flex items-center gap-4">
            <h1 className="text-sm font-bold uppercase tracking-wider">
              Viewport: Active Reconstruction
            </h1>
            <span className="bg-green-500/10 text-green-500 text-[10px] px-2 py-0.5 rounded border border-green-500/20 font-bold uppercase">
              SFM Pipeline Stable
            </span>
          </div>
          <div className="flex gap-2">
            <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors">
              <RefreshCw size={18} />
            </button>
            <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors">
              <Maximize2 size={18} />
            </button>
          </div>
        </header>

        {/* 3D Canvas */}
        <div className="flex-1 bg-black">
          {activeModel ? (
            <Canvas shadows dpr={[1, 2]}>
              <PerspectiveCamera makeDefault position={[3, 3, 3]} fov={50} />
              <Suspense fallback={null}>
                <Stage
                  environment="city"
                  intensity={0.5}
                  contactShadow={{ opacity: 0.4, blur: 2 }}
                >
                  <MeshModel />
                </Stage>
                <Environment preset="night" />
              </Suspense>
              <OrbitControls makeDefault />
            </Canvas>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-700">
              <Box size={60} className="mb-4 opacity-10 animate-pulse" />
              <p className="text-sm font-medium">Select a project to render</p>
            </div>
          )}
        </div>

        {/* Bottom Metadata */}
        <footer className="p-4 bg-slate-900 border-t border-slate-800 grid grid-cols-4 gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase font-bold">
              Geometry
            </span>
            <span className="text-sm font-mono">142,903 Tris</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase font-bold">
              Algorithm
            </span>
            <span className="text-sm font-mono">Structure-from-Motion</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase font-bold">
              Scaling
            </span>
            <span className="text-sm font-mono">1.00 : 1.00 (Metric)</span>
          </div>
          <div className="flex flex-col items-end justify-center">
            <button className="bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-lg text-xs font-bold uppercase transition-all shadow-lg shadow-blue-600/20">
              Export GLTF
            </button>
          </div>
        </footer>
      </main>
    </div>
  );

  return (
    <div className="antialiased selection:bg-blue-500/30">
      {view === "landing" && <LandingPage />}
      {view === "mobile_capture" && <MobileCapture />}
      {view === "desktop_viewer" && <DesktopViewer />}
    </div>
  );
}
