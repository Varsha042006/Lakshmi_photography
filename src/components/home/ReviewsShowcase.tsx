"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { ReviewItem } from "@/types";
import { DepthCard3D } from "@/components/ui/DepthCard3D";
import { EditorialReveal } from "@/components/ui/EditorialReveal";

interface ReviewsShowcaseProps {
  reviews: ReviewItem[];
}

export function ReviewsShowcase({ reviews }: ReviewsShowcaseProps) {
  const shouldReduceMotion = useReducedMotion();
  const [page, setPage] = useState(0);

  const pageSize = 3;
  const totalPages = Math.max(1, Math.ceil(reviews.length / pageSize));
  const visibleReviews = reviews.slice(page * pageSize, page * pageSize + pageSize);

  return (
    <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-14 bg-white border-t border-[#EAE3D6] overflow-hidden">
      <div className="max-w-[1600px] mx-auto">
        <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="space-y-3">
            <p className="text-[11px] tracking-[0.3em] uppercase text-[#B99A60]">
              Client Reflections
            </p>
            <h2 className="font-playfair text-3xl sm:text-5xl text-[#29251F] font-normal">
              Words from Our Families
            </h2>
          </div>

          {reviews.length > pageSize && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setPage((p) => (p - 1 + totalPages) % totalPages)
                }
                aria-label="Previous reviews"
                className="p-3 border border-[#B99A60]/45 text-[#29251F] hover:bg-[#FAF8F2] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => (p + 1) % totalPages)}
                aria-label="Next reviews"
                className="p-3 border border-[#B99A60]/45 text-[#29251F] hover:bg-[#FAF8F2] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </EditorialReveal>

        {reviews.length > 0 ? (
          <>
            <AnimatePresence mode="wait">
              <motion.div
                key={page}
                initial={shouldReduceMotion ? false : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 md:grid-cols-3 gap-8"
              >
                {visibleReviews.map((review, idx) => (
                  <DepthCard3D
                    key={review.id}
                    baseRotateDeg={idx === 1 ? 0 : idx === 0 ? -0.8 : 0.8}
                    intensity={6}
                    className="h-full"
                  >
                    <article className="h-full p-8 sm:p-9 bg-[#FAF8F2] border border-[#B99A60]/35 shadow-[0_22px_50px_rgba(41,37,31,0.08)] flex flex-col justify-between space-y-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating
                                    ? "fill-[#B99A60] text-[#B99A60]"
                                    : "text-[#EAE3D6]"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[10px] tracking-[0.2em] uppercase text-[#817363]">
                            Verified
                          </span>
                        </div>

                        <p className="font-cormorant italic text-2xl text-[#29251F] leading-relaxed">
                          &ldquo;{review.reviewText}&rdquo;
                        </p>
                      </div>

                      <div className="pt-5 border-t border-[#EAE3D6]">
                        <p className="font-playfair text-lg text-[#29251F]">
                          {review.customerName}
                        </p>
                        <p className="text-[11px] tracking-[0.18em] uppercase text-[#B99A60] mt-0.5">
                          {review.eventType}
                        </p>
                      </div>
                    </article>
                  </DepthCard3D>
                ))}
              </motion.div>
            </AnimatePresence>

            <div className="mt-14 text-center">
              <Link
                href="/reviews"
                className="inline-block px-8 py-4 border border-[#B99A60] text-[#29251F] text-[11px] tracking-[0.22em] uppercase hover:bg-[#B99A60] transition-colors"
              >
                Read &amp; Share Reviews
              </Link>
            </div>
          </>
        ) : (
          <DepthCard3D intensity={5} className="max-w-2xl mx-auto">
            <div className="text-center p-10 sm:p-14 bg-[#FAF8F2] border border-[#B99A60]/35 shadow-[0_24px_60px_rgba(41,37,31,0.08)] space-y-5">
              <div className="flex items-center justify-center gap-1.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-[#B99A60] text-[#B99A60]"
                  />
                ))}
              </div>
              <p className="font-cormorant italic text-3xl text-[#29251F]">
                Genuine Experiences Shared by Our Families
              </p>
              <p className="text-sm text-[#817363] max-w-md mx-auto leading-relaxed">
                We never publish fabricated testimonials—only genuine reviews
                submitted by clients and approved by our studio appear here.
              </p>
              <Link
                href="/reviews#submit-review"
                className="inline-block px-8 py-3.5 bg-[#29251F] text-[#FAF8F2] text-[11px] tracking-[0.22em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
              >
                Share Your Experience
              </Link>
            </div>
          </DepthCard3D>
        )}
      </div>
    </section>
  );
}
