const menus = ['file', 'edit', 'view', 'insert', 'format', 'tools', 'help'];

const DocumentTitleBar = () => {
    return (
        <div className="flex items-center">
            {menus.map((menu, index) => {
                return (
                    <button
                        key={menu}
                        tabIndex={index}
                        className="clickable px-2 py-1 hover:bg-surface-hover rounded-md text-sm"
                    >
                        {menu.charAt(0).toUpperCase() + menu.slice(1)}
                    </button>
                );
            })}
        </div>
    );
};

export default DocumentTitleBar;
