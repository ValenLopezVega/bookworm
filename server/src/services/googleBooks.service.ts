const BASE_URL = "https://www.googleapis.com/books/v1/volumes";

type SearchMode = 'all' | 'title' | 'author' | 'isbn';

type GoogleBooksResponse = {
  totalItems: number;
  items?: GoogleBooksVolume[];
};

type GoogleBooksVolume = {
  id: string;
  volumeInfo: GoogleBooksVolumeInfo;
};

type GoogleBooksVolumeInfo = {
  title: string;
  subtitle?: string;
  authors?: string[];
  publisher?: string;
  publishedDate?: string;
  description?: string;
  pageCount?: number;
  language?: string;
  categories?: string[];
  imageLinks?: {
    thumbnail?: string;
    smallThumbnail?: string;
  };
  industryIdentifiers?: {
    type: string;
    identifier: string;
  }[];
};

type BookSearchResult = {
  googleBooksId: string;
  title: string;
  subtitle: string | null;
  authors: string[];
  publisher: string | null;
  publishedDate: string | null;
  description: string | null;
  pageCount: number | null;
  language: string | null;
  categories: string[];
  coverUrl: string | null;
  isbn10: string | null;
  isbn13: string | null;
};

type BookSearchResponse = {
  totalItems: number;
  items: BookSearchResult[];
};

export async function searchGoogleBooks(
  query: string,
  mode: SearchMode = 'all'
): Promise<BookSearchResponse> {
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;

  if(!apiKey) {
    throw new Error('Google Books API key is missing');
  }

  let searchQuery = query;

  switch (mode) {
    case 'title':
      searchQuery = `intitle:${query}`;
      break;
    case 'author':
      searchQuery = `inauthor:${query}`;
      break;
    case 'isbn':
      searchQuery = `isbn:${query}`;
      break;
  }

  const params = new URLSearchParams({
    q: searchQuery,
    maxResults: "10",
    printType: "books",
    key: apiKey,
  });

  const response = await fetch(`${BASE_URL}?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Google Books API request failed with status ${response.status}`);
  }

  const data: GoogleBooksResponse = await response.json();

  const books: BookSearchResult[] = (data.items ?? []).map(book => {
    const info = book.volumeInfo;

    return {
      googleBooksId: book.id,
      title: info.title,
      subtitle: info.subtitle ?? null,
      authors: info.authors ?? [],
      publisher: info.publisher ?? null,
      publishedDate: info.publishedDate ?? null,
      description: info.description ?? null,
      pageCount: info.pageCount ?? null,
      language: info.language ?? null,
      categories: info.categories ?? [],
      coverUrl: info.imageLinks?.thumbnail
        ?? info.imageLinks?.smallThumbnail
        ?? null,
      isbn10: info.industryIdentifiers?.find(
        item => item.type === "ISBN_10"
      )?.identifier ?? null,
      isbn13: info.industryIdentifiers?.find(
        item => item.type === "ISBN_13"
      )?.identifier ?? null,
    };
  });

  return {
    totalItems: data.totalItems,
    items: books,
  };
}

