import { sectionHeading } from "./ui";

export function Gallery({ photos }: { photos: string[] }) {
  if (photos.length === 0) return null;
  // A wide lead photo only when the rest then fill the two-column grid evenly.
  const leadWide = photos.length % 2 === 1;
  return (
    <section className="px-8 py-12 text-center">
      <h2 className={sectionHeading}>Galeri</h2>
      <ul className="mt-8 grid grid-cols-2 gap-2">
        {photos.map((src, i) => (
          <li key={`${i}-${src}`} className={leadWide && i === 0 ? "col-span-2" : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element -- remote couple photos; no next/image config yet */}
            <img
              src={src}
              alt={`Galeri ${i + 1}`}
              loading="lazy"
              decoding="async"
              className={`w-full rounded-sm bg-(--bg) object-cover ${leadWide && i === 0 ? "aspect-[4/3]" : "aspect-square"}`}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
