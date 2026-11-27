import React, { useState, useEffect } from "react";
import { Star, CheckCircle, MessageSquare } from "lucide-react";
import { Review } from "@/types";
import { api } from "@/services/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SafeImage } from "@/components/ui/SafeImage";
import { useToastStore } from "@/stores/toastStore";
import { useAuthStore } from "@/stores/authStore";

interface ReviewSectionProps {
  productId: string;
  productTitle: string;
  onReviewsLoaded?: (summary: { count: number; averageRating: number }) => void;
}

export function ReviewSection({
  productId,
  productTitle,
  onReviewsLoaded,
}: ReviewSectionProps) {
  const { currentUser } = useAuthStore();
  const { addToast } = useToastStore();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isWritingReview, setIsWritingReview] = useState(false);

  // Form state
  const [authorName, setAuthorName] = useState(currentUser?.fullName || "");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewContent, setReviewContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser?.fullName && !authorName) {
      setAuthorName(currentUser.fullName);
    }
  }, [currentUser?.fullName]);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    api.getProductReviews(productId).then((data) => {
      if (!isMounted) return;
      setReviews(data);
      setIsLoading(false);
      if (onReviewsLoaded) {
        const avg =
          data.length > 0
            ? data.reduce((acc, r) => acc + r.rating, 0) / data.length
            : 0;
        onReviewsLoaded({ count: data.length, averageRating: avg });
      }
    });
    return () => {
      isMounted = false;
    };
  }, [productId]);

  const totalCount = reviews.length;
  const averageRating =
    totalCount > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / totalCount
      : 0;

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !reviewTitle.trim() || !reviewContent.trim()) return;

    setIsSubmitting(true);
    const newRev = await api.addReview({
      productId,
      productTitle,
      authorName: authorName.trim(),
      rating: reviewRating,
      title: reviewTitle.trim(),
      content: reviewContent.trim(),
    });

    const nextReviews = [newRev, ...reviews];
    setReviews(nextReviews);
    if (onReviewsLoaded) {
      const nextAvg =
        nextReviews.reduce((acc, r) => acc + r.rating, 0) / nextReviews.length;
      onReviewsLoaded({ count: nextReviews.length, averageRating: nextAvg });
    }

    setIsSubmitting(false);
    setIsWritingReview(false);
    setReviewTitle("");
    setReviewContent("");

    addToast({
      type: "success",
      title: "Review Submitted",
      description: "Thank you for sharing your feedback.",
    });
  };

  return (
    <section
      id="reviews-section"
      aria-labelledby="reviews-heading"
      className="space-y-6 pt-10 border-t border-border"
    >
      {/* Header & Genuine Summary */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-widest text-stone-muted font-semibold block">
            Customer Reviews
          </span>

          {isLoading ? (
            <h2
              id="reviews-heading"
              className="font-serif text-2xl text-charcoal font-normal mt-1"
            >
              Loading reviews...
            </h2>
          ) : totalCount === 0 ? (
            <div className="mt-1">
              <h2
                id="reviews-heading"
                className="font-serif text-2xl text-charcoal font-normal"
              >
                No reviews yet
              </h2>
              <p className="text-xs sm:text-sm font-body text-stone-muted mt-1">
                Be the first to share your experience with this piece.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3 mt-1.5">
              <h2
                id="reviews-heading"
                className="font-serif text-2xl sm:text-3xl text-charcoal font-normal"
              >
                {averageRating.toFixed(1)} / 5.0
              </h2>
              <div
                className="flex items-center gap-0.5 text-amber-500"
                aria-label={`Average rating ${averageRating.toFixed(1)} out of 5`}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(averageRating)
                        ? "fill-amber-500 text-amber-500"
                        : "text-stone-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-stone-muted font-body">
                Based on {totalCount} {totalCount === 1 ? "review" : "reviews"}
              </span>
            </div>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsWritingReview(!isWritingReview)}
        >
          {isWritingReview ? "Cancel" : "Write a Review"}
        </Button>
      </div>

      {/* Rating Distribution (Only when reviews exist) */}
      {!isLoading && totalCount > 0 && (
        <div className="bg-parchment border border-border rounded-sm p-4 sm:p-5 max-w-md space-y-2">
          {[5, 4, 3, 2, 1].map((stars) => {
            const countForStar = reviews.filter((r) => r.rating === stars).length;
            const pct = Math.round((countForStar / totalCount) * 100);
            return (
              <div key={stars} className="flex items-center gap-3 text-xs">
                <span className="w-12 text-charcoal font-medium shrink-0">
                  {stars} star{stars > 1 ? "s" : ""}
                </span>
                <div className="flex-1 h-2 bg-white border border-border/60 rounded-sm overflow-hidden">
                  <div
                    style={{ width: `${pct}%` }}
                    className="h-full bg-charcoal transition-all duration-300"
                  />
                </div>
                <span className="w-8 text-right text-stone-muted shrink-0">
                  {countForStar}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Submission Form */}
      {isWritingReview && (
        <form
          onSubmit={handleSubmitReview}
          className="bg-white p-6 border border-border rounded-sm space-y-4 max-w-2xl"
        >
          <h3 className="font-serif text-lg text-charcoal">Write a Review</h3>

          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider font-semibold text-charcoal block">
              Rating
            </label>
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Select rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setReviewRating(star)}
                  aria-label={`${star} star${star > 1 ? "s" : ""}`}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= reviewRating
                        ? "fill-amber-500 text-amber-500"
                        : "text-stone-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Your Name"
              placeholder="Full name"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              required
            />
            <Input
              label="Review Headline"
              placeholder="Summary of your experience"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              required
            />
          </div>

          <div>
            <label
              htmlFor="review-content-input"
              className="text-xs uppercase tracking-wider font-semibold text-charcoal block mb-1.5"
            >
              Your Review
            </label>
            <textarea
              id="review-content-input"
              rows={4}
              value={reviewContent}
              onChange={(e) => setReviewContent(e.target.value)}
              placeholder="Share details on finish quality, comfort, dimensions, or delivery..."
              required
              className="w-full rounded-sm border border-border bg-white px-3.5 py-2 text-sm text-charcoal focus:border-charcoal focus:outline-none focus:ring-1 focus:ring-charcoal"
            />
          </div>

          <Button type="submit" variant="primary" size="md" isLoading={isSubmitting}>
            Publish Review
          </Button>
        </form>
      )}

      {/* Written Reviews */}
      {!isLoading && totalCount > 0 && (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="bg-white border border-border p-5 sm:p-6 rounded-sm space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/60 pb-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div
                    className="flex items-center gap-0.5 text-amber-500"
                    aria-label={`Rated ${rev.rating} out of 5`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating
                            ? "fill-amber-500 text-amber-500"
                            : "text-stone-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-semibold text-xs text-charcoal">
                    {rev.authorName}
                  </span>
                  {rev.verifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-charcoal font-medium bg-parchment border border-border px-2 py-0.5 rounded-sm">
                      <CheckCircle className="h-3 w-3 text-emerald-700" />
                      <span>Verified Purchase</span>
                    </span>
                  )}
                </div>
                <span className="text-xs text-stone-muted">{rev.date}</span>
              </div>

              <div>
                <h3 className="font-serif text-base text-charcoal font-medium">
                  {rev.title}
                </h3>
                <p className="text-xs sm:text-sm font-body text-stone-muted mt-1.5 leading-relaxed">
                  {rev.content}
                </p>
              </div>

              {rev.roomPhotoUrl && (
                <div className="pt-1">
                  <div className="aspect-[16/9] sm:w-64 h-40 rounded-sm overflow-hidden border border-border bg-parchment">
                    <SafeImage
                      src={rev.roomPhotoUrl}
                      fallbackSrc="/product-sofa-1.jpg"
                      alt={`Installed ${productTitle}`}
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}

              {rev.sellerReply && (
                <div className="bg-parchment p-3.5 rounded-sm border-l-2 border-terracotta text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-medium text-charcoal">
                    <MessageSquare className="h-3.5 w-3.5 text-terracotta stroke-[1.5]" />
                    <span>Studio Response</span>
                  </div>
                  <p className="text-stone-muted leading-relaxed pl-5 font-body">
                    {rev.sellerReply}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
