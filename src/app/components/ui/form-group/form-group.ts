import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-form-group',
  templateUrl: './form-group.html',
  imports: [],
})
export class FormGroupComponent {
  @Input() label?: string;
  @Input() control?: AbstractControl | null;
}
