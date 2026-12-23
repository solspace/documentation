import { Children, isValidElement, type ComponentPropsWithoutRef, type ComponentType, type ReactNode } from 'react';
import Link from '@docusaurus/Link';
import EditionComparisonLayout from './EditionComparisonLayout';
import { editionPricing, editionPurchaseUrl } from '../editionPricing';
import ComparisonRowsMdx from './_comparison-rows.mdx';

const editions = ['Express', 'Lite', 'Pro'] as const;
const migrationColumns = { 'Express Forms': 1, 'Formie 3.x': 2 } as const;
type MigrationSource = keyof typeof migrationColumns;

type RowProps = ComponentPropsWithoutRef<'tr'>;
const ComparisonRows = ComparisonRowsMdx as ComponentType<{
  components: { tr: (props: RowProps) => ReactNode };
}>;

// The shared Markdown table keeps the migration source columns before the Freeform editions.
function comparisonRow({ children, ...props }: RowProps, source?: MigrationSource) {
  const cells = Children.toArray(children);
  const firstCell = cells[0];
  const label = isValidElement<{ children?: ReactNode }>(firstCell) ? firstCell.props.children : null;
  if (isValidElement<{ 'data-migration-only'?: boolean; 'data-editions-only'?: boolean }>(label)) {
    if (label.props['data-migration-only'] && !source) return null;
    if (label.props['data-editions-only'] && source) return null;
  }
  const sourceColumn = source ? migrationColumns[source] : undefined;
  return <tr {...props}>{cells.filter((_, index) => index === 0 || index === sourceColumn || index > 2)}</tr>;
}

const editionComponents = { tr: (props: RowProps) => comparisonRow(props) };
const migrationComponents = {
  'Express Forms': { tr: (props: RowProps) => comparisonRow(props, 'Express Forms') },
  'Formie 3.x': { tr: (props: RowProps) => comparisonRow(props, 'Formie 3.x') },
};

export default function ComparisonTable({ migrationFrom }: { migrationFrom?: MigrationSource }) {
  return (
    <EditionComparisonLayout
      product="Freeform"
      editions={editions.map(name => ({ name, ...editionPricing[name] }))}
      purchaseUrl={editionPurchaseUrl}
      migrationFrom={migrationFrom}
      compatibility={<>All editions support Craft 5 and Craft Cloud. <Link to="/craft/freeform/v5/setup/installing-updating/#requirements">Freeform 5.18.x</Link> is the last release series to support Craft 4.</>}
    >
      <ComparisonRows components={migrationFrom ? migrationComponents[migrationFrom] : editionComponents} />
    </EditionComparisonLayout>
  );
}
