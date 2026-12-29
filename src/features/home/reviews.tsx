import { Quotes, Star } from "@phosphor-icons/react/dist/ssr";
import { reviewsToShow } from "@/config/demo-content";

const COLORS = ["bg-[#6440b4]", "bg-[#1f6b6a]", "bg-[#a3485f]"];

/** What learners say, in large type. The words live in config/demo-content.ts. */
export function Reviews() {
  const reviews = reviewsToShow();
  if (reviews.length === 0) return null;
  return (
    <section className="container-page py-14" aria-labelledby="reviews">
      <h2 id="reviews">
        Join others <em>transforming</em> their lives through <strong>learning</strong>
      </h2>
      <ul className="mt-6 grid gap-4 lg:grid-cols-3">
        {reviews.map((review, at) => (
          <li key={review.name}>
            <figure className="flex h-full flex-col rounded-2xl border border-line bg-wall/70 p-6 md:p-8">
              <Quotes aria-hidden size={44} weight="fill" className="text-[#c3b5e4]" />
              <blockquote className="mt-4">
                <p className="font-display text-[2rem] font-semibold leading-tight">{review.headline}</p>
                <p className="mt-3 text-lg text-muted">{review.text}</p>
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-3 pt-8">
                <span aria-hidden className={`grid size-12 place-items-center rounded-full text-lg font-semibold text-chalk ${COLORS[at % COLORS.length]}`}>
                  {review.name[0]}
                </span>
                <span>
                  <span className="block font-semibold">{review.name}</span>
                  <span className="flex text-[#b4690e]" role="img" aria-label={`${review.stars} out of 5 stars`}>
                    {Array.from({ length: review.stars }, (_, star) => (
                      <Star key={star} size={16} weight="fill" />
                    ))}
                  </span>
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {reviews.some((review) => review.sample) && <p className="mt-3 text-xs text-muted">Demo: these are sample reviews.</p>}
    </section>
  );
}
