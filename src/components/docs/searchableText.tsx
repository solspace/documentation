import { Children, cloneElement, isValidElement, type ReactNode } from 'react';
import CodeInline from '@theme/CodeInline';
import MDXCode from '@theme/MDXComponents/Code';
import fieldStyles from './FieldCards.module.css';

export function textContent(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (isValidElement<{ children?: ReactNode }>(node)) return textContent(node.props.children);

  return Children.toArray(node).map((child) => isValidElement(child) || typeof child === 'string' || typeof child === 'number'
    ? textContent(child)
    : '').join('');
}

export function highlight(node: ReactNode, expression: RegExp): ReactNode {
  return Children.map(node, (child) => {
    if (typeof child === 'string') {
      return child.split(expression).map((part, index) =>
        index % 2 ? <mark key={index} className={fieldStyles.searchMatch}>{part}</mark> : part,
      );
    }
    if (isValidElement<{ children?: ReactNode }>(child) && child.props.children != null) {
      const content = child.props.children;
      const highlighted = highlight(content, expression);
      if (child.type === MDXCode && typeof content === 'string' && !content.includes('\n')) {
        // MDXCode treats children containing a <mark> as a code block.
        return <CodeInline {...child.props} key={child.key}>{highlighted}</CodeInline>;
      }
      return cloneElement(child, {}, highlighted);
    }
    return child;
  });
}
