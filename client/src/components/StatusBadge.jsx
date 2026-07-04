// just maps a status string to a css class - kept generic enough to use
// for sos status, incident verification status, resource status etc
export default function StatusBadge({ status }) {
  const className = `badge badge-${status?.replace(/\s+/g, '-')}`;
  return <span className={className}>{status}</span>;
}