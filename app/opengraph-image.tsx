
import { ImageResponse } from "next/og";

export const alt = "ZenGym - Transform Your Fitness Journey";
export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "#101010",
          color: "#ffffff",
          fontFamily: "Arial",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 55,
            left: 65,
            color: "#ff6b00",
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: 5,
          }}
        >
          ZENGYM
        </div>

        <div
          style={{
            fontSize: 76,
            fontWeight: 900,
            textAlign: "center",
          }}
        >
          BUILD YOUR
        </div>

        <div
          style={{
            fontSize: 100,
            fontWeight: 900,
            color: "#ff6b00",
            marginTop: 5,
          }}
        >
          BEST SELF.
        </div>

        <div
          style={{
            fontSize: 27,
            color: "#cccccc",
            marginTop: 30,
          }}
        >
          FITNESS • STRENGTH • TRANSFORMATION
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 45,
            fontSize: 23,
            color: "#aaaaaa",
          }}
        >
          zengym.onrender.com
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
