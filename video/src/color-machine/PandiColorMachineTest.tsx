import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Carrot } from "./Carrot";
import { FONT_FAMILY } from "./font";
import { Garden } from "./Garden";
import { Machine } from "./Machine";
import { PandiPlaceholder } from "./PandiPlaceholder";

type Props = {
  readonly showPlaceholderLabels: boolean;
};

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
export const PandiColorMachineTest: React.FC<Props> = ({
  showPlaceholderLabels,
}) => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{ fontFamily: FONT_FAMILY, backgroundColor: "#eef0f3" }}
    >
      <Sequence name="Arka plan (geçici)">
        <Garden />
      </Sequence>
      <Sequence name="Havuç">
        <Carrot />
      </Sequence>
      <Sequence name="Boya makinesi">
        <Machine />
      </Sequence>
      <Sequence name="Pandi (geçici)">
        <PandiPlaceholder showLabel={showPlaceholderLabels} />
      </Sequence>
      <Sequence name="Soru" from={3 * fps} durationInFrames={6 * fps}>
        <Question />
      </Sequence>
    </AbsoluteFill>
  );
};
