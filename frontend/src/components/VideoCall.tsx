"use client";

import { WS } from "@/lib/config";
import { useEffect, useRef, useState } from "react";

type SignalMessage =
  | { type: "peer-joined" }
  | RTCSessionDescriptionInit
  | {
      type: "ice";
      candidate: RTCIceCandidateInit;
    }
  | { type: "peer-left" };

export default function VideoCall({ sessionId }: { sessionId: string }) {
  const myVideo = useRef<HTMLVideoElement>(null);
  const theirVideo = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const peer = useRef<RTCPeerConnection | null>(null);

  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [note, setNote] = useState("Waiting for the other person...");

  useEffect(() => {
    let closed = false;
    let ws: WebSocket | null = null;

    // Capture the video elements for reliable cleanup.
    const localVideoElement = myVideo.current;
    const remoteVideoElement = theirVideo.current;

    function newPeer() {
      peer.current?.close();

      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
        ],
      });

      const localStream = stream.current;

      if (localStream) {
        localStream.getTracks().forEach((track) => {
          pc.addTrack(track, localStream);
        });
      }

      pc.onicecandidate = (event) => {
        if (event.candidate && ws?.readyState === WebSocket.OPEN) {
          ws.send(
            JSON.stringify({
              type: "ice",
              candidate: event.candidate,
            })
          );
        }
      };

      pc.ontrack = (event) => {
        if (remoteVideoElement) {
          remoteVideoElement.srcObject = event.streams[0];
        }

        setNote("Connected");
      };

      peer.current = pc;

      return pc;
    }

    async function handle(msg: SignalMessage) {
      if ("type" in msg && msg.type === "peer-joined") {
        const pc = newPeer();

        await pc.setLocalDescription(await pc.createOffer());

        if (ws?.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(pc.localDescription));
        }
      } else if ("type" in msg && msg.type === "offer") {
        const pc = newPeer();

        await pc.setRemoteDescription(msg);

        await pc.setLocalDescription(await pc.createAnswer());

        if (ws?.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(pc.localDescription));
        }
      } else if ("type" in msg && msg.type === "answer") {
        await peer.current?.setRemoteDescription(msg);
      } else if ("type" in msg && msg.type === "ice") {
        await peer.current?.addIceCandidate(msg.candidate);
      } else if ("type" in msg && msg.type === "peer-left") {
        if (remoteVideoElement) {
          remoteVideoElement.srcObject = null;
        }

        setNote("The other person left");
      }
    }

    async function start() {
      const media = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      if (closed) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }

      stream.current = media;

      if (localVideoElement) {
        localVideoElement.srcObject = media;
      }

      const token = localStorage.getItem("access_token");

      if (!token) {
        setNote("Please log in to start the video call.");
        media.getTracks().forEach((track) => track.stop());
        stream.current = null;
        return;
      }

      ws = new WebSocket(
        `${WS}/ws/signal/${sessionId}?token=${encodeURIComponent(token)}`
      );

      let queue = Promise.resolve();

      ws.onmessage = (event) => {
        queue = queue
          .then(() => {
            const message = JSON.parse(
              event.data as string
            ) as SignalMessage;

            return handle(message);
          })
          .catch((error: unknown) => {
            console.error("Signaling error:", error);
          });
      };
    }

    start().catch((error: unknown) => {
      console.error("Video call startup error:", error);
      setNote("Allow camera and microphone, then reload.");
    });

    return () => {
      closed = true;

      ws?.close();
      peer.current?.close();

      stream.current?.getTracks().forEach((track) => {
        track.stop();
      });

      stream.current = null;
      peer.current = null;

      if (localVideoElement) {
        localVideoElement.srcObject = null;
      }

      if (remoteVideoElement) {
        remoteVideoElement.srcObject = null;
      }
    };
  }, [sessionId]);

  function toggle(kind: "audio" | "video", on: boolean) {
    stream.current
      ?.getTracks()
      .filter((track) => track.kind === kind)
      .forEach((track) => {
        track.enabled = on;
      });

    if (kind === "audio") {
      setMic(on);
    } else {
      setCam(on);
    }
  }

  async function shareScreen() {
    const sender = peer.current
      ?.getSenders()
      .find((item) => item.track?.kind === "video");

    if (!sender) {
      setNote("Connect to another participant before sharing your screen.");
      return;
    }

    try {
      const screen = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });

      const screenTrack = screen.getVideoTracks()[0];

      if (!screenTrack) return;

      await sender.replaceTrack(screenTrack);

      screenTrack.onended = () => {
        const cameraTrack = stream.current?.getVideoTracks()[0];

        if (cameraTrack) {
          void sender.replaceTrack(cameraTrack);
        }
      };
    } catch {
      setNote("Screen sharing was cancelled or unavailable.");
    }
  }

  const button = "rounded border px-2 py-1 text-black";

  return (
    <div>
      <video
        ref={theirVideo}
        autoPlay
        playsInline
        className="w-full rounded bg-black"
      />

      <video
        ref={myVideo}
        autoPlay
        playsInline
        muted
        className="mt-1 w-32 rounded bg-black"
      />

      <p className="text-sm text-gray-600">{note}</p>

      <div className="flex gap-2">
        <button
          className={button}
          onClick={() => toggle("audio", !mic)}
        >
          {mic ? "Mute" : "Unmute"}
        </button>

        <button
          className={button}
          onClick={() => toggle("video", !cam)}
        >
          {cam ? "Camera off" : "Camera on"}
        </button>

        <button className={button} onClick={shareScreen}>
          Share screen
        </button>
      </div>
    </div>
  );
}