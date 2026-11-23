import React, { useState, useEffect } from "react";
import { Star, CheckCircle, MessageSquare } from "lucide-react";
import { Review } from "@/types";
import { api } from "@/services/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToastStore } from "@/stores/toastStore";

interface ReviewSectionProps {
  productId: string;
  productTitle: string;
  rating: number;
  reviewCount: number;
}

export function ReviewSection({
  productId,
  productTitle,
  rating,
  reviewCount,
}: ReviewSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isWritingReview, setIsWritingReview] = useState(false);
  const { addToast } = useToastStore();

  // Form state
  const [authorName, setAuthorName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewContent, setReviewContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;
    api.getProductReviews(productId).then((data) => {
      if (isMounted) {
        setReviews(data);
        setIsLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [productId]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !reviewTitle.trim() || !reviewContent.trim()) return;

    setIsSubmitting(true);
    const newRev = await api.addReview({
      productId,
      productTitle,
      authorName,
      rating: reviewRating,
      title: reviewTitle,
      content: reviewContent,
    });

    setReviews([newRev, ...reviews]);
    setIsSubmitting(false);
    setIsWritingReview(false);
    setAuthorName("");
    setReviewTitle("");
    setReviewContent("");

    addToast({
      type: "success",
      title: "Review Published",
      description: "Thank you for sharing your architectural critique.",
    });
  };

  return (
    <section className="space-y-8 pt-12 border-t border-border">
      {/* Header and Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-stone-muted font-semibold block">
            Client Impressions & Verified Room Photography
          </span>
          <div className="flex items-center gap-3 mt-1">
            <h3 className="font-serif text-3xl text-charcoal font-normal">
              {rating.toFixed(1)} / 5.0
            </h3>
            <div className="flex items-center text-amber-600">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.round(rating) ? "fill-amber-500 text-amber-500" : "text-stone-300"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-stone-muted">
              Based on {reviewCount} client verifications
            </span>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsWritingReview(!isWritingReview)}
        >
          {isWritingReview ? "Cancel Review" : "Write a Critique"}
        </Button>
      </div>

      {/* Review Submission Form Drawer / Panel */}
      {isWritingReview && (
        <form
          onSubmit={handleSubmitReview}
          className="bg-white p-6 border border-border rounded-sm space-y-4 animate-in fade-in slide-in-from-top-2"
        >
          <h4 className="font-serif text-lg text-charcoal">Submit an Architectural Critique</h4>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wider font-semibold text-charcoal block">
              Rating
            </label>
            <div className="flex items-center gap-1.5 cursor-pointer">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setReviewRating(star)}
                  className="p-1 hover:scale-110 transition-transform"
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
              label="Your Name or Studio"
              placeholder="e.g. Liam Vance (Architect)"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              required
            />
            <Input
              label="Review Headline"
              placeholder="e.g. Flawless joinery and quiet presence"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider font-semibold text-charcoal block mb-1.5">
              Detailed Impressions
            </label>
            <textarea
              rows={4}
              value={reviewContent}
              onChange={(e) => setReviewContent(e.target.value)}
              placeholder="Describe material tactile feel, delivery experience, dimensional spatial fit..."
              required
              className="w-full rounded-sm border border-border bg-white px-3.5 py-2 text-sm text-charcoal focus:border-charcoal focus:outline-none focus:ring-1 focus:ring-charcoal"
            />
          </div>

          <Button type="submit" variant="primary" size="md" isLoading={isSubmitting}>
            Publish Review
          </Button>
        </form>
      )}

      {/* Reviews List */}
      <div className="space-y-6">
        {isLoading ? (
          <div className="text-center py-8 text-xs text-stone-muted">
            Loading verified critiques...
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-8 text-xs text-stone-muted bg-white border border-border rounded-sm">
            Be the first to review this piece for our architectural archive.
          </div>
        ) : (
          reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white border border-border p-6 rounded-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/50 pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating ? "fill-amber-500 text-amber-500" : "text-stone-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-semibold text-xs text-charcoal">
                    {rev.authorName}
                  </span>
                  {rev.verifiedPurchase && (
                    <span className="flex items-center gap-1 text-[11px] text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-sm">
                      <CheckCircle className="h-3 w-3" />
                      Verified Owner
                    </span>
                  )}
                </div>
                <span className="text-xs text-stone-muted">{rev.date}</span>
              </div>

              <div>
                <h5 className="font-serif text-base text-charcoal font-medium">
                  {rev.title}
                </h5>
                <p className="text-xs text-stone-muted mt-1.5 leading-relaxed">
                  {rev.content}
                </p>
              </div>

              {/* Client Room Photo if present */}
              {rev.roomPhotoUrl && (
                <div className="pt-2">
                  <span className="text-[10px] uppercase tracking-wider text-stone-muted font-semibold block mb-1.5">
                    Customer Room Installation
                  </span>
                  <div className="aspect-[16/9] sm:w-72 h-44 rounded-sm overflow-hidden border border-border bg-parchment">
                    <img
                      src={rev.roomPhotoUrl}
                      alt="Customer installed piece"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}

              {/* Artisan Seller Reply */}
              {rev.sellerReply && (
                <div className="bg-parchment/80 p-3.5 rounded-sm border-l-2 border-terracotta text-xs space-y-1 mt-3">
                  <div className="flex items-center gap-1.5 font-semibold text-charcoal">
                    <MessageSquare className="h-3.5 w-3.5 text-terracotta" />
                    <span>Response from Workshop Artisan:</span>
                  </div>
                  <p className="text-stone-muted leading-relaxed pl-5">
                    {rev.sellerReply}
                  </p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
