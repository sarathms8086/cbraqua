export interface NormalizedGoogleReview {
  id: string;
  authorName: string;
  authorPhotoUrl: string | null;
  authorUri: string | null;
  rating: number;
  relativeTime: string;
  publishTime: string | null;
  text: string;
}

export interface GoogleReviewsResponse {
  configured: boolean;
  placeName: string | null;
  rating: number | null;
  userRatingCount: number;
  googleMapsUri: string | null;
  reviewsUri: string | null;
  writeAReviewUri: string | null;
  reviewSummary: string | null;
  reviewSummaryDisclosure: string | null;
  reviews: NormalizedGoogleReview[];
  fetchedAt: string;
  error?: string;
}

const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const ERROR_CACHE_TTL_MS = 60 * 1000; // 1 minute

let cachedResult: { data: GoogleReviewsResponse; expiresAt: number } | null = null;
let cachedPlaceId: string | null = null;

const DEFAULT_PLACE_ID = "ChIJv7_G5hMjrjsRQmX6WRa2CGE";
const DEFAULT_SEARCH_QUERY = "CBR Aqua Culture Bangalore";

function emptyResponse(configured: boolean, error?: string): GoogleReviewsResponse {
  return {
    configured,
    placeName: null,
    rating: null,
    userRatingCount: 0,
    googleMapsUri: null,
    reviewsUri: null,
    writeAReviewUri: null,
    reviewSummary: null,
    reviewSummaryDisclosure: null,
    reviews: [],
    fetchedAt: new Date().toISOString(),
    ...(error ? { error } : {}),
  };
}

