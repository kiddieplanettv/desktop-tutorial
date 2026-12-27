import {
  AbsoluteFill,
  Img,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import { Carrot } from "./Carrot";
import { FONT_FAMILY } from "./font";
import { Helper } from "./Helper";
import { Machine } from "./Machine";
import { Pandi } from "./Pandi";
import { Question } from "./Question";
import { GREEN_QUESTION } from "./speech";
import { GREEN_MIX } from "./timing";

/**
 * İkinci tur: mavi + sarı = yeşil. Lila ve Pamuk eşlik eder.
 * Zemin çizgisi (y=945) sabit kalarak her şey %75'e küçülür; kamera sabittir.
 */
export const PandiColorMachineGreen: React.FC = () => {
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
      <Sequence name="Lila">
        <Helper who="lila" x={176} ground={912} height={452} delay={6} />
      </Sequence>
      <Sequence
        name="Havuç ve makine"
        style={{
          transformOrigin: "0px 945px",
          scale: "0.75",
          translate: "265px 0px",
        }}
      >
        <Carrot mix={GREEN_MIX} painting="leaves" />
        <Machine mix={GREEN_MIX} />
      </Sequence>
      <Sequence name="Pamuk">
        <Helper who="pamuk" x={1752} ground={950} height={410} delay={0} flip />
      </Sequence>
      <Sequence
        name="Pandi"
        style={{
          transformOrigin: "0px 945px",
          scale: "0.75",
          translate: "280px 0px",
        }}
      >
        <Pandi speech={GREEN_QUESTION} />
      </Sequence>
      <Sequence name="Soru" from={3 * fps} durationInFrames={6 * fps}>
        <Question>Mavi ile sarı karışınca hangi renk olur?</Question>
      </Sequence>
    </AbsoluteFill>
  );
};
