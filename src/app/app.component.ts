import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppMenuComponent } from './components/app-menu/app-menu.component';
import { LayoutComponent } from "./components/layout/layout.component";
import { MatIconModule } from '@angular/material/icon';
import { LoaderComponent } from './components/loader/loader.component';
import { NotificationComponent } from "./components/notification/notification.component";
import { SSEService } from './services/sse.service';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MatIconModule, LoaderComponent, NotificationComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  
})
export class AppComponent {

  title = 'fraud.Portal';
  collapsed :boolean = false
}
