import Icon, { IconButton } from "@/components/ui/icon";
import Spacer from "@/components/ui/Spacer";
import TextStyleDropdown from "./text_style_dropdown";
import FontPicker from "./font_picker";
import FontSizePicker from "./font_size_picker";

const controlIcons1 = ["redo", "undo", "print", "text-spell-check"];

const DocumentToolbar = () => {
  return (
    <div className="w-full h-8 flex items-center">
      <div className="flex items-center h-full">
        <button className="px-3 p-2 rounded-full mr-1 items-center  flex gap-2 clickable">
          <Icon name="search" className="size-4" />
        </button>
        {controlIcons1.map((item) => {
          return (
            <IconButton
              key={item}
              name={item}
              size={4}
              className="hover:bg-bg-secondary"
            />
          );
        })}
        <Spacer />
        <TextStyleDropdown />
        <Spacer />
        <FontPicker />
        <Spacer />
        <FontSizePicker />
        <Spacer />
      </div>
    </div>
  );
};

export default DocumentToolbar;
