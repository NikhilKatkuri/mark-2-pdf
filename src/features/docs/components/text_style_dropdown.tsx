import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type TextBlockType =
    | 'paragraph'
    | 'title'
    | 'subtitle'
    | 'heading_1'
    | 'heading_2'
    | 'heading_3'
    | 'caption';

const paragraphStyleItems: { label: string; value: TextBlockType }[] = [
    { label: 'Normal text', value: 'paragraph' },
    { label: 'Title', value: 'title' },
    { label: 'Subtitle', value: 'subtitle' },
    { label: 'Heading 1', value: 'heading_1' },
    { label: 'Heading 2', value: 'heading_2' },
    { label: 'Heading 3', value: 'heading_3' },
    { label: 'Caption', value: 'caption' },
];

const TextStyleDropdown = () => {
    return (
        <Select items={paragraphStyleItems}>
            <SelectTrigger className="w-30">
                <SelectValue placeholder="Text Style" />
            </SelectTrigger>
            <SelectContent
                className="w-60 ring-0 p-2"
                alignItemWithTrigger={false}
            >
                <SelectGroup className="">
                    {paragraphStyleItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                            {item.label}
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    );
};

export default TextStyleDropdown;
