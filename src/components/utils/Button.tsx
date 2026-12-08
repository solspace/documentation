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
      <span className={iconSrc ? 'gap-2' : undefined}>
        {iconSrc && <img src={iconSrc} alt="" width={20} height={20} className="shrink-0" />}
        {label || 'Learn more'}
        <svg
          className="primary-btn__arrow"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d={arrowDown ? 'M8 3v10m-4-4 4 4 4-4' : 'M3 8h10m-4-4 4 4-4 4'} />
        </svg>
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
