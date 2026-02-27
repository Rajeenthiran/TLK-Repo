import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const user = authService.currentUserSig();

    if (user) {
        return true;
    } else if (user === undefined) {
        // If undefined, might still be loading, usually we handle this at app root or wait,
        // but for simple sync check:
        return router.parseUrl('/login');
    }

    return router.parseUrl('/login');
};
