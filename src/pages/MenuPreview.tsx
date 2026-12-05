import IndexMenuDrawer from "../components/IndexMenuDrawer";
import { DEFAULT_MENU_GROUPS } from "../components/indexMenuConfig";
import "./MenuPreview.css";

export default function MenuPreview() {
  const sections = DEFAULT_MENU_GROUPS.flatMap((group) =>
    group.items.map((item) => ({ ...item, group: group.title })),
  );

  return (
    <div className="telxi-preview-page">
      <IndexMenuDrawer />

      <div className="telxi-preview-container">
        <header className="telxi-preview-hero">
          <span className="telxi-preview-badge">Telxi Style Guide · Menu Preview</span>
          <h1>Top-right index pill and slide-over navigation drawer.</h1>
          <p>
            Click the top-right Menu pill (or press <strong>M</strong> or{" "}
            <strong>/</strong>) to open the drawer, jump between sections with
            auto-close, and watch the active section highlight update as you
            scroll.
          </p>
          <div className="telxi-preview-actions">
            <a href="#socials" className="telxi-btn-primary">
              Get in Touch
            </a>
            <a href="?" className="telxi-btn-secondary">
              Back to Offline Notes Lab
            </a>
          </div>
        </header>

        <main className="telxi-preview-sections">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="telxi-preview-section"
            >
              <span className="telxi-preview-section-kicker">
                {section.number} · {section.group}
              </span>
              <h2>{section.label}</h2>
              <p>
                Placeholder preview section for <code>#{section.id}</code>. Scroll
                through these sections and reopen the Menu drawer to see active
                section highlighting in action.
              </p>
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}
