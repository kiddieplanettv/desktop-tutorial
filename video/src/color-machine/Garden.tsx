/** GEÇİCİ yer tutucu: renksiz bahçe. Yerine background/*.png katmanları gelecek. */
export const Garden: React.FC = () => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#dfe4ea" />
        <stop offset="1" stopColor="#f5f6f8" />
      </linearGradient>
      <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d3d7da" />
        <stop offset="1" stopColor="#b4babf" />
      </linearGradient>
      <radialGradient id="bush" cx="0.4" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#e3e6e8" />
        <stop offset="1" stopColor="#c0c6ca" />
      </radialGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#sky)" />
    <g fill="#ffffff" opacity={0.9}>
      <ellipse cx={250} cy={260} rx={130} ry={42} />
      <ellipse cx={290} cy={225} rx={70} ry={48} />
      <ellipse cx={1690} cy={250} rx={140} ry={42} />
      <ellipse cx={1650} cy={215} rx={72} ry={50} />
    </g>
    <path
      d="M0 720 C 300 560 620 600 960 690 C 1300 580 1640 560 1920 700 V1080 H0Z"
      fill="#dcdfe2"
    />
    <g fill="url(#bush)">
      <circle cx={70} cy={740} r={110} />
      <circle cx={190} cy={780} r={80} />
      <circle cx={1850} cy={740} r={120} />
      <circle cx={1730} cy={785} r={80} />
    </g>
    <path
      d="M0 840 C 480 790 1440 790 1920 840 V1080 H0Z"
      fill="url(#ground)"
    />
  </svg>
);
