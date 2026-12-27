import { Composition } from "remotion";
import { PandiColorMachineTest } from "./color-machine/PandiColorMachineTest";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="PandiColorMachineTest"
      component={PandiColorMachineTest}
      durationInFrames={600}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ showPlaceholderLabels: true }}
    />
  );
};
