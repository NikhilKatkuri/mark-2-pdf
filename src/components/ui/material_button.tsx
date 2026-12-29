import type { HtmlHTMLAttributes } from "react";
import Icon from "./icon";

interface MaterialButtonProps extends HtmlHTMLAttributes<HTMLButtonElement> {
  onSecondaryClick?: () => void;
  title?: string;
}

const MaterialButton = ({
  onSecondaryClick,
  title = "Share",
  ...props
}: MaterialButtonProps) => {
  return (
    <div className="flex items-center">
      <button
        {...props}
        className="bg-sky/60 h-10 px-4 pr-3 rounded-l-full flex gap-2 items-center cursor-pointer smooth-300 scale-100 active:scale-95  justify-center mr-0.5"
      >
        <Icon name="lock" size={4} />
        <p className="text-sm">{title}</p>
      </button>
      <button
        onClick={onSecondaryClick}
        className="bg-sky/60 h-10  rounded-r-full flex px-3 pr-4 items-center cursor-pointer smooth-300 scale-100 active:scale-95  justify-center"
      >
        <Icon name="down_filled" size={4} />
      </button>
    </div>
  );
};

export default MaterialButton;
