export function BrandLogo({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="veloraGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="55%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#veloraGrad)" />
      <path
        d="M11 13.5C11 12.1193 12.1193 11 13.5 11H26.5C27.8807 11 29 12.1193 29 13.5V16.8C27.6 17.1 26.5 18.4 26.5 20C26.5 21.6 27.6 22.9 29 23.2V26.5C29 27.8807 27.8807 29 26.5 29H13.5C12.1193 29 11 27.8807 11 26.5V23.2C12.4 22.9 13.5 21.6 13.5 20C13.5 18.4 12.4 17.1 11 16.8V13.5Z"
        stroke="white"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 16L20 24L22.5 16"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default BrandLogo;
