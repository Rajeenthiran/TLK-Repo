import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { MenuComponent } from './features/menu/menu.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { ForgotPasswordComponent } from './features/auth/forgot-password/forgot-password.component';
import { SupportComponent } from './features/support/support.component';
import { AboutComponent } from './features/about/about.component';
import { AdminComponent } from './features/admin/admin.component';
import { DashboardComponent } from './features/admin/dashboard/dashboard.component';
import { ProductsComponent } from './features/admin/products/products.component';
import { OrdersComponent as AdminOrdersComponent } from './features/admin/orders/orders.component';
import { CategoriesComponent } from './features/admin/categories/categories.component';
import { SettingsComponent } from './features/admin/settings/settings.component';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
    { path: '', component: HomeComponent, title: 'The Lucky Kitchen - Home' },
    { path: 'menu', component: MenuComponent, title: 'Menu - The Lucky Kitchen' },
    { path: 'login', component: LoginComponent, title: 'Login - The Lucky Kitchen' },
    { path: 'register', component: RegisterComponent, title: 'Sign Up - The Lucky Kitchen' },
    { path: 'forgot-password', component: ForgotPasswordComponent, title: 'Reset Password - The Lucky Kitchen' },
    { path: 'contact', component: SupportComponent, title: 'Contact Us - The Lucky Kitchen' },
    { path: 'about', component: AboutComponent, title: 'About Us - The Lucky Kitchen' },
    {
        path: 'admin',
        component: AdminComponent,
        canActivate: [authGuard, adminGuard],
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            { path: 'dashboard', component: DashboardComponent, title: 'Admin Dashboard - The Lucky Kitchen' },
            { path: 'categories', component: CategoriesComponent, title: 'Manage Categories - The Lucky Kitchen' },
            { path: 'products', component: ProductsComponent, title: 'Manage Products - The Lucky Kitchen' },
            { path: 'orders', component: AdminOrdersComponent, title: 'Manage Orders - The Lucky Kitchen' },
            { path: 'settings', component: SettingsComponent, title: 'Global Settings - The Lucky Kitchen' }
        ]
    }
];
