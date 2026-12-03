import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import { useSEO } from "@/hooks/use-seo";
import { apiFetch } from "@/lib/api";
import {
  ShieldCheck,
  Heart,
  Award,
  ArrowRight,
  Star,
  ExternalLink,
  MessageSquare,
  Sparkles,
} from "lucide-react";

const GoogleIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

const GOOGLE_REVIEWS_URL =
  "https://www.google.com/search?q=CBR+Aqua+Culture&oq=CBR+Aqua+Culture&gs_lcrp=EgZjaHJvbWUyBggAEEUYOTIICAEQABgNGB4yDQgCEAAYhgMYgAQYigUyDQgDEAAYhgMYgAQYigUyDQgEEAAYhgMYgAQYigUyBggFEEUYPDIGCAYQRRg8MgYIBxBFGDzSAQgxMTI2ajBqN6gCALACAA&sourceid=chrome&source=chrome.ob&ie=UTF-8";

interface LiveGoogleReview {
  id: string;
  authorName: string;
  authorPhotoUrl: string | null;
  authorUri: string | null;
  rating: number;
  relativeTime: string;
  publishTime: string | null;
  text: string;
}

interface GoogleReviewsPayload {
  configured: boolean;
  placeName: string | null;
  rating: number | null;
  userRatingCount: number;
  googleMapsUri: string | null;
  reviewsUri: string | null;
  writeAReviewUri: string | null;
  reviewSummary: string | null;
  reviewSummaryDisclosure: string | null;
  reviews: LiveGoogleReview[];
  error?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "G";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const About = () => {
  useSEO({
    title: "About Us — CBR AQUA CULTURE",
    description:
      "CBR AQUA CULTURE curates rare ornamental fish, imported Japanese koi, nature aquascapes, and professional aquarium supplies with 100% live arrival assurance.",
    path: "/about",
  });

  const [reviewsData, setReviewsData] = useState<GoogleReviewsPayload | null>(null);
  const [loadingReviews, setLoadingReviews] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<GoogleReviewsPayload>("/google-reviews")
      .then((res) => {
        if (active) setReviewsData(res);
      })
      .catch(() => {
        if (active) {
          setReviewsData({
            configured: false,
            placeName: null,
            rating: null,
            userRatingCount: 0,
            googleMapsUri: null,
            reviewsUri: null,
            writeAReviewUri: null,
            reviewSummary: null,
            reviewSummaryDisclosure: null,
            reviews: [],
          });
        }
      })
      .finally(() => {
        if (active) setLoadingReviews(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const liveReviews = reviewsData?.reviews ?? [];
  const mapsOrSearchUrl =
    reviewsData?.reviewsUri || reviewsData?.googleMapsUri || GOOGLE_REVIEWS_URL;
  const writeReviewUrl = reviewsData?.writeAReviewUri;
  const reviewSummary = reviewsData?.reviewSummary;
  const reviewSummaryDisclosure = reviewsData?.reviewSummaryDisclosure;
  const overallRating = reviewsData?.rating;
  const totalCount = reviewsData?.userRatingCount ?? 0;

  return (
    <Layout>
      {/* Hero */}
      <div className="relative h-[42vh] md:h-[52vh] overflow-hidden bg-slate-950">
        <img
          src="https://images.unsplash.com/photo-1520302630591-fd1c66edc19d?auto=format&fit=crop&w=1920&q=80"
          alt="CBR AQUA facility"
          className="w-full h-full object-cover brightness-[0.82]"
        />
        {/* Uniform clear dark scrim for perfect contrast in both light & dark mode without washing out the image */}
        <div className="absolute inset-0 bg-slate-950/40" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-4 z-10">
          <div className="max-w-2xl mx-auto">
            <span className="inline-block px-3.5 py-1 rounded-full bg-sky-500/20 backdrop-blur-md border border-sky-400/40 text-[11px] font-bold text-sky-300 tracking-[0.25em] uppercase mb-3 shadow-sm">
              OUR JOURNEY &amp; VALUES
            </span>
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white font-serif drop-shadow-md">
              CBR AQUA CULTURE
            </h1>
            <p className="mt-3 text-sm md:text-base text-slate-100 max-w-lg mx-auto font-medium drop-shadow">
              Curating high-grade ornamental fish, biosecure quarantines, and premium aquascapes.
            </p>
          </div>
        </div>
      </div>

      {/* Story / Mission */}
      <div className="px-4 md:px-8 py-14 md:py-20 max-w-4xl mx-auto">
        <div className="space-y-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800/50 text-sky-800 dark:text-sky-300 text-[11px] font-bold tracking-wider uppercase mb-3">
              <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>The Mission</span>
            </div>
            <p className="text-lg md:text-2xl text-slate-900 dark:text-slate-100 leading-relaxed font-serif font-semibold">
              CBR AQUA CULTURE was founded with a singular conviction: that living aquariums are nature’s finest kinetic art. We bridge the gap between commercial aquaculture and high-end botanical aquascaping, supplying certified healthy livestock, pristine tissue-culture plants, and pro-grade hardware to aquarists across India.
            </p>
          </div>

          <div className="p-6 md:p-8 rounded-2xl bg-sky-50/70 dark:bg-[#0c1622] border border-sky-100 dark:border-[#1a2d40]">
            <h2 className="text-xs font-bold tracking-[0.2em] uppercase text-sky-700 dark:text-cyan-400 mb-2">
              Quarantine &amp; Biosecurity Standard
            </h2>
            <p className="text-sm md:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              Every live ornamental fish and specimen entering our facility undergoes a mandatory 14-day observation and prophylactic quarantine in isolated UV-sterilized raceways. Our strict biosecurity prevents pathogens from ever reaching your home display tanks, backing every specimen with our 100% Live Arrival Guarantee.
            </p>
          </div>
        </div>
      </div>

      {/* Values Grid */}
      <div className="px-4 md:px-8 py-16 bg-slate-50/80 dark:bg-[#0a121c] border-y border-slate-200 dark:border-[#172838]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-[11px] font-bold text-sky-600 dark:text-cyan-400 tracking-[0.25em] uppercase block mb-1">
              Why Aquarists Choose Us
            </span>
            <h2 className="text-2xl md:text-3xl font-bold font-serif text-slate-900 dark:text-white">
              Built on Aquaculture Integrity
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0c1622] border border-slate-200 dark:border-[#172838] shadow-sm hover:shadow-md transition-shadow">
              <Award className="w-7 h-7 text-sky-600 dark:text-cyan-400 mb-4" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Species Authenticity</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Certified Japanese bloodline Koi, wild-type dwarf Plecos, and show-grade Halfmoon Bettas with verified strain purity and genetics.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#0c1622] border border-slate-200 dark:border-[#172838] shadow-sm hover:shadow-md transition-shadow">
              <ShieldCheck className="w-7 h-7 text-sky-600 dark:text-cyan-400 mb-4" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">100% Live Arrival Promise</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Specially engineered packaging using pure medical-grade oxygen, activated carbon sachets, and seasonal thermal climate packs.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#0c1622] border border-slate-200 dark:border-[#172838] shadow-sm hover:shadow-md transition-shadow">
              <Heart className="w-7 h-7 text-sky-600 dark:text-cyan-400 mb-4" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Aquarist Support</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Lifetime guidance for cycling, water parameter testing, algae remediation, and compatible species pairing via direct WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Live Google Reviews Section */}
      <section className="px-4 md:px-8 py-16 md:py-24 bg-white dark:bg-[#080e14]">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 mb-3 shadow-sm">
                <GoogleIcon className="w-4 h-4" />
                <span>Google Customer Reviews</span>
              </div>
              <h2 className="text-2xl md:text-4xl font-extrabold font-serif text-slate-900 dark:text-white tracking-tight">
                What Our Customers Say on Google
              </h2>
              {overallRating !== null && overallRating !== undefined && (
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.round(overallRating)
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300 dark:text-slate-600"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {overallRating.toFixed(1)} / 5.0
                  </span>
                  {totalCount > 0 && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      • Based on {totalCount} Google {totalCount === 1 ? "review" : "reviews"}
                    </span>
                  )}
                </div>
              )}
            </div>

            <a
              href={mapsOrSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 px-5 py-2.5 rounded-full text-xs font-bold transition-all shadow-sm hover:shadow shrink-0 group"
            >
              <GoogleIcon className="w-4 h-4" />
              <span>View on Google</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-white transition-colors" />
            </a>
          </div>

          {/* Loading Skeleton */}
          {loadingReviews ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-white dark:bg-[#0c1622] border border-slate-200 dark:border-[#1a2d40] animate-pulse space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
                    <div className="space-y-2 flex-1">
                      <div className="h-3.5 w-28 bg-slate-200 dark:bg-slate-800 rounded" />
                      <div className="h-2.5 w-20 bg-slate-200 dark:bg-slate-800 rounded" />
                    </div>
                  </div>
                  <div className="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="space-y-2">
                    <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-3 w-5/6 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-3 w-2/3 bg-slate-200 dark:bg-slate-800 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-8">
              {/* Official Google AI Summary Card (from Places API New reviewSummary) */}
              {reviewSummary && (
                <div className="p-6 md:p-8 rounded-2xl bg-sky-50/70 dark:bg-[#0c1622] border border-sky-200 dark:border-[#1a2d40] shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-cyan-400">
                      <GoogleIcon className="w-4 h-4" />
                      <span>
                        Google Customer Highlights
                        {totalCount > 0 ? ` (${totalCount} Reviews)` : ""}
                      </span>
                    </div>
                    {reviewSummaryDisclosure && (
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {reviewSummaryDisclosure}
                      </span>
                    )}
                  </div>
                  <p className="text-sm md:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                    “{reviewSummary}”
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <a
                      href={mapsOrSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 px-5 py-2.5 rounded-full text-xs font-bold transition-all shadow-sm"
                    >
                      <GoogleIcon className="w-3.5 h-3.5" />
                      <span>
                        Read All {totalCount > 0 ? `${totalCount} ` : ""}Reviews on Google
                      </span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    {writeReviewUrl && (
                      <a
                        href={writeReviewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 px-5 py-2.5 rounded-full text-xs font-bold transition-all"
                      >
                        <span>Write a Google Review</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {liveReviews.length > 0 ? (
                /* Real Fetched Google Reviews Grid */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {liveReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="flex flex-col justify-between p-6 rounded-2xl bg-white dark:bg-[#0c1622] border border-slate-200 dark:border-[#1a2d40] shadow-sm hover:shadow-md hover:border-sky-300 dark:hover:border-sky-700/60 transition-all"
                    >
                      <div>
                        {/* Reviewer Header */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3 min-w-0">
                            {rev.authorPhotoUrl ? (
                              <img
                                src={rev.authorPhotoUrl}
                                alt={rev.authorName}
                                referrerPolicy="no-referrer"
                                className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-sky-600 to-cyan-600 text-white flex items-center justify-center font-bold text-xs shadow-sm shrink-0">
                                {getInitials(rev.authorName)}
                              </div>
                            )}
                            <div className="min-w-0">
                              {rev.authorUri ? (
                                <a
                                  href={rev.authorUri}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm font-bold text-slate-900 dark:text-white leading-tight hover:text-sky-600 dark:hover:text-sky-400 transition-colors truncate block"
                                >
                                  {rev.authorName}
                                </a>
                              ) : (
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight truncate">
                                  {rev.authorName}
                                </h4>
                              )}
                              {rev.relativeTime && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {rev.relativeTime}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Stars */}
                        <div className="flex text-amber-400 mb-3">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < rev.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-slate-300 dark:text-slate-600"
                              }`}
                            />
                          ))}
                        </div>

                        {/* Review Text */}
                        {rev.text ? (
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-4">
                            {rev.text}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400 italic mb-4">
                            Rated {rev.rating} out of 5 stars on Google.
                          </p>
                        )}
                      </div>

                      {/* Footer of Card */}
                      <div className="pt-3 border-t border-slate-100 dark:border-[#182736] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-sky-700 dark:text-sky-400">
                          Posted on Google
                        </span>
                        <div className="flex items-center gap-1 shrink-0 text-slate-400">
                          <GoogleIcon className="w-3 h-3" />
                          <span>Google Review</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : !reviewSummary ? (
                /* Honest Google Fallback Box (when live API isn't configured yet) */
                <div className="p-8 rounded-2xl bg-slate-50 dark:bg-[#0c1622] border border-slate-200 dark:border-[#1a2d40] text-center max-w-2xl mx-auto">
                  <div className="w-12 h-12 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center mx-auto mb-4 shadow-sm">
                    <GoogleIcon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                    See Our Latest Verified Reviews on Google
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
                    Read genuine customer experiences, aquarium setup photos, and live feedback directly on our official Google Business listing.
                  </p>
                  <a
                    href={mapsOrSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-sm"
                  >
                    <GoogleIcon className="w-4 h-4" />
                    <span>Open Google Reviews</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : null}
            </div>
          )}

          {/* Action Row */}
          <div className="mt-12 text-center flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 bg-[#00c8f8] hover:bg-cyan-300 text-slate-950 px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-cyan-500/20"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href="https://wa.me/919036829948?text=Hello%20CBR%20AQUA%20team%2C%20I%20would%20like%20to%20consult%20about%20aquarium%20livestock%20and%20supplies."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-7 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-emerald-600/20"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default About;
