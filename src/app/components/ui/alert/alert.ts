import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-alert',
  imports: [ CommonModule ],
  styleUrl: './alert.scss',
  templateUrl: './alert.html',
})
export class AlertComponent {
  @Input() showAlert: boolean = true;
  @Input() text: string = '';
  @Input() show: boolean = false;
  @Input() variant: string = '';

  @Output() toggleAlert = new EventEmitter<boolean>();

  closeAlert() {
    this.toggleAlert.emit(false)
  }
}
