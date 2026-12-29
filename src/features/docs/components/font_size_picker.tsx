import { Minus, Plus } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
} from '@/components/ui/select';
import { IconButton } from '@/components/ui/icon';
import { useState } from 'react';

const fontSizes = [
    8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32, 36, 40, 44, 48, 54,
    60, 66, 72,
];

const fontSizeItems = fontSizes.map((size) => ({
    label: size.toString(),
    value: size.toString(),
}));

const FontSizePicker = () => {
    const [value, setValue] = useState(10);

    const handleDecrement = () => {
        if (value > 1) {
            setValue(value - 1);
        }
    };

    const handleIncrement = () => {
        setValue(value + 1);
    };

    return (
        <div className="flex items-center space-x-0.5 rounded-md">
            <IconButton
                onClick={handleDecrement}
                className="h-full aspect-square hover:bg-header-toolbar-hover"
            >
                <Minus className="h-3.5 w-3.5" />
            </IconButton>

            <Select
                value={value.toString()}
                onValueChange={(val) => setValue(parseInt(val!))}
            >
                <SelectTrigger
                    aria-label="Font size"
                    className="min-w-0 w-10 p-0 hover:bg-transparent "
                    showIcon={false}
                >
                    <input
                        value={value.toString()}
                        onChange={(e) => {
                            const rawInput = e.target.value;
                            const numericString = rawInput.replace(/\D/g, '');
                            const newValue =
                                numericString === ''
                                    ? 0
                                    : parseInt(numericString, 10);
                            setValue(newValue);
                        }}
                        className="w-full h-full px-2 text-center"
                    />
                </SelectTrigger>
                <SelectContent
                    alignItemWithTrigger={false}
                    className="w-16 p-0 ring-0 min-w-0"
                >
                    <SelectGroup className="flex flex-col  gap-1 w-full items-center justify-center">
                        {fontSizeItems.map((item) => (
                            <SelectItem
                                showIndicator={false}
                                key={item.value}
                                value={item.value}
                                className="text-md px-0 w-11/12 flex items-center justify-center text-center"
                            >
                                <p className="mx-auto">{item.label}</p>
                            </SelectItem>
                        ))}
                    </SelectGroup>
                </SelectContent>
            </Select>

            <IconButton
                onClick={handleIncrement}
                className="h-full aspect-square hover:bg-header-toolbar-hover"
            >
                <Plus className="h-3.5 w-3.5" />
            </IconButton>
        </div>
    );
};

export default FontSizePicker;
