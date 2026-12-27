import { AbsoluteFill, Sequence } from "remotion";
import { FONT_FAMILY } from "../color-machine/font";
import { Goodbye, Magic } from "./Finale";
import { Intro } from "./Intro";
import { Recap } from "./Recap";
import { Round } from "./Round";
import { SCENES } from "./script";
import { Music, Sfx } from "./Sound";
import { CURTAIN, PaintCurtain } from "./Stage";

const renderScene = ({ id, lines }: (typeof SCENES)[number]) => {
  switch (id) {
    case "intro":
      return <Intro />;
    case "recap":
      return <Recap />;
    case "magic":
      return <Magic />;
    case "goodbye":
      return <Goodbye />;
    default:
      return <Round id={id} lines={lines} />;
  }
};

/** Pandi'nin Sihirli Renk Makinesi: tam film. Akış script.ts içindedir. */
export const PandiFilm: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: FONT_FAMILY, backgroundColor: "#eef0f3" }}>
    {SCENES.map((scene) => (
      <Sequence
        key={scene.id}
        name={scene.id}
        from={scene.from}
        durationInFrames={scene.duration}
      >
        {renderScene(scene)}
      </Sequence>
    ))}
    {SCENES.slice(1).map(({ id, from }) => (
      <Sequence
        key={id}
        name={`Geçiş: ${id}`}
        from={from - CURTAIN / 2}
        durationInFrames={CURTAIN}
      >
        <PaintCurtain />
        <Sfx name="swish" at={0} />
      </Sequence>
    ))}
    <Music />
  </AbsoluteFill>
);
