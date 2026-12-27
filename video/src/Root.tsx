import { Composition } from "remotion";
import { PandiColorMachineGreen } from "./color-machine/PandiColorMachineGreen";
import { PandiColorMachineTest } from "./color-machine/PandiColorMachineTest";
import { PandiFilm } from "./film/PandiFilm";
import { FILM_LENGTH } from "./film/script";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PandiFilm"
        component={PandiFilm}
        durationInFrames={FILM_LENGTH}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="PandiColorMachineTest"
        component={PandiColorMachineTest}
        durationInFrames={600}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="PandiColorMachineGreen"
        component={PandiColorMachineGreen}
        durationInFrames={600}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
