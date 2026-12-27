"use client";
import { useRef, useState } from "react";

export default function Gallery({
  photos,
  title,
}: {
  photos: string[];
  title: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, set] = useState(0);
  const move = (step: number) =>
    set((i) => (i + step + photos.length) % photos.length);
  const caption = (i: number) => title + " " + (i + 1).toLocaleString("fa-IR");
  return (
    <>
      <div className="grid gallery">
        {photos.map((src, i) => (
          <button
            key={src + i}
            onClick={() => {
              set(i);
              dialog.current?.showModal();
            }}
          >
            <img loading="lazy" src={src} alt={caption(i)} />
          </button>
        ))}
      </div>
      <dialog
        className="viewer"
        ref={dialog}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(1);
          if (e.key === "ArrowRight") move(-1);
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <img src={photos[current]} alt={caption(current)} loading="lazy" />
        <section>
          <button
            onClick={() => dialog.current?.close()}
            aria-label="بستن تصویر"
          >
            ×
          </button>
          {photos.length > 1 && (
            <>
              <button onClick={() => move(-1)} aria-label="تصویر قبلی">
                →
              </button>
              <output>
                {(current + 1).toLocaleString("fa-IR")} از{" "}
                {photos.length.toLocaleString("fa-IR")}
              </output>
              <button onClick={() => move(1)} aria-label="تصویر بعدی">
                ←
              </button>
            </>
          )}
          <a href={photos[current]} target="_blank" rel="noreferrer">
            اندازه اصلی
          </a>
        </section>
      </dialog>
    </>
  );
}
