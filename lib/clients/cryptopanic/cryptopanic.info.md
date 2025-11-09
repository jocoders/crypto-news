# API Response Structure

## Response Object

```json
{
  "next": "url",
  "previous": "url",
  "results": [
    ... array of items ...
  ]
}
```

## Top-Level Fields

| Field | Type | Description |
|-------|------|-------------|
| `next` | string \| null | URL of the next page of results (or null). ISO 8601 URI. |
| `previous` | string \| null | URL of the previous page of results (or null). ISO 8601 URI. |
| `results` | array of Items | List of item objects (see "Item Object" below). |

## Item Object (each item in results)

| Field | Type | Description |
|-------|------|-------------|
| `id` | integer | Unique identifier for the post. |
| `slug` | string | URL-friendly short title. |
| `title` | string | Full title of the post. |
| `description` | string | Short summary or excerpt. |
| `published_at` | string (datetime) | When the post was published (ISO 8601). |
| `created_at` | string (datetime) | When the post was created in the system. |
| `kind` | string | Content type: "news", "media", "blog", "twitter", "reddit". |
| `source` | object | See "Source Object" below. |
| `original_url` | string (url) | Link to the original article. |
| `url` | string (url) | Link to the Cryptopanic-hosted article. |
| `image` | string (url) | URL of the cover image. |
| `instruments` | array of Instrument | List of instruments mentioned (see "Instrument Object" below), e.g. BTC. |
| `votes` | object | See "Votes Object" below. |
| `panic_score` | integer (0-100) | Proprietary score quantifying news market importance and impact. |
| `panic_score_1h` | integer (0-100) | Proprietary score quantifying news market importance and impact within first hour. |
| `author` | string | Name of the author. |
| `content` | object | See "Content Object" below. |

## Instrument Object

| Field | Type | Description |
|-------|------|-------------|
| `code` | string | Ticker or code of the instrument. |
| `title` | string | Full name of the instrument. |
| `slug` | string | URL-friendly identifier. |
| `url` | string (url) | Link to the instrument page. |
| `market_cap_usd` | number | Market capitalization in USD. |
| `price_in_usd` | number | Current price in USD. |
| `price_in_btc` | number | Current price in BTC. |
| `price_in_eth` | number | Current price in ETH. |
| `price_in_eur` | number | Current price in EUR. |
| `market_rank` | integer | Global market rank of the instrument. |

## Source Object

| Field | Type | Description |
|-------|------|-------------|
| `title` | string | Publisher name. |
| `region` | string | Language code (e.g. "en", "fr"). |
| `domain` | string | Publisher's domain. |
| `type` | string | One of "feed", "blog", "twitter", "media", "reddit". |

## Votes Object

| Field | Type | Description |
|-------|------|-------------|
| `negative` | integer | Count of negative votes. |
| `positive` | integer | Count of positive votes. |
| `important` | integer | Count of "important" votes. |
| `liked` | integer | Count of "like" votes. |
| `disliked` | integer | Count of "dislike" votes. |
| `lol` | integer | Count of "lol" reactions. |
| `toxic` | integer | Count of "toxic" reactions. |
| `saved` | integer | Count of times post was saved. |
| `comments` | integer | Count of comments on the post. |

## Content Object

| Field | Type | Description |
|-------|------|-------------|
| `original` | string \| null | Raw text/markup of the original article (if available). |
| `clean` | string \| null | Sanitized text-only version of the content. |
