const desktopWebp =
  '/hero/search-journey-768.webp 768w, /hero/search-journey-1024.webp 1024w'
const desktopJpg =
  '/hero/search-journey-768.jpg 768w, /hero/search-journey-1024.jpg 1024w'
const mobileWebp =
  '/hero/search-journey-mobile-640.webp 640w, /hero/search-journey-mobile-732.webp 732w, /hero/search-journey-mobile-860.webp 860w'
const mobileJpg =
  '/hero/search-journey-mobile-640.jpg 640w, /hero/search-journey-mobile-732.jpg 732w, /hero/search-journey-mobile-860.jpg 860w'

const highwayPath =
  'M 665.7 243.3 C 668.9 244.2, 675.0 246.6, 684.8 249.0 C 694.6 251.4, 711.3 255.0, 724.4 258.0 C 737.5 261.0, 749.8 264.0, 763.2 267.0 C 776.6 270.0, 794.6 273.0, 804.8 276.0 C 815.0 279.0, 824.9 282.0, 824.6 285.0 C 824.3 288.0, 816.9 291.0, 803.0 294.0 C 789.1 297.0, 762.0 300.0, 741.4 303.0 C 720.8 306.0, 696.6 309.0, 679.6 312.0 C 662.6 315.0, 648.2 318.0, 639.6 321.0 C 631.0 324.0, 631.1 327.0, 628.0 330.0 C 624.9 333.0, 620.9 336.0, 621.0 339.0 C 621.1 342.0, 625.5 345.0, 628.8 348.0 C 632.1 351.0, 635.4 354.0, 640.8 357.0 C 646.2 360.0, 652.9 363.0, 661.2 366.0 C 669.5 369.0, 679.8 372.0, 690.8 375.0 C 701.8 378.0, 714.6 381.0, 727.4 384.0 C 740.2 387.0, 754.6 390.0, 767.6 393.0 C 780.6 396.0, 793.0 399.0, 805.6 402.0 C 818.2 405.0, 831.9 408.0, 843.4 411.0 C 854.9 414.0, 864.6 417.0, 874.4 420.0 C 884.2 423.0, 893.5 426.0, 902.4 429.0 C 911.3 432.0, 920.0 435.0, 927.8 438.0 C 935.6 441.0, 942.8 444.0, 949.2 447.0 C 955.6 450.0, 961.1 453.0, 966.0 456.0 C 970.9 459.0, 974.8 462.0, 978.8 465.0 C 982.8 468.0, 986.4 471.0, 989.8 474.0 C 993.2 477.0, 996.1 480.0, 999.0 483.0 C 1001.9 486.0, 1004.7 489.0, 1007.0 492.0 C 1009.3 495.0, 1011.1 498.0, 1013.0 501.0 C 1014.9 504.0, 1016.9 507.5, 1018.4 510.0 C 1019.9 512.5, 1021.2 515.0, 1021.7 516.0'

export function AgencyHeroJourney() {
  return (
    <div className="agency-hero-journey">
      <picture>
        <source media="(max-width: 899px)" type="image/webp" srcSet={mobileWebp} sizes="100vw" />
        <source media="(max-width: 899px)" srcSet={mobileJpg} sizes="100vw" />
        <source type="image/webp" srcSet={desktopWebp} sizes="100vw" />
        <img
          src="/hero/search-journey-1024.jpg"
          srcSet={desktopJpg}
          sizes="100vw"
          alt=""
          width={1024}
          height={576}
          fetchPriority="high"
          decoding="async"
        />
      </picture>
      <div className="agency-hero-journey-grade" />
      <svg
        className="agency-hero-journey-overlay"
        viewBox="0 0 1024 576"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter id="agency-journey-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle className="is-origin" cx="661" cy="241" r="4.2" />
        <path className="is-trace" d={highwayPath} />
        <path className="is-leader" d="M 708 214 L 668 238" />
        <g className="is-query">
          <circle cx="716" cy="198" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path
            d="M 720.1 202.2 L 725.4 207.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <text x="732" y="202">
            Best SUVs for Cleveland winters
          </text>
        </g>
      </svg>
    </div>
  )
}
