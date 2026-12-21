import { Link, LinkTag, Style, styleTagProps } from 'scrivito'

function Icon({
  icon,
  size,
  className,
  title,
  withStyle,
}: {
  icon: string
  size: string | null
  className?: string
  title?: string
  withStyle?: Style | null
}) {
  const actualIcon = icon || 'bi-box'

  return (
    <i
      className={['bi', actualIcon, size, className].join(' ')}
      aria-hidden="true"
      title={title}
      {...styleTagProps(withStyle)}
    />
  )
}

export function IconComponent({
  icon,
  size,
  className,
  link,
  title,
  withStyle,
}: {
  icon: string
  size: string | null
  className?: string
  link: Link | null
  title?: string
  withStyle?: Style | null
}) {
  if (!link) {
    return (
      <Icon
        icon={icon}
        size={size}
        className={className}
        title={title}
        withStyle={withStyle}
      />
    )
  }

  const linkTitle = title || link.title() || ''

  return (
    <LinkTag to={link} aria-label={linkTitle}>
      <Icon
        icon={icon}
        size={size}
        className={className}
        title={linkTitle}
        withStyle={withStyle}
      />
    </LinkTag>
  )
}
