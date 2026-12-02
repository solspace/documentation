import Link from '@docusaurus/Link';

interface PrimaryButtonWithLink {
  to: string;
  label?: string;
  iconSrc?: string;
  outline?: boolean;
  arrowDown?: boolean;
  classes?: string;
  size?: string;
  mobileHidden?: boolean;
}

interface ButtonProps {
  items: PrimaryButtonWithLink[];
}

const PrimaryButtonWithLink: React.FC<PrimaryButtonWithLink> = ({
  to,
  label,
  iconSrc,
  outline = false,
  arrowDown = false,
  classes,
  size,
  mobileHidden = false,
}) => {
  return (
    <Link
      to={to}
      className={`primary-btn ${classes || ''} ${
        size === 'sm' ? 'text-sm py-2 px-2' : 'text-md py-2 px-4'
      } ${outline ? 'outline-btn' : ''} ${mobileHidden ? 'mobile-hidden' : ''} ${iconSrc ? 'primary-btn--with-icon' : ''}`}
    >
      <span
        className={`${arrowDown ? 'arrow-down' : ''} ${iconSrc ? 'inline-flex items-center gap-2' : ''}`}
      >
        {iconSrc && <img src={iconSrc} alt="" width={20} height={20} className="shrink-0" />}
        {label || 'Learn more'}
      </span>
    </Link>
  );
};

const FlexButton: React.FC<ButtonProps> = ({ items }) => {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap gap-2 md:gap-3 justify-center">
        {items.map((item, index) => (
          <PrimaryButtonWithLink
            key={`${item.to}-${item.label ?? 'btn'}-${index}`}
            to={item.to}
            label={item.label || 'Learn more'}
            iconSrc={item.iconSrc}
            outline={item?.outline || false}
            arrowDown={item?.arrowDown || false}
            mobileHidden={item?.mobileHidden || false}
          />
        ))}
      </div>
    </div>
  );
};

export { PrimaryButtonWithLink, FlexButton };
