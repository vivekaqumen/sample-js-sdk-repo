export interface AuthConfig {
  apiKey: string;
  secretKey: string;
  environment: 'sandbox' | 'production';
}

export interface AuthToken {
  accessToken: string;
  expiresAt: Date;
  scopes: string[];
}

export class AuthClient {
  private config: AuthConfig;
  private token: AuthToken | null = null;

  constructor(config: AuthConfig) {
    if (!config.apiKey || !config.secretKey) {
      throw new Error('API key and secret key are required');
    }
    if (!config.apiKey.startsWith('ak_')) {
      throw new Error('Invalid API key format');
    }
    this.config = config;
  }

  async authenticate(): Promise<AuthToken> {
    const baseUrl = this.config.environment === 'production'
      ? 'https://api.payhub.com'
      : 'https://sandbox.api.payhub.com';
    const response = await fetch(`${baseUrl}/v1/auth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey: this.config.apiKey, secretKey: this.config.secretKey }),
    });
    if (!response.ok) {
      throw new Error(`Authentication failed: ${response.status}`);
    }
    const data = await response.json();
    this.token = {
      accessToken: data.access_token,
      expiresAt: new Date(data.expires_at),
      scopes: data.scopes || [],
    };
    return this.token;
  }

  getToken(): AuthToken | null {
    if (!this.token) return null;
    if (new Date() >= this.token.expiresAt) {
      this.token = null;
      return null;
    }
    return this.token;
  }

  hasScope(scope: string): boolean {
    return this.token?.scopes.includes(scope) ?? false;
  }

  revoke(): void {
    this.token = null;
  }
}
