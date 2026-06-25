import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AlertComponent } from '@/components/ui/alert/alert';
import { FormGroupComponent } from '@/components/ui/form-group/form-group';
import { AuthStore } from '@/store/auth/auth.store';
import { FormInputComponent } from '@/components/ui/form-input/form-input';
import { RouterLink } from '@angular/router';
import { LaddaBtn } from '@/components/ui/ladda-btn/ladda-btn';

@Component({
  selector: 'app-auth',
  imports: [
    ReactiveFormsModule, CommonModule, AlertComponent,
    FormGroupComponent, FormInputComponent, RouterLink,
    LaddaBtn
  ],
  templateUrl: './login.html',
})
export class LoginPage {
  user = {
    email: '',
    password: ''
  };
  authError = false;

  form: FormGroup;

  protected authStore = inject(AuthStore);

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get email() {
    return this.form.get('email');
  }
  get password() {
    return this.form.get('password');
  }

  login() {
    if (this.form.valid) {
      this.authStore.login(this.form.getRawValue());
    }
  }
}
