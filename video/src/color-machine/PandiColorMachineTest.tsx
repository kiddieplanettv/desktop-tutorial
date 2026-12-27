import {
  AbsoluteFill,
  Img,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import { Carrot } from "./Carrot";
import { FONT_FAMILY } from "./font";
import { Machine } from "./Machine";
import { Pandi } from "./Pandi";
import { Question } from "./Question";
import { ORANGE_QUESTION } from "./speech";
import { ORANGE_MIX } from "./timing";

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
        <Carrot mix={ORANGE_MIX} painting="body" />
      </Sequence>
      <Sequence name="Boya makinesi">
        <Machine mix={ORANGE_MIX} />
      </Sequence>
      <Sequence name="Pandi">
        <Pandi speech={ORANGE_QUESTION} />
      </Sequence>
      <Sequence name="Soru" from={3 * fps} durationInFrames={6 * fps}>
        <Question>Bu iki renk karışınca hangi renk oluşur?</Question>
      </Sequence>
    </AbsoluteFill>
  );
};
