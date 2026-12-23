import type { PrismGrammar } from 'prism-react-renderer';

const symfonyExpression: PrismGrammar = {
  comment: {
    pattern: /\/\*[\s\S]*?\*\//,
    greedy: true,
  },
  string: {
    pattern: /(["'])(?:\\[\s\S]|(?!\1)[^\\])*\1/,
    greedy: true,
  },
  boolean: /\b(?:true|false)\b/,
  keyword: /\bnull\b/,
  number: /(?:\b\d+(?:_\d+)*(?:\.(?!\.)(?:\d+(?:_\d+)*)?)?|(?<![\w.])\.\d+(?:_\d+)*)(?:[eE][+-]?\d+(?:_\d+)*)?(?!\w)/,
  operator: /\b(?:not\s+in|starts\s+with|ends\s+with|contains|matches|not|xor|and|or|in)\b|===|!==|==|!=|<=|>=|&&|\|\||<<|>>|\.\.|\*\*|\?\?|\?\.|[!|^&<>+\-~*/%?]/,
  function: /\b[A-Za-z_]\w*(?=\s*\()/,
  variable: /\b[A-Za-z_]\w*\b/,
  punctuation: /[()[\]{}.,:]/,
};

export default symfonyExpression;
