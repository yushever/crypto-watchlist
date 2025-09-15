import { Injectable, signal, effect } from '@angular/core';
import { TickerService, Tick } from './ticker.service';
import { Subscription } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WatchlistStore {
  symbols = signal<string[]>(this.readSymbols());
  latest  = signal<Partial<Record<string, Tick>>>({}); // <- Partial, чтобы ?. не ругался
  history = signal<Record<string, number[]>>({});

  status  = signal<'idle'|'connecting'|'open'|'closed'>('idle'); // <- новое

  private sub: Subscription | null = null;
  private statusSub: Subscription | null = null;

  constructor(private ws: TickerService) {
    effect(() => this.writeSymbols(this.symbols()));

    effect(() => {
      // отписка от прошлого сокета и статуса
      this.sub?.unsubscribe();
      this.statusSub?.unsubscribe();

      const list = this.symbols();
      if (!list.length) return;

      // слушаем статус
      this.statusSub = this.ws.status$.subscribe(s => this.status.set(s));

      // подписка на тики
      this.sub = this.ws.stream(list).subscribe(tick => {
        this.latest.update(m => ({ ...m, [tick.symbol]: tick }));
        this.history.update(h => {
          const next = ([...(h[tick.symbol] ?? []), tick.price]).slice(-60);
          return { ...h, [tick.symbol]: next };
        });
      });
    });
  }

  add(sym: string) {
    const up = sym.toUpperCase().trim();
    if (!up || this.symbols().includes(up)) return;
    this.symbols.set([...this.symbols(), up]);
  }
  remove(sym: string) {
    this.symbols.set(this.symbols().filter(s => s !== sym));
  }

  private readSymbols(): string[] {
    try { return JSON.parse(localStorage.getItem('symbols') || '["BTCUSDT","ETHUSDT"]'); }
    catch { return ['BTCUSDT','ETHUSDT']; }
  }
  private writeSymbols(v: string[]) {
    try { localStorage.setItem('symbols', JSON.stringify(v)); } catch {}
  }
}
