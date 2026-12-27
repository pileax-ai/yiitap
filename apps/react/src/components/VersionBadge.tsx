export interface VersionBadgeProps {
  package: string
  version?: string
}

export function VersionBadge(props: VersionBadgeProps) {
  const pkg = props.package

  return (
    <a
      className="version-badge"
      href={`https://www.npmjs.com/package/${pkg}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {props.version ? (
        <span className="version-badge__pill">v{props.version}</span>
      ) : (
        <img
          src={`https://img.shields.io/npm/v/${pkg}.svg`}
          alt="NPM version"
        />
      )}
    </a>
  )
}

export default VersionBadge
