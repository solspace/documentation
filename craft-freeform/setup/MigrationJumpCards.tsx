import CompactJumpCards from '@site/src/components/docs/CompactJumpCards';
import Icons from '@site/static/icons/cards';

export default function MigrationJumpCards({ checklistAnchor = '#migration-checklist' }: { checklistAnchor?: string }) {
  return (
    <CompactJumpCards
      label="Migration guide sections"
      themeIcons
      items={[
        { label: 'Run the migration', to: '#running-the-migration', icon: `/icons/cards/${Icons.SwapIcon}.svg` },
        { label: 'Migration checklist', to: checklistAnchor, icon: `/icons/cards/${Icons.CheckListIcon}.svg` },
        { label: 'Compare features', to: '#feature-comparison', icon: `/icons/cards/${Icons.ScaleIcon}.svg` },
      ]}
    />
  );
}
