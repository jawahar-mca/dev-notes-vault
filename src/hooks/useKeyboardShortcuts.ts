import { useEffect } from 'react';

interface ShortcutOptions {
  onFocusSearch: () => void;
  onEscape?: () => void;
}

export function useKeyboardShortcuts({
  onFocusSearch,
  onEscape,
}: ShortcutOptions) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName ?? '';
      const isEditingField =
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT' ||
        target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onFocusSearch();
        return;
      }

      if (event.key === '/' && !isEditingField) {
        event.preventDefault();
        onFocusSearch();
        return;
      }

      if (event.key === 'Escape' && onEscape) {
        onEscape();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onFocusSearch, onEscape]);
}
