import { useLongPress } from "@/hooks/useLongPress";
import { JumpNFramesIcon } from "./Icons";

const HOLD_TIMEOUT = 500;

export function JumpNFramesButton(props: {
  n: number;
  onClick: () => void;
  onLongPress: () => void;
  onLongPressRelease: () => void;
  className?: string;
}) {
  const longPressProps = useLongPress(
    HOLD_TIMEOUT,
    props.onClick,
    props.onLongPress,
    props.onLongPressRelease,
  );

  return (
    <button className={props.className} {...longPressProps}>
      <JumpNFramesIcon n={props.n} />
    </button>
  );
}
