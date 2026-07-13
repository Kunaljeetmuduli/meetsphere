import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Camera, CameraOff, LoaderCircle, Mic, Phone, PhoneOff, RefreshCw, ShieldCheck } from "lucide-react";

import {
  StreamVideo,
  StreamVideoClient,
  StreamCall,
  CallControls,
  SpeakerLayout,
  StreamTheme,
  CallingState,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import "@stream-io/video-react-sdk/dist/css/styles.css";

import BrandLogo from "@/components/BrandLogo";
import PageLoader from "@/components/PageLoader";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useAuthUser from "@/hooks/useAuthUser";
import { authorizeVideoCall } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const PreCallLobby = ({ onJoin, onLeave }) => {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [devices, setDevices] = useState({ cameras: [], microphones: [] });
  const [cameraId, setCameraId] = useState("");
  const [microphoneId, setMicrophoneId] = useState("");
  const [permissionError, setPermissionError] = useState("");
  const [loading, setLoading] = useState(true);
  const [permissionAttempt, setPermissionAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const prepare = async () => {
      setLoading(true);
      setPermissionError("");
      try {
        const media = await navigator.mediaDevices.getUserMedia({
          video: cameraId ? { deviceId: { exact: cameraId } } : true,
          audio: microphoneId ? { deviceId: { exact: microphoneId } } : true,
        });
        if (!active) { media.getTracks().forEach((track) => track.stop()); return; }
        setStream((previous) => { previous?.getTracks().forEach((track) => track.stop()); return media; });
        if (videoRef.current) videoRef.current.srcObject = media;
        const available = await navigator.mediaDevices.enumerateDevices();
        setDevices({ cameras: available.filter((device) => device.kind === "videoinput"), microphones: available.filter((device) => device.kind === "audioinput") });
      } catch (error) {
        setPermissionError(error.name === "NotAllowedError" ? "Camera or microphone permission was denied. Allow access in your browser settings and try again." : "MeetSphere could not access your camera and microphone.");
      } finally {
        if (active) setLoading(false);
      }
    };
    prepare();
    return () => { active = false; };
  }, [cameraId, microphoneId, permissionAttempt]);

  useEffect(() => () => stream?.getTracks().forEach((track) => track.stop()), [stream]);

  return (
    <main className="min-h-dvh bg-sidebar text-sidebar-foreground">
      <header className="border-b border-sidebar-border bg-sidebar"><div className="mx-auto flex h-16 max-w-[1280px] items-center px-4 sm:px-7"><BrandLogo /></div></header>
      <div className="mx-auto grid max-w-[1280px] gap-8 px-4 py-8 sm:px-7 lg:grid-cols-[minmax(0,1.45fr)_380px] lg:gap-10 lg:py-12">
        <div className="relative aspect-video overflow-hidden rounded-lg border border-sidebar-border bg-black text-white shadow-xl">
          <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
          {loading && <div className="absolute inset-0 grid place-items-center"><LoaderCircle className="animate-spin" /></div>}
          {!loading && permissionError && <div className="absolute inset-0 grid place-items-center"><CameraOff className="size-10 opacity-70" /></div>}
          <span className="absolute bottom-3 left-3 rounded-md bg-black/75 px-2.5 py-1.5 text-xs font-semibold text-white">Camera preview</span>
        </div>
        <section className="self-start lg:border-l lg:border-sidebar-border lg:pl-9">
          <p className="flex items-center gap-2 text-sm font-semibold text-lime"><ShieldCheck className="size-4" />Private member-only call</p>
          <h1 className="mt-2 text-[28px] font-bold leading-tight">Ready to join?</h1>
          <p className="mt-2 text-sm leading-6 text-sidebar-muted">Check your camera and microphone before entering the conversation.</p>
          {permissionError && <Alert variant="destructive" className="mt-5"><CameraOff /><AlertTitle>Device access needed</AlertTitle><AlertDescription className="space-y-3"><p>{permissionError}</p><Button variant="outline" size="sm" onClick={() => setPermissionAttempt((value) => value + 1)}><RefreshCw />Try device access again</Button></AlertDescription></Alert>}
          <div className="mt-6 space-y-4">
            <div className="space-y-2"><Label>Camera</Label><Select value={cameraId || "default"} onValueChange={(value) => setCameraId(value === "default" ? "" : value)}><SelectTrigger><Camera /><SelectValue placeholder="Default camera" /></SelectTrigger><SelectContent><SelectItem value="default">Default camera</SelectItem>{devices.cameras.map((device, index) => <SelectItem key={device.deviceId} value={device.deviceId}>{device.label || `Camera ${index + 1}`}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label>Microphone</Label><Select value={microphoneId || "default"} onValueChange={(value) => setMicrophoneId(value === "default" ? "" : value)}><SelectTrigger><Mic /><SelectValue placeholder="Default microphone" /></SelectTrigger><SelectContent><SelectItem value="default">Default microphone</SelectItem>{devices.microphones.map((device, index) => <SelectItem key={device.deviceId} value={device.deviceId}>{device.label || `Microphone ${index + 1}`}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <div className="mt-7 flex gap-2 border-t border-sidebar-border pt-5"><Button variant="outline" className="border-sidebar-border bg-sidebar-accent text-sidebar-foreground hover:bg-sidebar-accent/75" onClick={onLeave}><PhoneOff />Leave</Button><Button variant="cobalt" className="flex-1" disabled={Boolean(permissionError) || loading} onClick={() => { stream?.getTracks().forEach((track) => track.stop()); onJoin({ cameraId, microphoneId }); }}>Join call</Button></div>
        </section>
      </div>
    </main>
  );
};

const CallState = ({ title, description, primaryAction, primaryLabel, secondaryAction, secondaryLabel = "Return to messages", loading = false }) => (
  <main className="grid min-h-dvh place-items-center bg-sidebar px-5 py-10 text-sidebar-foreground">
    <section className="w-full max-w-lg text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-lg border border-sidebar-border bg-sidebar-accent text-lime">{loading ? <LoaderCircle className="animate-spin" /> : <Phone className="size-5" />}</span>
      <h1 className="mt-5 text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-sidebar-muted">{description}</p>
      <div className="mt-6 flex flex-col-reverse justify-center gap-2 sm:flex-row">
        {secondaryAction && <Button variant="outline" onClick={secondaryAction}><PhoneOff />{secondaryLabel}</Button>}
        {primaryAction && <Button onClick={primaryAction} disabled={loading}>{primaryLabel === "Try again" && <RefreshCw />}{primaryLabel}</Button>}
      </div>
    </section>
  </main>
);

const CallPage = () => {
  const { id: callId } = useParams();
  const navigate = useNavigate();
  const { authUser, isLoading } = useAuthUser();
  const [joined, setJoined] = useState(false);
  const [client, setClient] = useState(null);
  const [call, setCall] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [joinError, setJoinError] = useState("");
  const [callEnded, setCallEnded] = useState(false);
  const [joinAttempt, setJoinAttempt] = useState(0);
  const [selectedDevices, setSelectedDevices] = useState({ cameraId: "", microphoneId: "" });
  const access = useQuery({ queryKey: queryKeys.callAccess(callId), queryFn: () => authorizeVideoCall(callId), enabled: Boolean(authUser && callId), retry: false });

  useEffect(() => {
    if (!joined || !access.data?.token || !authUser || !STREAM_API_KEY) return undefined;
    let active = true;
    const videoClient = new StreamVideoClient({ apiKey: STREAM_API_KEY, user: { id: authUser._id, name: authUser.fullName, image: authUser.profilePic }, token: access.data.token });
    const callInstance = videoClient.call("default", callId);
    setIsConnecting(true);
    setJoinError("");
    const connect = async () => {
      try {
        if (selectedDevices.cameraId) await callInstance.camera.select(selectedDevices.cameraId);
        if (selectedDevices.microphoneId) await callInstance.microphone.select(selectedDevices.microphoneId);
        await callInstance.join();
        if (active) { setClient(videoClient); setCall(callInstance); }
      } catch {
        if (active) setJoinError("MeetSphere could not connect to this call. Check your connection and try again.");
      } finally {
        if (active) setIsConnecting(false);
      }
    };
    connect();
    return () => { active = false; callInstance.leave().catch(() => {}); videoClient.disconnectUser?.().catch(() => {}); };
  }, [access.data?.token, authUser, callId, joined, joinAttempt, selectedDevices.cameraId, selectedDevices.microphoneId]);

  const retryJoin = () => {
    setClient(null);
    setCall(null);
    setJoinError("");
    setCallEnded(false);
    setJoinAttempt((value) => value + 1);
  };

  if (isLoading || access.isLoading) return <PageLoader />;
  if (access.isError) return <div className="grid min-h-dvh place-items-center bg-sidebar px-6 text-center text-sidebar-foreground"><div><h1 className="text-xl font-semibold">Call unavailable</h1><p className="mt-2 text-sm text-sidebar-muted">This call may have ended, or you are not a member.</p><Button className="mt-5" onClick={() => navigate("/messages")}>Return to messages</Button></div></div>;
  if (!STREAM_API_KEY) return <CallState title="Video calls are not configured" description="Add the Stream API key to the frontend environment before using video calls." secondaryAction={() => navigate("/messages")} />;
  if (!joined) return <PreCallLobby onJoin={(devices) => { setSelectedDevices(devices); setJoined(true); }} onLeave={() => navigate("/messages")} />;
  if (joinError) return <CallState title="Could not join the call" description={joinError} primaryAction={retryJoin} primaryLabel="Try again" secondaryAction={() => navigate("/messages")} />;
  if (callEnded) return <CallState title="Call ended" description="You left the conversation. You can rejoin while the call is still available." primaryAction={retryJoin} primaryLabel="Rejoin call" secondaryAction={() => navigate("/messages")} />;
  if (isConnecting || !client || !call) return <CallState loading title="Connecting to your call" description="Setting up a private video session and checking the connection." secondaryAction={() => navigate("/messages")} />;

  return <div className="h-dvh bg-foreground"><StreamVideo client={client}><StreamCall call={call}><CallContent onEnded={() => setCallEnded(true)} /></StreamCall></StreamVideo></div>;
};

const CallContent = ({ onEnded }) => {
  const { useCallCallingState } = useCallStateHooks();
  const callingState = useCallCallingState();
  useEffect(() => { if (callingState === CallingState.LEFT) onEnded(); }, [callingState, onEnded]);
  return <StreamTheme><SpeakerLayout /><CallControls /></StreamTheme>;
};

export default CallPage;
