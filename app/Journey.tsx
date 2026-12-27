import { fa, href } from "./content";
import styles from "./Journey.module.css";

const stages = [
  {
    title: "تحقیق و توسعه",
    text: "با روش‌های نوین روان‌شناسی و هوش مصنوعی، عملکرد مغز را مطالعه می‌کنیم.",
    page: 11,
    icon: (
      <>
        <circle cx="29" cy="28" r="18" />
        <path d="m42 41 12 12a3 3 0 0 1-4 4L38 45M16 29h7l4-8 5 15 4-7h6" />
        <path className={styles.accent} d="M49 7v10m-5-5h10" />
      </>
    ),
  },
  {
    title: "تولید محصولات دانش‌بنیان",
    text: "یافته‌های پژوهش را به نرم‌افزارهایی برای ارزیابی مغز کودکان و بزرگسالان تبدیل می‌کنیم.",
    page: 1,
    icon: (
      <>
        <path d="m20 24-8 4 20 10 20-10-8-4M12 28l-6 8 20 10 6-8 6 8 20-10-6-8M12 39v10l20 10 20-10V39M32 38v21" />
        <path d="M28 27v-3a10 10 0 1 1 8 0v3zm1 4h6" />
        <path
          className={styles.accent}
          d="M32 21v-4m-3-3 3 3 3-3M14 15h3m30 0h3M19 3l2 3m24-3-2 3"
        />
      </>
    ),
  },
  {
    title: "سنجش سلامت مغز و روان",
    text: "توانایی‌های شناختی و مهارت‌های فردی را برای هر فرد و در سطح سازمان ارزیابی می‌کنیم.",
    page: 9,
    icon: (
      <>
        <path d="M32 14c0-10-14-10-15 1-6 1-9 7-7 13-6 5-4 15 3 18 0 6 5 9 10 9 4 5 9 2 9-3zm0 0c0-10 14-10 15 1 6 1 9 7 7 13 6 5 4 15-3 18 0 6-5 9-10 9-4 5-9 2-9-3M17 15q0 7 7 7M10 28q8-3 11 5m-8 13q1-7 9-6m25-25q0 7-7 7m11 24q-1-7-9-6" />
        <path className={styles.accent} d="M37 32h5l3-6 4 10 3-5h7" />
      </>
    ),
  },
  {
    title: "رشد فردی و سازمانی",
    text: "بر اساس نیمرخ شناختی، مسیر تقویت توانایی‌های فردی و اجتماعی را پیشنهاد می‌دهیم.",
    page: 171,
    icon: (
      <>
        <path d="M51 27a21 21 0 1 1-14-14M43 30a13 13 0 1 1-9-9M16 49l-5 7m34-7 5 7" />
        <circle cx="30" cy="33" r="4" />
        <path
          className={styles.accent}
          d="M30 33 51 12m-7 7v-7l8-8v8h8l-8 7z"
        />
      </>
    ),
  },
];

export default function Journey() {
  return (
    <section
      id="journey"
      className={styles.journey}
      aria-labelledby="journey-title"
    >
      <div className="wrap">
        <h2 id="journey-title">
          با <span>گام‌های کوتاه</span> همراه شما هستیم
        </h2>
        <ol>
          {stages.map(({ title, page, text, icon }, i) => (
            <li key={page}>
              {i < stages.length - 1 && (
                <svg
                  className={styles.link}
                  viewBox="0 0 300 82"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0 41 C90 41 90 5 150 5 S210 41 300 41"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeDasharray="5 7"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}
              <a href={href(page)}>
                <span className={styles.node}>
                  <svg
                    width="50"
                    height="50"
                    viewBox="0 0 64 64"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    aria-hidden="true"
                  >
                    {icon}
                  </svg>
                  <b>{fa(i + 1)}</b>
                </span>
                <h3>
                  {title} <span aria-hidden="true">←</span>
                </h3>
                <p>{text}</p>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
