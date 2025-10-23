export const SpringBatchIcon = ({ className }: { className?: string }) => (
    <svg
        className={className}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
    >
        {/* Capa superior */}
        <path
            d="M32 8L56 20L32 32L8 20L32 8Z"
            fill="#6DB33F"
            stroke="#4E8C2E"
            strokeWidth="1.5"
            strokeLinejoin="round"
        />
        {/* Capa media */}
        <path
            d="M32 24L56 36L32 48L8 36L32 24Z"
            fill="#6DB33F"
            stroke="#4E8C2E"
            strokeWidth="1.5"
            strokeLinejoin="round"
        />
        {/* Capa inferior */}
        <path
            d="M32 40L56 52L32 64L8 52L32 40Z"
            fill="#6DB33F"
            stroke="#4E8C2E"
            strokeWidth="1.5"
            strokeLinejoin="round"
        />
    </svg>
);
