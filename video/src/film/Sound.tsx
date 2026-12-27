import { Html5Audio, Sequence, staticFile } from "remotion";
import { FILM_LENGTH, isRecorded, SPEECH, type Line } from "./script";

export const Voice: React.FC<{ readonly lines: readonly Line[] }> = ({
  lines,
}) => (
  <>
    {lines
      .filter(([id]) => isRecorded(id))
      .map(([id, at]) => (
        <Sequence key={id} from={at} layout="none" name={`Ses ${id}`}>
          <Html5Audio src={staticFile(`audio/voice/${id}.mp3`)} />
        </Sequence>
      ))}
  </>
);

type Effect =
  | "pop"
  | "boing"
  | "glug"
  | "paint"
  | "sparkle"
  | "tada"
  | "ask"
  | "magic"
  | "swish";

export const Sfx: React.FC<{
  readonly name: Effect;
  readonly at: number;
  readonly volume?: number;
}> = ({ name, at, volume = 0.5 }) => (
  <Sequence from={at} layout="none" name={`Efekt ${name}`}>
    <Html5Audio src={staticFile(`audio/sfx/${name}.mp3`)} volume={volume} />
  </Sequence>
);

/** Konuşma sırasında yumuşakça kısılan fon müziği. */
export const Music: React.FC = () => (
  <Html5Audio
    loop
    loopVolumeCurveBehavior="extend"
    src={staticFile("audio/music.mp3")}
    volume={(frame) => {
      const near = SPEECH.reduce((max, { start, end }) => {
        const distance = Math.max(start - frame, frame - end, 0);
        return Math.max(max, 1 - distance / 14);
      }, 0);
      const edges = Math.min(1, frame / 20, (FILM_LENGTH - frame) / 75);
      return Math.max(0, edges) * (0.3 - 0.18 * near);
    }}
  />
);
