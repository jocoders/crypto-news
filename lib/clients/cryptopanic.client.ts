const BASE_URL = 'https://cryptopanic.com/api/v1/posts/';

export class CryptoPanicClient {
  constructor(private token = process.env.CRYPTOPANIC_TOKEN!) {}

  async fetchPosts(params: Record<string, string> = {}) {
    const qs = new URLSearchParams({
      auth_token: this.token,
      public: 'true',
      kind: 'all',
      ...params,
    }).toString();

    const res = await fetch(`${BASE_URL}?${qs}`);
    if (!res.ok) throw new Error(`CryptoPanic fetch failed: ${res.statusText}`);
    return res.json();
  }
}
