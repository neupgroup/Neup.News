'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useEditor, EditorContent, ReactRenderer } from '@tiptap/react';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import Heading from '@tiptap/extension-heading';
import Bold from '@tiptap/extension-bold';
import Italic from '@tiptap/extension-italic';
import Underline from '@tiptap/extension-underline';
import Strike from '@tiptap/extension-strike';
import CodeBlock from '@tiptap/extension-code-block';
import Blockquote from '@tiptap/extension-blockquote';
import BulletList from '@tiptap/extension-bullet-list';
import OrderedList from '@tiptap/extension-ordered-list';
import ListItem from '@tiptap/extension-list-item';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import History from '@tiptap/extension-history';
import Placeholder from '@tiptap/extension-placeholder';
import suggestion from '@/lib/editor/suggestion';

import { 
    Heading2,
    Heading3,
    List, 
    ListOrdered,
    Quote,
    Image as ImageIcon,
    Table as TableIcon,
    Link as LinkIcon,
    Minus
} from 'lucide-react';
import { cn } from '@/lib/utils';

const CommandMenu = React.forwardRef(({ items, command, editor }: any, ref: any) => {
    const [selectedIndex, setSelectedIndex] = useState(0);

    const selectItem = (index: number) => {
        const item = items[index];
        if (item) {
            command(item);
        }
    };

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowUp') {
                setSelectedIndex((selectedIndex + items.length - 1) % items.length);
                return true;
            }
            if (e.key === 'ArrowDown') {
                setSelectedIndex((selectedIndex + 1) % items.length);
                return true;
            }
            if (e.key === 'Enter') {
                selectItem(selectedIndex);
                return true;
            }
            return false;
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [items, selectedIndex]);

    return (
        <div ref={ref} className="bg-card border border-border shadow-lg rounded-md p-2 w-72">
            {items.map((item: any, index: number) => (
                <button
                    key={index}
                    className={cn(
                        "flex items-center gap-2 p-2 rounded-md w-full text-left hover:bg-accent",
                        index === selectedIndex && "bg-accent"
                    )}
                    onClick={() => selectItem(index)}
                >
                    <div className="bg-secondary p-2 rounded-md">
                        {item.icon}
                    </div>
                    <div>
                        <p className="font-medium text-sm">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                </button>
            ))}
        </div>
    );
});
CommandMenu.displayName = "CommandMenu";

const commandItems = [
    {
      title: 'Heading 2',
      description: 'Create a medium-sized heading.',
      icon: <Heading2 size={18} />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).setNode('heading', { level: 2 }).run();
      },
    },
    {
      title: 'Heading 3',
      description: 'Create a small-sized heading.',
      icon: <Heading3 size={18} />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).setNode('heading', { level: 3 }).run();
      },
    },
    {
      title: 'Bulleted List',
      description: 'Create an unordered list.',
      icon: <List size={18} />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).toggleBulletList().run();
      },
    },
    {
      title: 'Numbered List',
      description: 'Create an ordered list.',
      icon: <ListOrdered size={18} />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).toggleOrderedList().run();
      },
    },
    {
      title: 'Quote',
      description: 'Create a quote block.',
      icon: <Quote size={18} />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).toggleBlockquote().run();
      },
    },
     {
      title: 'Image',
      description: 'Add an image from a URL.',
      icon: <ImageIcon size={18} />,
      command: ({ editor, range }: any) => {
        const url = window.prompt('Image URL');
        if (url) {
          editor.chain().focus().deleteRange(range).setImage({ src: url }).run();
        }
      },
    },
    {
      title: 'Table',
      description: 'Insert a 2x2 table.',
      icon: <TableIcon size={18} />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).insertTable({ rows: 2, cols: 2, withHeaderRow: true }).run();
      },
    },
    {
      title: 'Link',
      description: 'Add a link to selected text.',
      icon: <LinkIcon size={18} />,
      command: ({ editor, range }: any) => {
        const url = window.prompt('URL');
        if (url) {
            editor.chain().focus().deleteRange(range).setLink({ href: url }).run();
        }
      },
    },
    {
        title: 'Horizontal Rule',
        description: 'Insert a horizontal line.',
        icon: <Minus size={18} />,
        command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).setHorizontalRule().run();
        }
    }
  ];

export const Editor = ({ onUpdate, content, placeholder }: { onUpdate: (content: string) => void, content?: string, placeholder?: string }) => {
    const editor = useEditor({
        extensions: [
            Document,
            Paragraph,
            Text,
            Heading.configure({
                levels: [2, 3, 4],
            }),
            Bold,
            Italic,
            Underline,
            Strike,
            CodeBlock,
            Blockquote,
            BulletList,
            OrderedList,
            ListItem,
            Link.configure({
                openOnClick: false,
                autolink: true,
            }),
            Image,
            Table.configure({
                resizable: true,
            }),
            TableRow,
            TableHeader,
            TableCell,
            TaskList,
            TaskItem.configure({
                nested: true,
            }),
            History,
            Placeholder.configure({
                placeholder: placeholder || '',
            }),
            suggestion({
                char: '/',
                items: commandItems,
                command: ({ editor, range, props }: any) => {
                    props.command({ editor, range });
                },
                render: () => {
                    let component: any;
                    let popup: any;
                    return {
                        onStart: (props: any) => {
                            component = new ReactRenderer(CommandMenu, {
                                props,
                                editor: props.editor,
                            });
                            popup = props.editor.view.dom.parentElement.appendChild(component.element);
                        },
                        onUpdate(props: any) {
                            component.updateProps(props);
                        },
                        onKeyDown(props: any) {
                            return component.ref?.onKeyDown(props);
                        },
                        onExit() {
                            popup?.remove();
                            component.destroy();
                        },
                    };
                }
            })
        ],
        content: content || ``,
        editorProps: {
            attributes: {
                class: 'prose dark:prose-invert max-w-none focus:outline-none min-h-[300px]',
            },
        },
        onUpdate: ({ editor }) => {
            onUpdate(editor.getHTML());
        },
    });

    return <EditorContent editor={editor} />;
};