async function fetchViaPlacesApiNew(
  apiKey: string,
  placeId: string | undefined,
  query: string
): Promise<GoogleReviewsResponse> {
  let resolvedId = placeId || cachedPlaceId;
  let placeData: any = null;

  const fieldMask =
    "id,displayName,rating,userRatingCount,googleMapsUri,googleMapsLinks,reviewSummary,reviews";

  if (!resolvedId) {
    const searchRes = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.rating,places.userRatingCount,places.googleMapsUri,places.googleMapsLinks,places.reviewSummary,places.reviews",
      },
      body: JSON.stringify({ textQuery: query }),
    });

    if (!searchRes.ok) {
      const errBody = await searchRes.text();
      throw new Error(`Places API (New) search failed (${searchRes.status}): ${errBody}`);
    }

    const searchJson: any = await searchRes.json();
    const firstPlace = searchJson?.places?.[0];
    if (!firstPlace) {
      return emptyResponse(true, "Business listing not found via Google Places API.");
    }
    resolvedId = firstPlace.id;
    cachedPlaceId = resolvedId || null;
    placeData = firstPlace;
  } else {
    const detailRes = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(resolvedId)}`,
      {
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": fieldMask,
        },
      }
    );

    if (!detailRes.ok) {
      const errBody = await detailRes.text();
      throw new Error(`Places API (New) details failed (${detailRes.status}): ${errBody}`);
    }
    placeData = await detailRes.json();
  }

  const rawReviews: any[] = Array.isArray(placeData?.reviews) ? placeData.reviews : [];
  const reviews: NormalizedGoogleReview[] = rawReviews
    .map((rev, index): NormalizedGoogleReview => {
      const author = rev?.authorAttribution || {};
      return {
        id: rev?.name || `google-review-${index}`,
        authorName: author?.displayName || "Google Customer",
        authorPhotoUrl: author?.photoUri || null,
        authorUri: author?.uri || null,
        rating: typeof rev?.rating === "number" ? rev.rating : 5,
        relativeTime: rev?.relativePublishTimeDescription || "",
        publishTime: rev?.publishTime || null,
        text: rev?.text?.text || rev?.originalText?.text || "",
      };
    })
    .filter((r) => r.text.trim().length > 0 || r.rating > 0)
    .sort((a, b) => {
      const ta = a.publishTime ? Date.parse(a.publishTime) : 0;
      const tb = b.publishTime ? Date.parse(b.publishTime) : 0;
      return tb - ta;
    });

  return {
    configured: true,
    placeName: placeData?.displayName?.text || "CBR Aqua Culture",
    rating: typeof placeData?.rating === "number" ? placeData.rating : null,
    userRatingCount:
      typeof placeData?.userRatingCount === "number" ? placeData.userRatingCount : reviews.length,
    googleMapsUri: placeData?.googleMapsUri || null,
    reviewsUri: placeData?.googleMapsLinks?.reviewsUri || placeData?.reviewSummary?.reviewsUri || null,
    writeAReviewUri: placeData?.googleMapsLinks?.writeAReviewUri || null,
    reviewSummary: placeData?.reviewSummary?.text?.text || null,
    reviewSummaryDisclosure: placeData?.reviewSummary?.disclosureText?.text || null,
    reviews,
    fetchedAt: new Date().toISOString(),
  };
}

async function fetchViaLegacyPlacesApi(
  apiKey: string,
  placeId: string | undefined,
  query: string
): Promise<GoogleReviewsResponse> {
  let resolvedId = placeId || cachedPlaceId;

  if (!resolvedId) {
    const searchUrl = `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=${encodeURIComponent(
      query
    )}&inputtype=textquery&fields=place_id,name&key=${encodeURIComponent(apiKey)}`;
    const searchRes = await fetch(searchUrl);
    const searchJson: any = await searchRes.json();

    if (searchJson.status !== "OK" && searchJson.status !== "ZERO_RESULTS") {
      throw new Error(searchJson.error_message || `Legacy Places search status: ${searchJson.status}`);
    }
    resolvedId = searchJson?.candidates?.[0]?.place_id;
    if (!resolvedId) {
      return emptyResponse(true, "Business listing not found via Google Places API.");
    }
    cachedPlaceId = resolvedId;
  }

  const detailUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(
    resolvedId
  )}&fields=name,rating,user_ratings_total,url,reviews&reviews_sort=newest&key=${encodeURIComponent(
    apiKey
  )}`;
  const detailRes = await fetch(detailUrl);
  const detailJson: any = await detailRes.json();

  if (detailJson.status !== "OK") {
    throw new Error(detailJson.error_message || `Legacy Places details status: ${detailJson.status}`);
  }

  const result = detailJson.result || {};
  const rawReviews: any[] = Array.isArray(result.reviews) ? result.reviews : [];
  const reviews: NormalizedGoogleReview[] = rawReviews
    .map((rev, index): NormalizedGoogleReview => ({
      id: `google-legacy-${rev?.time || index}`,
      authorName: rev?.author_name || "Google Customer",
      authorPhotoUrl: rev?.profile_photo_url || null,
      authorUri: rev?.author_url || null,
      rating: typeof rev?.rating === "number" ? rev.rating : 5,
      relativeTime: rev?.relative_time_description || "",
      publishTime: typeof rev?.time === "number" ? new Date(rev.time * 1000).toISOString() : null,
      text: rev?.text || "",
    }))
    .sort((a, b) => {
      const ta = a.publishTime ? Date.parse(a.publishTime) : 0;
      const tb = b.publishTime ? Date.parse(b.publishTime) : 0;
      return tb - ta;
    });

  return {
    configured: true,
    placeName: result.name || "CBR Aqua Culture",
    rating: typeof result.rating === "number" ? result.rating : null,
    userRatingCount:
      typeof result.user_ratings_total === "number" ? result.user_ratings_total : reviews.length,
    googleMapsUri: result.url || null,
    reviewsUri: result.url || null,
    writeAReviewUri: null,
    reviewSummary: null,
    reviewSummaryDisclosure: null,
    reviews,
    fetchedAt: new Date().toISOString(),
  };
}

export async function getGoogleReviews(forceRefresh = false): Promise<GoogleReviewsResponse> {
  const apiKey = (process.env.GOOGLE_PLACES_API_KEY || "").trim();
  const placeId = (process.env.GOOGLE_PLACE_ID || DEFAULT_PLACE_ID).trim() || undefined;
  const query = (process.env.GOOGLE_PLACE_QUERY || DEFAULT_SEARCH_QUERY).trim();

  if (!apiKey) {
    return emptyResponse(false);
  }

  if (!forceRefresh && cachedResult && Date.now() < cachedResult.expiresAt) {
    return cachedResult.data;
  }

  try {
    const data = await fetchViaPlacesApiNew(apiKey, placeId, query);
    cachedResult = { data, expiresAt: Date.now() + CACHE_TTL_MS };
    return data;
  } catch (newApiError: any) {
    try {
      const legacyData = await fetchViaLegacyPlacesApi(apiKey, placeId, query);
      cachedResult = { data: legacyData, expiresAt: Date.now() + CACHE_TTL_MS };
      return legacyData;
    } catch (legacyError: any) {
      const message =
        newApiError?.message || legacyError?.message || "Unable to fetch Google reviews.";
      console.error("Google Reviews fetch failed:", message);
      const errRes = emptyResponse(true, message);
      cachedResult = { data: errRes, expiresAt: Date.now() + ERROR_CACHE_TTL_MS };
      return errRes;
    }
  }
}
