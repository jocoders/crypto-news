export type Region =
  | 'en'
  | 'de'
  | 'nl'
  | 'es'
  | 'fr'
  | 'it'
  | 'pt'
  | 'ru'
  | 'tr'
  | 'ar'
  | 'cn'
  | 'jp'
  | 'ko';

export type Filter =
  | 'rising'
  | 'hot'
  | 'bullish'
  | 'bearish'
  | 'important'
  | 'saved'
  | 'lol';

export type Kind = 'news' | 'media' | 'blog' | 'twitter' | 'reddit';

export type KindFilter = Kind | 'all';

export type PanicPeriod = '1h' | '6h' | '24h';

export type PanicSort = 'asc' | 'desc';

export type SourceType = 'feed' | 'blog' | 'twitter' | 'media' | 'reddit';

export interface Votes {
  negative?: number | null;
  positive?: number | null;
  important?: number | null;
  liked?: number | null;
  disliked?: number | null;
  lol?: number | null;
  toxic?: number | null;
  saved?: number | null;
  comments?: number | null;
}

export interface Source {
  title?: string | null;
  region?: string | null;
  domain?: string | null;
  type?: SourceType | null;
}

export interface Instrument {
  code: string;
  title?: string | null;
  slug?: string | null;
  url?: string | null;
  market_cap_usd?: number | null;
  price_in_usd?: number | null;
  price_in_btc?: number | null;
  price_in_eth?: number | null;
  price_in_eur?: number | null;
  market_rank?: number | null;
}

export interface Content {
  original: string | null;
  clean: string | null;
}

export interface Item {
  id: number;
  slug: string;
  title: string;
  description?: string | null;
  published_at: string;
  created_at: string;
  kind: Kind;
  source?: Source | null;
  original_url?: string | null;
  url?: string | null;
  image?: string | null;
  instruments?: Instrument[] | null;
  votes?: Votes | null;
  panic_score?: number | null;
  panic_score_1h?: number | null;
  author?: string | null;
  content?: Content | null;
}

export interface PostsResponse {
  next: string | null;
  previous: string | null;
  results: Item[];
}

export interface GetPostsOptions {
  public?: boolean;
  currencies?: string | string[];
  regions?: Region | Region[];
  filter?: Filter;
  kind?: KindFilter;
  following?: boolean;
  last_pull?: string;
  panic_period?: PanicPeriod;
  panic_sort?: PanicSort;
  size?: number;
  with_content?: boolean;
  search?: string;
}

export interface CryptoPanicClientOptions {
  token?: string;
  baseUrl?: string;
  defaultMode?: 'private' | 'public';
  plan?: 'developer' | 'growth' | 'enterprise';
}
