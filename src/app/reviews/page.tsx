import type { Metadata } from "next";
import { Star } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/ui/FloatingWhatsApp";
import { DepthCard3D } from "@/components/ui/DepthCard3D";
import { ReviewSubmissionForm } from "@/components/reviews/ReviewSubmissionForm";
import { getApprovedReviews, getPublicSettings } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Client Reviews & Testimonials",
  description:
    "Read genuine, verified client reviews for Lakshmi Photography in Davangere, Karnataka, or share your experience from your wedding or family celebration.",
};

export default async function ReviewsPage() {
  const [settings, approvedReviews] = await Promise.all([
    getPublicSettings(),
    getApprovedReviews(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] text-[#29251F]">
      <Navbar whatsappNumber={settings.whatsapp} />

      <main className="flex-1 pt-32 sm:pt-40 pb-24 px-4 sm:px-6 lg:px-10">
        <div className="max-w-6xl mx-auto">
          <header className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-[11px] tracking-[0.3em] uppercase text-[#B99A60] mb-4">
              Client Reflections
            </p>
            <h1 className="font-playfair text-4xl sm:text-6xl font-normal">
              Stories &amp; Kind Words
            </h1>
            <div className="w-16 h-[1px] bg-[#B99A60] mx-auto my-6" />
            <p className="text-sm sm:text-base text-[#817363] leading-relaxed">
              Every review displayed here is submitted by a real family we have
              served and verified by our studio team.
            </p>
          </header>

          {/* Approved Floating 3D Reviews Grid */}
          {approvedReviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-24">
              {approvedReviews.map((review, idx) => (
                <DepthCard3D
                  key={review.id}
                  baseRotateDeg={idx % 2 === 0 ? -0.6 : 0.6}
                  intensity={6}
                  className="h-full"
                >
                  <article className="h-full bg-white border border-[#B99A60]/35 shadow-[0_22px_50px_rgba(41,37,31,0.08)] p-8 flex flex-col justify-between space-y-5">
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
                        <span className="text-[10px] tracking-[0.18em] uppercase text-[#817363]">
                          {new Date(review.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </span>
                      </div>

                      <p className="font-cormorant italic text-2xl text-[#29251F] leading-relaxed">
                        &ldquo;{review.reviewText}&rdquo;
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#EAE3D6]">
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
            </div>
          ) : (
            <DepthCard3D intensity={5} className="max-w-2xl mx-auto mb-20">
              <div className="p-12 bg-white border border-[#B99A60]/35 shadow-[0_22px_55px_rgba(41,37,31,0.08)] text-center space-y-3">
                <p className="font-cormorant italic text-3xl text-[#29251F]">
                  No Public Reviews Published Yet
                </p>
                <p className="text-sm text-[#817363] leading-relaxed">
                  We never fabricate testimonials. If Lakshmi Photography
                  recently photographed your wedding or event, we warmly invite
                  you to share your genuine feedback below.
                </p>
              </div>
            </DepthCard3D>
          )}

          {/* Review Submission Form */}
          <section id="submit-review" className="max-w-3xl mx-auto scroll-mt-32">
            <div className="text-center mb-8 space-y-2">
              <p className="text-[11px] tracking-[0.28em] uppercase text-[#B99A60]">
                Leave Feedback
              </p>
              <h2 className="font-playfair text-3xl font-normal">
                Share Your Experience
              </h2>
            </div>
            <div className="p-2 bg-white/60 border border-[#B99A60]/30 shadow-[0_24px_60px_rgba(41,37,31,0.07)]">
              <ReviewSubmissionForm />
            </div>
          </section>
        </div>
      </main>

      <Footer settings={settings} />
      <FloatingWhatsApp whatsappNumber={settings.whatsapp} />
    </div>
  );
}
