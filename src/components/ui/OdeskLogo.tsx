export function OdeskLogo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const iconSize = size === 'sm' ? 24 : 28;
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="8" fill="#1D35B3" />
        <path
          d="M18 6.5L19.8 9.2L23 8.5L23.4 11.7L26.5 12.6L25.4 15.6L27.9 17.8L25.4 20L26.5 23L23.4 23.9L23 27.1L19.8 26.4L18 29.1L16.2 26.4L13 27.1L12.6 23.9L9.5 23L10.6 20L8.1 17.8L10.6 15.6L9.5 12.6L12.6 11.7L13 8.5L16.2 9.2L18 6.5Z"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M18 13.5C16.3 13.5 15 14.8 15 16.4C15 17.4 15.5 18.2 16.3 18.8V20.2H19.7V18.8C20.5 18.2 21 17.4 21 16.4C21 14.8 19.7 13.5 18 13.5Z"
          fill="#FFFFFF"
        />
        <path
          d="M16.6 22.1H19.4"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span
        style={{ fontFamily: 'var(--font-display)' }}
        className={`font-semibold tracking-[-0.02em] text-[#171717] leading-none ${
          size === 'sm' ? 'text-[15px]' : 'text-[17px]'
        }`}
      >
        O-Desk
      </span>
    </span>
  );
}
