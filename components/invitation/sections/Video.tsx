import { sectionHeading } from "./ui";

export function Video({ embedUrl }: { embedUrl: string }) {
  return (
    <section className="px-8 py-12 text-center">
      <h2 className={sectionHeading}>Video</h2>
      <div className="mt-8 aspect-video overflow-hidden rounded-sm bg-(--bg)">
        <iframe
          src={embedUrl}
          title="Video perkahwinan"
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="size-full border-0"
        />
      </div>
    </section>
  );
}
