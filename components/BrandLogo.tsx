import Image from 'next/image';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'auto' | 'light';
  className?: string;
}

const sizes = {
  sm: { box: 28, image: 22 },
  md: { box: 36, image: 29 },
  lg: { box: 44, image: 36 },
};

export function BrandLogo({ size = 'md', variant = 'auto', className = '' }: BrandLogoProps) {
  const dimensions = sizes[size];
  const showLightVariant = variant === 'light';

  return (
    <span
      className={`relative inline-flex shrink-0 overflow-hidden items-center justify-center rounded-xl ${className}`}
      style={{ width: dimensions.box, height: dimensions.box }}
    >
      <Image
        src="/Dark Logo.png"
        alt="Ledgely logo"
        fill
        sizes="128px"
        quality={100}
        unoptimized
        className={`${showLightVariant ? 'hidden' : 'block dark:hidden'} scale-[1.45] object-cover object-center`}
      />
      <Image
        src="/Light Logo.png"
        alt="Ledgely logo"
        fill
        sizes="128px"
        quality={100}
        unoptimized
        className={`${showLightVariant ? 'block' : 'hidden dark:block'} scale-[1.45] object-cover object-center`}
      />
    </span>
  );
}
