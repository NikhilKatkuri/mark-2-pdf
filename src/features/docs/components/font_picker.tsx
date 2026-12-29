import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { fontFamilyItems } from '@/utils/docs-font-families';

const FontPicker = () => {
    return (
        <Select items={fontFamilyItems}>
            <SelectTrigger className="w-30">
                <SelectValue placeholder="Text Style" />
            </SelectTrigger>
            <SelectContent
                className="w-65 ring-0 p-2 "
                alignItemWithTrigger={false}
            >
                <SelectGroup className="">
                    {fontFamilyItems.map((item) => (
                        <SelectItem
                            className="text-md"
                            key={item.value}
                            value={item.value}
                        >
                            <p className="turncate ">{item.label}</p>
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    );
};

export default FontPicker;
