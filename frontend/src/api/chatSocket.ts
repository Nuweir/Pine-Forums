import type { ChatMessage } from '../types';

export type ChatServerEvent =
  | {
      type: 'chat.message';
      conversationId: string;
      message: ChatMessage;
    }
  | {
      type: 'chat.read_receipt';
      conversationId: string;
      username: string;
    }
  | {
      type: 'chat.typing';
      conversationId: string;
      username: string;
      isTyping: boolean;
    }
  | {
      type: 'presence.update';
      username: string;
      isOnline: boolean;
    }
  | {
      type: 'error';
      error: string;
    };

export class ChatSocketClient {
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private pingTimer: number | null = null;
  private backoffMs = 1000;
  private closed = false;
  private readonly onEvent: (event: ChatServerEvent) => void;

  constructor(onEvent: (event: ChatServerEvent) => void) {
    this.onEvent = onEvent;
  }

  connect(): void {
    if (this.closed || typeof window === 'undefined') return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${proto}//${window.location.host}/ws/chat`;

    try {
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.onopen = () => {
        this.backoffMs = 1000;
        this.startPing();
      };

      ws.onmessage = (evt) => {
        if (typeof evt.data !== 'string') return;
        try {
          const parsed = JSON.parse(evt.data) as ChatServerEvent;
          if (parsed && typeof parsed.type === 'string') {
            this.onEvent(parsed);
          }
        } catch {
          // Ignore malformed frames
        }
      };

      ws.onclose = () => {
        this.stopPing();
        this.ws = null;
        if (!this.closed) {
          this.scheduleReconnect();
        }
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  sendRead(conversationId: string): void {
    this.sendFrame({ type: 'chat.read', conversationId });
  }

  sendTyping(conversationId: string, isTyping: boolean): void {
    this.sendFrame({ type: 'chat.typing', conversationId, isTyping });
  }

  disconnect(): void {
    this.closed = true;
    this.stopPing();
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  private sendFrame(payload: Record<string, unknown>): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }

  private startPing(): void {
    this.stopPing();
    this.pingTimer = window.setInterval(() => {
      this.sendFrame({ type: 'presence.ping' });
    }, 25000);
  }

  private stopPing(): void {
    if (this.pingTimer !== null) {
      window.clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer !== null) return;
    const delay = this.backoffMs;
    this.backoffMs = Math.min(15000, this.backoffMs * 2);
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }
}
