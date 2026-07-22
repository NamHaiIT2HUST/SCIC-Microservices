import type { SensorAndPathUpdateMessage } from '../types';
import { WS_URL } from './apiClient';

const HEARTBEAT_INTERVAL_MS = 30_000;
const RECONNECT_BASE_DELAY_MS = 1000;
const RECONNECT_MAX_DELAY_MS = 15_000;

interface FireSocketHandlers {
  onMessage: (msg: SensorAndPathUpdateMessage) => void;
  onOpen: () => void;
  onClose: () => void;
}

/**
 * Boc goi ket noi WebSocket toi /ws cua server-sic voi auto-reconnect
 * (backoff tang dan) va heartbeat ping/pong theo dung giao thuc backend
 * mo ta trong server-sic/backend/src/controllers/readme.md.
 */
export class FireSocket {
  private ws: WebSocket | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;
  private closedByClient = false;
  private handlers: FireSocketHandlers;

  constructor(handlers: FireSocketHandlers) {
    this.handlers = handlers;
  }

  connect() {
    this.closedByClient = false;
    this.openSocket();
  }

  private openSocket() {
    try {
      this.ws = new WebSocket(WS_URL);
    } catch {
      this.scheduleReconnect();
      return;
    }

    this.ws.onopen = () => {
      this.reconnectAttempt = 0;
      this.startHeartbeat();
      this.handlers.onOpen();
    };

    this.ws.onmessage = (event) => {
      if (event.data === 'pong') return;
      try {
        const parsed = JSON.parse(event.data) as SensorAndPathUpdateMessage;
        if (parsed.type === 'SensorAndPathUpdate') {
          this.handlers.onMessage(parsed);
        }
      } catch {
        // Bo qua frame khong phai JSON hop le
      }
    };

    this.ws.onclose = () => {
      this.stopHeartbeat();
      this.handlers.onClose();
      if (!this.closedByClient) this.scheduleReconnect();
    };

    this.ws.onerror = () => {
      this.ws?.close();
    };
  }

  private startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) this.ws.send('ping');
    }, HEARTBEAT_INTERVAL_MS);
  }

  private stopHeartbeat() {
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
    this.heartbeatTimer = null;
  }

  private scheduleReconnect() {
    if (this.closedByClient) return;
    const delay = Math.min(
      RECONNECT_BASE_DELAY_MS * 2 ** this.reconnectAttempt,
      RECONNECT_MAX_DELAY_MS,
    );
    this.reconnectAttempt += 1;
    this.reconnectTimer = setTimeout(() => this.openSocket(), delay);
  }

  close() {
    this.closedByClient = true;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.stopHeartbeat();
    this.ws?.close();
    this.ws = null;
  }
}
