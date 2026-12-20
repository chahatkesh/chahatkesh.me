export default function ContactStamp() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 112 136"
      className="absolute right-5 top-5 w-10 rotate-[9deg] select-none motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:hover:-translate-y-1 motion-safe:hover:rotate-3 motion-safe:active:scale-95 motion-safe:group-focus-within/contact:rotate-3 sm:right-8 sm:w-12 md:right-11 md:top-9 md:w-24"
    >
      <defs>
        <mask id="postage-edge">
          <rect width="112" height="136" fill="white" />
          <rect
            width="112"
            height="136"
            fill="none"
            stroke="black"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="0 8"
          />
        </mask>
        <linearGradient id="postage-sky" x2="0" y2="1">
          <stop stopColor="#408387" />
          <stop offset="1" stopColor="#f2d3a0" />
        </linearGradient>
      </defs>
      <g mask="url(#postage-edge)">
        <rect width="112" height="136" fill="#efe6cf" />
        <path fill="url(#postage-sky)" d="M9 9h94v104H9z" />
        <circle cx="72" cy="44" r="15" fill="#ffcc80" />
        <path
          fill="#528182"
          d="M9 70 29 49 38 57 62 31 83 58 96 45 103 51V105H9Z"
        />
        <path
          fill="#f6e6c2"
          d="m38 57 24-26 15 20-14-11 4 12-9-9-8 10 2-7zm47-1 11-11 7 6-7-2-4 6 1-4z"
        />
        <path fill="#285b60" d="m9 55 15 9 12-2 29 19 38-24v56H9Z" />
        <path fill="#143f44" d="M9 75q28 2 46 13 24-9 48-14v39H9Z" />
        <path fill="#a7cec0" d="M55 87q-37 5 2 9t-19 17h28q34-16-9-19t-2-7" />
        <path
          fill="#0e3035"
          d="m9 113 10-21h-5l9-17 8 17h-4l8 16 5-9h-3l5-10 6 10h-3l6 14zm63 0 8-18h-4l7-14 6 13 4-9h-5l8-17 7 17v28z"
        />
        <path
          d="M24 30q4-2 7 2 1-4 6-5m-1 11q3-1 5 2 1-3 5-4"
          fill="none"
          stroke="#143f44"
          strokeLinecap="round"
        />
        <text
          x="56"
          y="126"
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          letterSpacing="3"
          fill="#143f44"
        >
          INDIA
        </text>
      </g>
    </svg>
  );
}
