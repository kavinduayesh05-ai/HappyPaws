"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Client, type IMessage, type StompSubscription } from "@stomp/stompjs";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export function useStomp() {
  const ref = useRef<Client | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("hp_token");
    if (!token) return;
    const client = new Client({
      brokerURL: `${BASE.replace(/^http/, "ws")}/ws`,
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 4000,
      onConnect: () => setConnected(true),
      onDisconnect: () => setConnected(false),
      onWebSocketClose: () => setConnected(false),
      onStompError: () => setConnected(false),
    });
    client.activate();
    ref.current = client;
    return () => {
      ref.current = null;
      void client.deactivate();
    };
  }, []);

  const subscribe = useCallback(<T>(destination: string, handler: (body: T) => void): StompSubscription | null => {
    const c = ref.current;
    if (!c || !c.connected) return null;
    return c.subscribe(destination, (msg: IMessage) => {
      let body: T;
      try {
        body = JSON.parse(msg.body) as T;
      } catch {
        body = undefined as T;
      }
      handler(body);
    });
  }, []);

  return { connected, subscribe };
}
