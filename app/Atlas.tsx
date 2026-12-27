// Illustrative electrode positions and contours, independent of patient data.
export default function Atlas() {
  return (
    <svg className="atlas" aria-hidden viewBox="-245 -230 490 460" fill="none">
      <defs>
        <clipPath id="scalp">
          <circle r="178" />
        </clipPath>
      </defs>
      <g stroke="currentColor" opacity=".6">
        <circle r="181" />
        <circle r="201" strokeDasharray="1 6" strokeWidth="3" />
        <path d="M-26-179L0-213 26-179M-180-28Q-210-30-194 18T-177 38M180-28Q210-30 194 18T177 38" />
      </g>
      <g clipPath="url(#scalp)">
        {Array.from({ length: 58 }, (_, i) => {
          const t = i / 57;
          return (
            <path
              key={i}
              transform={`translate(${-105 + t * 90} ${-90 + t * 88}) rotate(${t * 115}) scale(${0.05 + t * 1.65})`}
              stroke={i < 23 ? "#c6fa69" : i < 40 ? "#58e1ad" : "#1eb99a"}
              strokeWidth={1.1 / (0.05 + t * 1.65)}
              d="M-123-5C-147-79-46-156 16-130S41-41 110-26 162 113 92 123 34 71-46 104-83 17-123-5Z"
            />
          );
        })}
      </g>
      {[
        [-53, -142],
        [53, -142],
        [-127, -93],
        [-65, -75],
        [0, -82],
        [65, -75],
        [127, -93],
        [-154, 0],
        [-78, 0],
        [0, 0],
        [78, 0],
        [154, 0],
        [-127, 93],
        [-65, 75],
        [0, 82],
        [65, 75],
        [127, 93],
        [-53, 142],
        [53, 142],
      ].map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r="5"
          fill="#fff"
          stroke="#064137"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}
