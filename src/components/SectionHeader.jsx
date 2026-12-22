export default function SectionHeader({ title, aside }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      {aside && <span>{aside}</span>}
    </div>
  );
}
