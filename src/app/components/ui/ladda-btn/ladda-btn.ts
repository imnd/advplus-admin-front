import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-ladda-btn',
  imports: [],
  templateUrl: './ladda-btn.html',
})
export class LaddaBtn {
  @Input() loading = false;
  @Input() disabled = false;
  @Input() dataStyle = 'expand-left';
}
