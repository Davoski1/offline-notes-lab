import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  DEFAULT_MENU_GROUPS,
  DEFAULT_SOCIAL_LINKS,
  type MenuGroup,
  type SocialLink,
  type SocialPlatform,
} from "./indexMenuConfig";
import "./IndexMenuDrawer.css";

export type IndexMenuDrawerProps = {
  /** Grouped navigation items rendered inside the slide-over drawer. */
  groups?: MenuGroup[];
  /** Social links rendered as an icon row at the bottom of the drawer. */
  socialLinks?: SocialLink[];
  /** Label shown on the top-right pill button (e.g. "Menu", "Explore", "Index"). */
  buttonLabel?: string;
  /** Desktop keyboard shortcut hint badge on the trigger button. */
  shortcutHint?: "M" | "/";
  /** Optional controlled active section ID (without #). */
  activeSectionId?: string;
  /** Optional custom handler when a section item is clicked (defaults to smooth scroll). */
  onSelectSection?: (id: string) => void;
  /** Optional primary CTA label in the drawer footer (e.g. "Get in Touch"). */
  contactLabel?: string;
  /** Optional href or section hash for the drawer footer CTA. */
  contactHref?: string;
  /** Optional callback for the drawer footer CTA. */
  onContactClick?: () => void;
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

function MenuIcon() {
  return (
    <svg
      className="telxi-menu-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="4" y1="7" x2="20" y2="7" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="17" x2="14" y2="17" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      className="telxi-menu-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      className="telxi-link-arrow"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case "github":
      return (
        <svg
          className="telxi-social-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
        </svg>
      );
    case "linkedin":
      return (
        <svg
          className="telxi-social-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <line x1="8" y1="11" x2="8" y2="16" />
          <line x1="8" y1="8" x2="8" y2="8.01" />
          <path d="M12 16v-5" />
          <path d="M16 16v-3a2 2 0 0 0-4 0" />
        </svg>
      );
    case "x":
      return (
        <svg
          className="telxi-social-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 4l16 16" />
          <path d="M20 4L4 20" />
        </svg>
      );
    case "email":
      return (
        <svg
          className="telxi-social-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <polyline points="3 7 12 13 21 7" />
        </svg>
      );
  }
}

export function IndexMenuDrawer({
  groups = DEFAULT_MENU_GROUPS,
  socialLinks = DEFAULT_SOCIAL_LINKS,
  buttonLabel = "Menu",
  shortcutHint = "M",
  activeSectionId,
  onSelectSection,
  contactLabel = "Get in Touch",
  contactHref = "#socials",
  onContactClick,
}: IndexMenuDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [observedId, setObservedId] = useState<string>(
    groups[0]?.items[0]?.id ?? "",
  );
  const drawerId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  const sectionIds = useMemo(
    () => groups.flatMap((group) => group.items.map((item) => item.id)),
    [groups],
  );
  const totalCount = sectionIds.length;
  const currentActiveId = activeSectionId ?? observedId;

  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  const scrollToTarget = useCallback((targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleSelectItem = useCallback(
    (id: string) => {
      setObservedId(id);
      if (onSelectSection) {
        onSelectSection(id);
      } else {
        scrollToTarget(id);
      }
      closeMenu();
    },
    [closeMenu, onSelectSection, scrollToTarget],
  );

  const handleContact = useCallback(() => {
    if (onContactClick) {
      onContactClick();
    } else if (contactHref.startsWith("#")) {
      const targetId = contactHref.slice(1);
      setObservedId(targetId);
      scrollToTarget(targetId);
    }
    closeMenu();
  }, [closeMenu, contactHref, onContactClick, scrollToTarget]);

  // Track the section currently visible in the viewport unless controlled externally
  useEffect(() => {
    if (activeSectionId !== undefined || sectionIds.length === 0) return;

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setObservedId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [activeSectionId, sectionIds]);

  // Keyboard shortcuts: Esc to close, M or / to toggle
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;

      if (event.key === "/" || event.key.toLowerCase() === "m") {
        event.preventDefault();
        setIsOpen((prev) => !prev);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeMenu, isOpen]);

  // Body scroll lock and focus management
  useEffect(() => {
    if (isOpen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      closeRef.current?.focus();
      wasOpenRef.current = true;
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [isOpen]);

  return (
    <div className="telxi-menu-scope">
      {!isOpen && (
        <button
          ref={triggerRef}
          type="button"
          className="telxi-menu-trigger"
          aria-expanded={false}
          aria-controls={drawerId}
          aria-label={`Open navigation menu (${totalCount} sections)`}
          onClick={() => setIsOpen(true)}
        >
          <MenuIcon />
          <span>{buttonLabel}</span>
          <span className="telxi-menu-count" aria-hidden="true">
            {totalCount}
          </span>
          <kbd className="telxi-kbd-hint" aria-hidden="true">
            {shortcutHint}
          </kbd>
        </button>
      )}

      {isOpen && (
        <div
          className="telxi-drawer-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeMenu();
            }
          }}
        >
          <aside
            id={drawerId}
            className="telxi-drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Portfolio navigation index"
          >
            <button
              ref={closeRef}
              type="button"
              className="telxi-drawer-close"
              aria-label="Close navigation menu"
              onClick={closeMenu}
            >
              <CloseIcon />
              <span>Close</span>
              <kbd className="telxi-kbd-hint" aria-hidden="true">
                Esc
              </kbd>
            </button>

            <div className="telxi-drawer-header">
              <span className="telxi-drawer-eyebrow">
                <span className="telxi-eyebrow-dot" aria-hidden="true" />
                Index · 01–{String(totalCount).padStart(2, "0")}
              </span>
            </div>

            <nav className="telxi-drawer-nav" aria-label="Section index">
              {groups.map((group) => (
                <div key={group.title} className="telxi-nav-group">
                  <p className="telxi-nav-group-header">{group.title}</p>
                  <ul className="telxi-nav-list">
                    {group.items.map((item) => {
                      const isActive = currentActiveId === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            className={`telxi-drawer-link${isActive ? " is-active" : ""}`}
                            aria-current={isActive ? "location" : undefined}
                            onClick={() => handleSelectItem(item.id)}
                          >
                            <span className="telxi-link-number">
                              {item.number}
                            </span>
                            <span className="telxi-link-label">
                              {item.label}
                            </span>
                            {isActive ? (
                              <span
                                className="telxi-link-active-dot"
                                aria-hidden="true"
                              />
                            ) : (
                              <ArrowRightIcon />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>

            <div className="telxi-drawer-footer">
              {contactLabel && (
                <a
                  href={contactHref}
                  className="telxi-drawer-cta"
                  onClick={(event) => {
                    if (onContactClick || contactHref.startsWith("#")) {
                      event.preventDefault();
                      handleContact();
                    } else {
                      closeMenu();
                    }
                  }}
                >
                  {contactLabel}
                </a>
              )}

              {socialLinks.length > 0 && (
                <div className="telxi-social-row" aria-label="Social links">
                  {socialLinks.map((social) => {
                    const isMailto = social.href.startsWith("mailto:");
                    return (
                      <a
                        key={social.platform}
                        href={social.href}
                        target={isMailto ? undefined : "_blank"}
                        rel={isMailto ? undefined : "noopener noreferrer"}
                        className="telxi-social-btn"
                        aria-label={social.label}
                        title={social.label}
                        onClick={closeMenu}
                      >
                        <SocialIcon platform={social.platform} />
                      </a>
                    );
                  })}
                </div>
              )}

              <div className="telxi-shortcut-legend" aria-hidden="true">
                <span>
                  Press <code>M</code> or <code>/</code> to toggle
                </span>
                <span>
                  <code>Esc</code> to close
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default IndexMenuDrawer;
