import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WatchlistStore } from '../../shared/watchlist.store';

@Component({
  standalone: true,
  selector: 'app-watchlist',
  imports: [CommonModule],
  template: `
    <div class="status">
      <span class="dot" [attr.data-s]="store.status()"></span>
      <span>{{ store.status() }}</span>
    </div>

    <form (submit)="add($event)" class="bar">
      <input name="sym" placeholder="Добавить пару (например, SOLUSDT)" />
      <button>Добавить</button>
    </form>

    <table class="tbl">
      <tr class="hdr">
        <th>Пара</th><th>Цена</th><th>Спарклайн (60 тиков)</th><th></th>
      </tr>
      <tr *ngFor="let sym of store.symbols()">
        <td class="sym">{{ sym }}</td>
        <td class="price">{{ store.latest()[sym]?.price ?? '—' }}</td>
        <td class="spark">
          <svg width="140" height="28" *ngIf="points(sym) as p">
            <polyline [attr.points]="p" fill="none" stroke="currentColor" stroke-width="1"/>
          </svg>
        </td>
        <td class="actions">
          <button (click)="store.remove(sym)">✕</button>
        </td>
      </tr>
    </table>
  `,
  styles: [`
    .status { display:flex; align-items:center; gap:8px; margin-bottom:10px; font-size:13px; color:#666; }
    .dot { width:10px; height:10px; border-radius:50%; display:inline-block; background:#bbb; }
    .dot[data-s="connecting"] { background: #f5a623; } /* оранжевый */
    .dot[data-s="open"]       { background: #2ecc71; } /* зелёный */
    .dot[data-s="closed"]     { background: #e74c3c; } /* красный */
    .bar { display:flex; gap:8px; margin-bottom:14px; }
    .bar input { flex:1; padding:8px 10px; border:1px solid #ddd; border-radius:8px; }
    .bar button { padding:8px 12px; border:1px solid #ddd; border-radius:8px; background:#fafafa; cursor:pointer; }
    .tbl { width:100%; border-collapse:collapse; }
    .hdr th { text-align:left; padding:8px 0; border-bottom:1px solid #eee; }
    td { padding:8px 0; border-bottom:1px dashed #eee; vertical-align: middle; }
    .sym { font-weight:600; }
    .price { min-width: 120px; }
    .spark { width: 160px; }
    .actions button { border:1px solid #eee; background:#fff; border-radius:8px; cursor:pointer; }
    @media (max-width: 600px) {
      .spark { display:none; }
    }
  `]
})
export class WatchlistComponent {
  constructor(public store: WatchlistStore) {}

  add(e: Event) {
    e.preventDefault();
    const input = (e.target as HTMLFormElement).elements.namedItem('sym') as HTMLInputElement;
    const v = input.value.trim().toUpperCase();
    if (v && !this.store.symbols().includes(v)) this.store.add(v);
    input.value = '';
  }

  points(sym: string) {
    const arr = this.store.history()[sym];
    if (!arr || arr.length < 2) return null;

    const w = 140, h = 28;
    const min = Math.min(...arr), max = Math.max(...arr);
    return arr.map((p, i) => {
      const x = (i / (arr.length - 1)) * w;
      const y = h - (max === min ? h/2 : ((p - min) / (max - min)) * h);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
  }
}
