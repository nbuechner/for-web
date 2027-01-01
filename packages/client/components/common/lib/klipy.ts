/**
 * Klipy client for the GIF picker.
 *
 * Fork-specific: self-hosted instances have no Gifbox API key, and upstream's
 * fallback would send the user's session token to gifbox.me. This exposes the
 * same methods as `GifboxApi`, so the picker needs only one line changed.
 */
import type {
  GifboxCategoryList,
  GifboxGif,
  GifboxMedia,
  GifboxPage,
} from "./gifbox";

/**
 * One rendition of a Klipy GIF
 */
type KlipyFile = { url: string; width: number; height: number; size: number };

/**
 * GIF as returned by Klipy
 */
type KlipyItem = {
  id: number;
  title: string;
  file: {
    hd: { gif: KlipyFile };
    sm: {
      gif: KlipyFile;
      webm?: KlipyFile;
      mp4?: KlipyFile;
      jpg?: KlipyFile;
    };
  };
};

/**
 * Convert a Klipy rendition into picker media
 */
function toMedia(file: KlipyFile | undefined): GifboxMedia | undefined {
  return file && { ...file, duration: null };
}

/**
 * Convert a Klipy GIF into the shape used by the picker
 */
function toGif(item: KlipyItem): GifboxGif {
  const { hd, sm } = item.file;

  return {
    id: String(item.id),
    title: item.title,
    description: "",
    // URL sent as the message
    url: hd.gif.url,
    tags: [],
    media: {
      webm: toMedia(sm.webm),
      mp4: toMedia(sm.mp4),
      gif_low: toMedia(sm.gif),
      poster: toMedia(sm.jpg),
    },
  };
}

export class KlipyApi {
  readonly #baseUrl: string;

  /**
   * @param apiKey Klipy API key
   */
  constructor(apiKey: string) {
    this.#baseUrl = `https://api.klipy.com/api/v1/${apiKey}/gifs`;
  }

  /**
   * Fetch the `data` field of a Klipy response
   */
  async #request<T>(path: string, params: Record<string, string>): Promise<T> {
    const search = new URLSearchParams({ locale: "en_US", ...params });
    const response = await fetch(`${this.#baseUrl}${path}?${search}`, {
      credentials: "omit",
    });

    if (!response.ok) {
      throw new Error(`Klipy request failed: ${response.status}`);
    }

    return (await response.json()).data;
  }

  /**
   * Fetch one page of GIFs, the cursor being the page number
   */
  async #page(
    path: string,
    params: Record<string, string>,
    cursor = "1",
    limit = 24,
  ): Promise<GifboxPage> {
    const data = await this.#request<{
      data: KlipyItem[];
      has_next: boolean;
    }>(path, { ...params, page: cursor, per_page: String(limit) });

    return {
      results: data.data.map(toGif),
      nextCursor: data.has_next ? String(Number(cursor) + 1) : null,
    };
  }

  search(query: string, cursor?: string, limit?: number) {
    return this.#page("/search", { q: query.trim() }, cursor, limit);
  }

  featured(cursor?: string, limit?: number) {
    return this.#page("/trending", {}, cursor, limit);
  }

  async categories(): Promise<GifboxCategoryList> {
    const [list, trending] = await Promise.all([
      this.#request<{
        categories: {
          category: string;
          query: string;
          preview_url: string;
        }[];
      }>("/categories", {}),
      this.featured(undefined, 8),
    ]);

    const first = trending.results[0];

    return {
      categories: list.categories.map((category) => ({
        name: category.category,
        query: category.query,
        emoji: "",
        preview: {
          gif_low: {
            url: category.preview_url,
            width: 0,
            height: 0,
            size: 0,
            duration: null,
          },
        },
      })),
      featured: first ? { preview: first.media } : null,
    };
  }

  /**
   * Klipy has no share reporting in use here
   */
  async share(_id: string): Promise<void> {}
}
