import { Component, Input } from '@angular/core';
import { Overlay } from '@/components/ui/overlay/overlay';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-dashboard-layout',
  imports: [Overlay, RouterOutlet],
  templateUrl: './dashboard-layout.html',
  styleUrl: './dashboard-layout.css',
})
export class DashboardLayout {
  @Input() filtersLoaded = false;
}
