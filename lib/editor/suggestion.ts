import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet, EditorView } from '@tiptap/pm/view';

type SuggestionState = {
  active: boolean;
  range: { from: number; to: number } | null;
  query: string | null;
  text: string | null;
};

export const suggestion = (options: any) => {
  const pluginKey = new PluginKey<SuggestionState>('suggestion');

  return Extension.create({
    name: 'suggestion',
    addProseMirrorPlugins() {
      const renderer = options.render();

      return [
        new Plugin<SuggestionState>({
          key: pluginKey,
          state: {
            init: (): SuggestionState => ({
              active: false,
              range: null,
              query: null,
              text: null,
            }),
            apply: (tr): SuggestionState => {
              const { selection } = tr;
              const { $from, $to } = selection;
              const text = $from.nodeBefore?.text || $from.parent.textContent;

              if (!$from.sameParent($to) || !$from.parent.isTextblock) {
                return { active: false, range: null, query: null, text: null };
              }

              const match = text.slice(0, $from.parentOffset).match(new RegExp(`\\${options.char}(\\w*)`));

              if (match) {
                const range = {
                  from: $from.pos - match[0].length,
                  to: $from.pos,
                };

                return {
                  active: true,
                  range,
                  query: match[1],
                  text: match[0],
                };
              }

              return { active: false, range: null, query: null, text: null };
            },
          },
          props: {
            handleKeyDown(view, event) {
              const pluginState = pluginKey.getState(view.state);

              if (!pluginState?.active) {
                return false;
              }

              return renderer.onKeyDown({ event });
            },

            decorations(state) {
              const pluginState = pluginKey.getState(state);

              if (!pluginState?.active || !pluginState.range) {
                return null;
              }

              return DecorationSet.create(state.doc, [
                Decoration.inline(pluginState.range.from, pluginState.range.to, {
                  nodeName: 'span',
                  class: 'suggestion',
                }),
              ]);
            },
          },
          view: () => ({
            update: (view: EditorView, prevState) => {
              const prev = pluginKey.getState(prevState);
              const next = pluginKey.getState(view.state);

              if (!prev || !next) {
                return;
              }

              if (!prev.active && next.active) {
                renderer.onStart({
                  editor: options.editor,
                  items: options.items,
                  command: options.command,
                });
              } else if (prev.active && !next.active) {
                renderer.onExit();
              } else if (prev.active && next.active) {
                renderer.onUpdate({
                  editor: options.editor,
                  items: options.items.filter((item: any) =>
                    item.title.toLowerCase().startsWith((next.query || '').toLowerCase())
                  ),
                  command: options.command,
                });
              }
            },
            destroy: () => {
              renderer.onExit();
            },
          }),
        }),
      ];
    },
  });
};

export default suggestion;
