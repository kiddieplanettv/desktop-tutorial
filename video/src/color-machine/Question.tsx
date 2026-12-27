import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
} from "remotion";

/** Soru kutusu. 3. saniyede gelir, bekleme bitince kaybolur. */
export const Question: React.FC<{
  readonly children: string;
  readonly duration?: number;
}> = ({ children, duration = 180 }) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <Interactive.Div
        name="Soru metni"
        style={{
          marginTop: 48,
          padding: "10px 56px",
          borderRadius: 60,
          boxShadow: "0 10px 28px rgba(60, 50, 110, 0.22)",
          backgroundColor: "#ffffff",
          color: "#4b4385",
          fontSize: 84,
          fontWeight: 800,
          lineHeight: 1.25,
          whiteSpace: "nowrap",
          opacity: interpolate(
            frame,
            [0, 12, duration - 12, duration],
            [0, 1, 1, 0],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
          translate: interpolate(frame, [0, 18], ["0px -40px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        {children}
      </Interactive.Div>
    </AbsoluteFill>
  );
};
