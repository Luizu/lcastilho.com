import type { Locale } from "@portfolio/content";
import Link from "next/link";
import { getCaseStudies } from "@/modules/content/repository";
import styles from "./home-hero.module.css";

export function DispatchExhibit({ locale }: { readonly locale: Locale }) {
  const en = locale === "en";
  const dispatch = getCaseStudies(locale).find(
    (item) => item.frontmatter.translationKey === "omnichannel-logistics",
  );
  if (!dispatch) return null;
  return (
    <figure data-testid="hero-dispatch" className={styles.exhibit}>
      <figcaption className={styles.exhibitCaption}>
        <span>{en ? "Retail logistics" : "Logística no varejo"}</span>
        <span aria-hidden="true">01 / 04</span>
      </figcaption>
      <div className={styles.exhibitBody}>
        <p className={styles.exhibitHeadline}>
          <span aria-hidden="true">
            3 <i>→</i> 1
          </span>
          <span className="sr-only">{en ? "Three to one" : "De três para uma"}</span>
        </p>
        <p className={styles.exhibitSubtitle}>
          {en ? "Steps to dispatch an order" : "Etapas para despachar um pedido"}
        </p>
        <svg aria-hidden="true" focusable="false" viewBox="0 0 392 105" className={styles.tracks}>
          <g className={styles.rails}>
            <path d="M36 19h53q20 0 34 14l15 15q13 13 34 13h145" />
            <path d="M36 61h281" />
            <path d="M36 97h53q20 0 35-14l14-11q14-11 34-11h145" />
          </g>
          <g className={styles.feeds}>
            <path pathLength="1" data-line="1" d="M36 19h53q20 0 34 14l15 15q13 13 34 13h145" />
            <path pathLength="1" data-line="2" d="M36 61h281" />
            <path pathLength="1" data-line="3" d="M36 97h53q20 0 35-14l14-11q14-11 34-11h145" />
          </g>
          <g className={styles.marks}>
            <path d="M8 13h20v12H8zM8 55h20v12H8zM8 91h20v12H8zM13 16v6m5-6v6m5-6v6M13 58v6m5-6v6m5-6v6M13 94v6m5-6v6m5-6v6" />
          </g>
          <g className={styles.receipt}>
            <path
              className={styles.receiptStock}
              d="M309 34h64l12 15v39l-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-12-5z"
            />
            <path d="M373 34v15h12M320 48h35m-35 10h46m-46 10h12m5 0h9m5 0h3m5 0h7" />
          </g>
        </svg>
        <p className={styles.exhibitNote}>
          {en
            ? "One action, safe to retry without sending the same shipment twice."
            : "Uma ação que pode ser repetida sem enviar o mesmo pedido duas vezes."}
        </p>
      </div>
      <Link className={styles.exhibitLink} href={`/${locale}/cases/${dispatch.frontmatter.slug}`}>
        {en ? "See how dispatch changed" : "Veja como o despacho mudou"}
        <span aria-hidden="true">↗</span>
      </Link>
    </figure>
  );
}
