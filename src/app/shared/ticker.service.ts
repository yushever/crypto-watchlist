import { Injectable } from '@angular/core';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { Observable, BehaviorSubject, defer, map, retry, share, timer } from 'rxjs';

export type Tick = { symbol: string; price: number; ts: number };

type WSStatus = 'idle' | 'connecting' | 'open' | 'closed';

@Injectable({ providedIn: 'root' })
export class TickerService {
  readonly status$ = new BehaviorSubject<WSStatus>('idle');

  stream(symbols: string[]): Observable<Tick> {
    const streams = symbols.map(s => `${s.toLowerCase()}@miniTicker`).join('/');
    const url = `wss://stream.binance.com:9443/stream?streams=${streams}`;

    return defer(() => {
      this.status$.next('connecting');
      const sock: WebSocketSubject<any> = webSocket({
        url,
        deserializer: e => JSON.parse(e.data),
        openObserver:  { next: () => this.status$.next('open') },
        closeObserver: { next: () => this.status$.next('closed') },
      });
      return sock;
    }).pipe(
      map(msg => {
        const d = msg?.data ?? msg;
        return { symbol: String(d.s), price: Number(d.c), ts: Number(d.E) } as Tick;
      }),
      retry({ delay: (_err, i) => timer(Math.min(1000 * 2 ** i, 5000)) }),
      share()
    );
  }
}
