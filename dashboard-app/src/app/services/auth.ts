import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class Auth {
  private tokenKey = 'authToken';
  private userTypeKey = 'userType';
  private emailKey = 'email';

  constructor(private router: Router) {}

  // Save token and user details after login
  setLogin(token: string, email: string, userType: string): void {
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem(this.emailKey, email);
    localStorage.setItem(this.userTypeKey, userType);
  }

  // Return JWT token
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  //  Return true if token exists
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.emailKey);
    localStorage.removeItem(this.userTypeKey);
    this.router.navigateByUrl('/login');
  }

  getEmail(): string {
    return localStorage.getItem(this.emailKey) || '';
  }

  getUserType(): string {
    return localStorage.getItem(this.userTypeKey) || '';
  }
}
