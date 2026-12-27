import {
  AbsoluteFill,
  Easing,
  Img,
  Interactive,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Carrot } from "./Carrot";
import { FONT_FAMILY } from "./font";
import { Machine } from "./Machine";
import { Pandi } from "./Pandi";

const Question: React.FC = () => {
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
          opacity: interpolate(frame, [0, 12, 168, 180], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [0, 18], ["0px -40px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Bu iki renk karışınca hangi renk oluşur?
      </Interactive.Div>
    </AbsoluteFill>
  );
};

/** 20 saniyelik deneme sahnesi. Kamera sabit; ses henüz yok. */
export const PandiColorMachineTest: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{ fontFamily: FONT_FAMILY, backgroundColor: "#eef0f3" }}
    >
      <Sequence name="Renksiz bahçe">
        <Img
          src={staticFile("assets/background/garden.png")}
          style={{ width: 1920, height: 1080 }}
        />
      </Sequence>
      <Sequence name="Havuç">
        <Carrot />
      </Sequence>
      <Sequence name="Boya makinesi">
        <Machine />
      </Sequence>
      <Sequence name="Pandi">
        <Pandi />
      </Sequence>
      <Sequence name="Soru" from={3 * fps} durationInFrames={6 * fps}>
        <Question />
      </Sequence>
    </AbsoluteFill>
  );
};
