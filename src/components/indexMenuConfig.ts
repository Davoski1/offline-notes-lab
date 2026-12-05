export type MenuSectionItem = {
  /** Index prefix shown before the label (e.g. "01"). */
  number: string;
  /** Target element ID (without #) for smooth scrolling and scroll-spy tracking. */
  id: string;
  /** Display label in the drawer. */
  label: string;
};

export type MenuGroup = {
  /** Small muted group header (e.g. "Work & Code"). */
  title: string;
  items: MenuSectionItem[];
};

export type SocialPlatform = "github" | "linkedin" | "x" | "email";

export type SocialLink = {
  platform: SocialPlatform;
  label: string;
  href: string;
};

export const DEFAULT_MENU_GROUPS: MenuGroup[] = [
  {
    title: "Work & Code",
    items: [
      { number: "01", id: "projects", label: "Projects" },
      { number: "02", id: "work-experience", label: "Work Experience" },
      { number: "03", id: "open-source", label: "Open Source Contributions" },
    ],
  },
  {
    title: "Background & Proof",
    items: [
      { number: "04", id: "certifications", label: "Certifications" },
      { number: "05", id: "education", label: "Education" },
      { number: "06", id: "volunteer-experience", label: "Volunteer Experience" },
    ],
  },
  {
    title: "Connect",
    items: [{ number: "07", id: "socials", label: "Socials" }],
  },
];

export const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
  { platform: "github", label: "GitHub", href: "https://github.com" },
  { platform: "linkedin", label: "LinkedIn", href: "https://linkedin.com" },
  { platform: "x", label: "X", href: "https://x.com" },
  { platform: "email", label: "Email", href: "mailto:hello@example.com" },
];
