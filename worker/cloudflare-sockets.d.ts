// Ambient type declaration for Cloudflare Workers native TCP/TLS socket API.
// Intentionally has no top-level imports/exports so TypeScript treats it as a script-scope ambient file.
declare module 'cloudflare:sockets' {
  export interface SocketAddress {
    hostname: string;
    port: number;
  }

  export interface SocketOptions {
    secureTransport?: 'off' | 'on' | 'starttls';
    allowHalfOpen?: boolean;
  }

  export interface CloudflareSocket {
    readonly readable: ReadableStream<Uint8Array>;
    readonly writable: WritableStream<Uint8Array>;
    readonly closed: Promise<void>;
    readonly opened: Promise<{ remoteAddress?: string; localAddress?: string }>;
    close(): Promise<void>;
    startTls(): CloudflareSocket;
  }

  export function connect(
    address: string | SocketAddress,
    options?: SocketOptions
  ): CloudflareSocket;
}
