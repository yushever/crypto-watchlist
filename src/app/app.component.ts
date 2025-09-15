import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <header class="header">
      <h1>Crypto Watchlist</h1>
    </header>
    <main class="container">
      <router-outlet />
    </main>
  `,
  styles: [`
    .header { padding: 12px 16px; border-bottom: 1px solid #eee; }
    .container { max-width: 900px; margin: 0 auto; padding: 16px; }
  `]
})
export class AppComponent {}
