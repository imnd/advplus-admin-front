import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '@/store/auth/auth.store';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  console.log(auth.isLoggedIn() ? 'auth.isLoggedIn' : 'false')

  return auth.isLoggedIn() ? true : router.createUrlTree(['/auth/login']);
};
