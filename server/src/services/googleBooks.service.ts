const BASE_URL = "https://www.googleapis.com/books/v1/volumes";

export async function searchGoogleBooks(query: string){
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;

  if(!apiKey) {
    throw new Error('Google Books API key is missing');
  }

  const params = new URLSearchParams({
    q: query,
    maxResults: "10",
    printType: "books",
    key: apiKey,
  });

  const response = await fetch(`${BASE_URL}?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Google Books API request failed with status ${response.status}`);
  }

  const data = await response.json();
  return data;
}

