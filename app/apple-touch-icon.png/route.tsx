import { ImageResponse } from "next/og";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background: "linear-gradient(135deg, #2563eb 0%, #4f46e5 60%, #0f172a 100%)",
          borderRadius: "24%",
          display: "flex",
          height: "100%",
          justifyContent: "center",
          position: "relative",
          width: "100%",
        }}
      >
        <svg
          width="112"
          height="112"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M58 14L27 54H51L42 86L73 46H49L58 14Z"
            fill="#FFFFFF"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="77" cy="24" r="7" fill="#10B981" />
        </svg>
      </div>
    ),
    {
      width: 180,
      height: 180,
    },
  );
}
