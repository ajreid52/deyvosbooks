/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getVolume, volumes } from "../volumes";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return volumes.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const book = getVolume((await params).slug);
  if (!book) return {};
  const title = `Shadow of the Beast: ${book.volume} | AJ Griever`;
  const url = `https://deyvosbooks.com/books/${book.slug}`;
  return {
    title,
    description: book.description,
    openGraph: { title, description: book.description, url, images: [{ url: book.image, width: book.imageWidth, height: book.imageHeight, alt: book.imageAlt }] },
    twitter: { card: "summary_large_image", title, description: book.description, images: [book.image] },
  };
}

const Arrow = () => <span aria-hidden="true">↗</span>;

export default async function VolumePage({ params }: Props) {
  const book = getVolume((await params).slug);
  if (!book) notFound();
  const currentIndex = volumes.findIndex(({ slug }) => slug === book.slug);
  const previous = volumes[currentIndex - 1];
  const next = volumes[currentIndex + 1];

  return (
    <main className="volume-page">
      <header className="site-header inner-header">
        <Link className="wordmark" href="/" aria-label="Books of Deyvos home"><img src="/DeyvosLogo.png" alt="" aria-hidden="true" width="1083" height="1058" /><span>BOOKS OF DEYVOS</span></Link>
        <nav aria-label="Main navigation"><Link href="/books" aria-current="page">Books</Link><Link href="/stories">Stories</Link><Link href="/#world">Deyvos</Link><Link href="/#author">Author</Link><Link href="/newsletters">Newsletters</Link></nav>
      </header>
      <article className="volume-hero">
        <div className="volume-visual"><img src={book.image} alt={book.imageAlt} width={book.imageWidth} height={book.imageHeight} /></div>
        <div className="volume-copy">
          <p className="eyebrow">Shadow of the Beast</p>
          <h1>{book.volume}</h1>
          <p className="volume-subtitle">{book.subtitle}</p>
          <span className="volume-status">{book.status}</span>
          <p className="volume-premise">{book.premise}</p>
          <p className="volume-context">{book.volume === "Volume One" ? "Begin here. Birthright opens the first Deyvos novel." : "Inheritance continues directly from Birthright and is intended to be read second."}</p>
          <div className="volume-actions"><Link className="button primary" href="/#letters">Get release news <Arrow /></Link><Link className="text-link" href="/books">View all books</Link></div>
        </div>
      </article>
      <section className="volume-details" aria-labelledby="inside-title">
        <div className="volume-synopsis">
          <p className="eyebrow">The story</p>
          <h2 id="inside-title">Inside {book.subtitle}</h2>
          <p>{book.description}</p>
        </div>
        <div className="volume-highlights">
          {book.highlights.map((highlight) => <div key={highlight.title}><h3>{highlight.title}</h3><p>{highlight.text}</p></div>)}
        </div>
      </section>
      <aside className="reading-order" aria-label="Reading order">
        <div><p className="eyebrow">Reading order</p><h2>{previous ? "Continue the story from the beginning." : "The story continues."}</h2></div>
        <div className="reading-order-links">
          {previous && <Link href={`/books/${previous.slug}`}><small>Previous</small><strong>{previous.volume}: {previous.subtitle}</strong></Link>}
          {next && <Link href={`/books/${next.slug}`}><small>Next</small><strong>{next.volume}: {next.subtitle}</strong></Link>}
          {!next && <Link href="/books"><small>Return to</small><strong>All Books of Deyvos</strong></Link>}
        </div>
      </aside>
      <footer><Link className="wordmark" href="/" aria-label="Books of Deyvos home"><img src="/DeyvosLogo.png" alt="" aria-hidden="true" width="1083" height="1058" /><span>BOOKS OF DEYVOS</span></Link><p>Dark fantasy. Strange magic. Complicated people.</p><div><Link href="/stories">Stories</Link><Link href="/newsletters">Newsletters</Link><Link href="/privacy">Privacy</Link><a href="mailto:deyvosbooks@gmail.com">Contact</a><span>© {new Date().getFullYear()} AJ Griever</span></div></footer>
    </main>
  );
}
