import React, { useEffect, useRef, useState } from "react";
import { Image, Tag } from "antd";
import {
  CalendarFilled,
  CloseOutlined,
  DesktopOutlined,
  EnvironmentFilled,
  FileTextOutlined,
  GithubOutlined,
  LinkedinFilled,
  MailFilled,
  MenuOutlined,
  MoonFilled,
  PhoneFilled,
  ReadOutlined,
  SafetyCertificateOutlined,
  SunFilled,
  TrophyFilled,
} from "@ant-design/icons";
import { PopupModal } from "react-calendly";
import "./App.scss";
import resume from "./resume.json";
import ProjectsGrid from "./components/ProjectsGrid";
import RadarStats from "./components/RadarStats";

const expertiseSectionId = "skills-summary";
const expertiseTitle = "Roles & Expertise";

const resolveAssetPath = (assetPath = "") => {
  if (!assetPath) {
    return "";
  }

  if (/^(https?:)?\/\//.test(assetPath)) {
    return assetPath;
  }

  const publicUrl = process.env.PUBLIC_URL || "";
  const normalizedPath = assetPath.replace(/^\.?\//, "");

  return `${publicUrl}/${normalizedPath}`.replace(/([^:]\/)\/+/g, "$1");
};

const updateMetaTag = (attribute, value, content) => {
  let tag = document.head.querySelector(`meta[${attribute}="${value}"]`);

  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, value);
    document.head.appendChild(tag);
  }

  tag.setAttribute("content", content);
};

const updateLinkTag = (rel, href) => {
  let link = document.head.querySelector(`link[rel="${rel}"]`);

  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", rel);
    document.head.appendChild(link);
  }

  link.setAttribute("href", href);
};

const updateStructuredData = (payload) => {
  let script = document.head.querySelector(
    'script[data-portfolio-schema="person"]'
  );

  if (!script) {
    script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.portfolioSchema = "person";
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify(payload);
};

const THEME_STORAGE_KEY = "portfolio-theme-preference";

// Categorize existing experience data instead of maintaining a second skill list.
const printSkillCategories = [
  {
    label: "Leadership & delivery",
    skills: ["Leadership", "Scrum", "Communication", "Problem Solving"],
  },
  {
    label: "Frontend engineering",
    skills: ["JavaScript (ES6+)", "ReactJS", "HTML", "CSS", "Accessibility (a11y)", "UI/UX"],
  },
  {
    label: "Salesforce & cloud",
    skills: ["Salesforce", "Sales Cloud", "Apex", "LWC", "Aura Components", "Visualforce", "Salesforce Flows", "Firebase"],
  },
  {
    label: "Quality & tooling",
    skills: ["Jest", "Cypress", "Selenium", "Jenkins", "Git", "Automation Testing", "Test Planning"],
  },
];

const experienceSkills = new Set(resume.experience.flatMap(({ skills = [] }) => skills));
const printSkillGroups = printSkillCategories.map(({ label, skills }) => ({
  label,
  skills: skills.filter((skill) => experienceSkills.has(skill)),
}));

const THEME_META_COLORS = {
  light: "#114c5f",
  dark: "#08111a",
};
const THEME_MODE_SEQUENCE = ["system", "dark", "light"];
const THEME_MODE_COPY = {
  system: "System theme",
  dark: "Dark mode",
  light: "Light mode",
};

const isTheme = (value) => value === "light" || value === "dark";

const getStoredThemePreference = () => {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

    return isTheme(storedTheme) ? storedTheme : null;
  } catch (error) {
    return null;
  }
};

const getSystemTheme = () => {
  if (typeof window === "undefined" || !window.matchMedia) {
    return "light";
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const applyDocumentTheme = (theme) => {
  if (typeof document === "undefined" || !isTheme(theme)) {
    return;
  }

  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
};

const BookingSection = ({ onOpen }) => {
  const [isOpen, setIsOpen] = useState(false);
  const handleOpen = () => {
    setIsOpen(true);
    onOpen?.();
  };

  return (
    <>
      <button
        type="button"
        className="action-button action-button--secondary action-button--icon booking-button"
        onClick={handleOpen}
        aria-label="Book a Meeting"
        title="Book a Meeting"
      >
        <CalendarFilled aria-hidden="true" />
      </button>
      <PopupModal
        url="https://calendly.com/dariodcruz/30min"
        open={isOpen}
        onModalClose={() => setIsOpen(false)}
        rootElement={document.getElementById("root") || document.body}
      />
    </>
  );
};

function App() {
  const primaryRole = resume.experience[0];
  const experienceKeywords = Array.from(
    new Set(
      resume.experience.flatMap(({ skills = [] }) => skills).filter(Boolean)
    )
  ).slice(0, 18);
  const keywordText = experienceKeywords.join(", ");
  const pageTitle = `${resume.name} | ${primaryRole.title} Portfolio`;
  const metaDescription = `${resume.name} portfolio and resume. ${resume.summary}`;
  const phoneHref = `tel:${resume.contact.phone.replace(/\s+/g, "")}`;
  const [city, country] = resume.contact.location
    .split(",")
    .map((value) => value.trim());
  const pageHeaderRef = useRef(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [themePreference, setThemePreference] = useState(() =>
    getStoredThemePreference()
  );
  const [systemTheme, setSystemTheme] = useState(() => {
    if (
      typeof document !== "undefined" &&
      isTheme(document.documentElement.dataset.theme)
    ) {
      return document.documentElement.dataset.theme;
    }

    return getSystemTheme();
  });
  const activeTheme = themePreference || systemTheme;
  const themeMode = themePreference || "system";
  const themeModeIndex = THEME_MODE_SEQUENCE.indexOf(themeMode);
  const nextThemeMode =
    THEME_MODE_SEQUENCE[(themeModeIndex + 1) % THEME_MODE_SEQUENCE.length];
  const themeToggleLabel = `${THEME_MODE_COPY[themeMode]}. Click to switch to ${THEME_MODE_COPY[nextThemeMode].toLowerCase()}.`;

  const sectionLinks = [
    { id: "contact", label: "Contact" },
    { id: expertiseSectionId, label: expertiseTitle },
    { id: "experience", label: "Experience" },
    { id: "education", label: "Education" },
    { id: "certifications", label: "Certifications" },
    { id: "projects", label: "Projects" },
    { id: "articles", label: "Articles" },
    resume.other_achievements?.length
      ? { id: "achievements", label: "Achievements" }
      : null,
  ].filter(Boolean);

  const contactItems = [
    {
      icon: <EnvironmentFilled />,
      label: "Location",
      value: resume.contact.location,
    },
    {
      icon: <MailFilled />,
      label: "Email",
      value: resume.contact.email,
      href: `mailto:${resume.contact.email}`,
    },
    {
      icon: <PhoneFilled />,
      label: "Phone",
      value: resume.contact.phone,
      href: phoneHref,
    },
    {
      icon: <CalendarFilled />,
      label: "Birthdate",
      value: resume.personal_info.birthdate,
    },
    {
      icon: <LinkedinFilled />,
      label: "LinkedIn",
      value: (
        <>
          <span className="screen-only">{resume.contact.linkedin.text}</span>
          <span className="print-only">
            {resume.contact.linkedin.url.replace(/^https?:\/\//, "")}
          </span>
        </>
      ),
      href: resume.contact.linkedin.url,
    },
    {
      icon: <GithubOutlined />,
      label: "GitHub",
      value: `github.com/${resume.github_username}`,
      href: `https://github.com/${resume.github_username}`,
      printOnly: true,
    },
  ];
  const quickLinks = [
    {
      icon: <MailFilled aria-hidden="true" />,
      label: "Email",
      href: `mailto:${resume.contact.email}`,
    },
    {
      icon: <LinkedinFilled aria-hidden="true" />,
      label: "LinkedIn",
      href: resume.contact.linkedin.url,
    },
    {
      icon: <GithubOutlined aria-hidden="true" />,
      label: "GitHub",
      href: `https://github.com/${resume.github_username}`,
    },
  ];
  const overviewItems = [
    {
      label: "Current role",
      value: primaryRole.title,
      detail: primaryRole.company,
    },
    {
      label: "Timeline",
      value: `${primaryRole.start_date} - ${primaryRole.end_date}`,
      detail: primaryRole.company,
    },
    {
      label: "Location",
      value: resume.contact.location,
      detail: resume.contact.email,
    },
  ];

  useEffect(() => {
    const mediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)");

    if (!mediaQuery) {
      return undefined;
    }

    const handleChange = (event) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };

    setSystemTheme(mediaQuery.matches ? "dark" : "light");

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleChange);

      return () => mediaQuery.removeEventListener("change", handleChange);
    }

    mediaQuery.addListener(handleChange);

    return () => mediaQuery.removeListener(handleChange);
  }, []);

  useEffect(() => {
    applyDocumentTheme(activeTheme);
    updateMetaTag("name", "theme-color", THEME_META_COLORS[activeTheme]);

    try {
      if (themePreference) {
        window.localStorage.setItem(THEME_STORAGE_KEY, themePreference);
      } else {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      }
    } catch (error) {
      // Ignore storage write failures and keep the in-memory preference.
    }
  }, [activeTheme, themePreference]);

  useEffect(() => {
    const pageHeader = pageHeaderRef.current;

    if (!pageHeader || typeof document === "undefined") {
      return undefined;
    }

    const updateStickyHeaderHeight = () => {
      document.documentElement.style.setProperty(
        "--sticky-header-height",
        `${pageHeader.offsetHeight}px`
      );
    };

    updateStickyHeaderHeight();

    // On a direct visit, the fragment target may render after the browser looks for it.
    if (window.location.hash === `#${expertiseSectionId}`) {
      document.getElementById(expertiseSectionId)?.scrollIntoView({ behavior: "instant" });
    }

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateStickyHeaderHeight)
        : null;

    resizeObserver?.observe(pageHeader);
    window.addEventListener("resize", updateStickyHeaderHeight);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updateStickyHeaderHeight);
      document.documentElement.style.removeProperty("--sticky-header-height");
    };
  }, []);

  useEffect(() => {
    const actualUrl = window.location.href;
    const profileImage = new URL(
      resolveAssetPath("img/profile_pic.jpeg"),
      window.location.origin
    ).toString();
    const keywords = keywordText ? keywordText.split(", ") : [];

    document.title = pageTitle;

    updateMetaTag("name", "description", metaDescription);
    updateMetaTag("name", "keywords", keywordText);
    updateMetaTag("name", "author", resume.name);
    updateMetaTag("name", "robots", "index, follow, max-image-preview:large");
    updateMetaTag("property", "og:type", "website");
    updateMetaTag("property", "og:title", pageTitle);
    updateMetaTag("property", "og:description", metaDescription);
    updateMetaTag("property", "og:url", actualUrl);
    updateMetaTag("property", "og:image", profileImage);
    updateMetaTag("property", "og:site_name", resume.name);
    updateMetaTag("name", "twitter:card", "summary_large_image");
    updateMetaTag("name", "twitter:title", pageTitle);
    updateMetaTag("name", "twitter:description", metaDescription);
    updateMetaTag("name", "twitter:image", profileImage);
    updateLinkTag("canonical", actualUrl);

    updateStructuredData({
      "@context": "https://schema.org",
      "@type": "Person",
      name: resume.name,
      description: resume.summary,
      url: actualUrl,
      image: profileImage,
      email: `mailto:${resume.contact.email}`,
      telephone: resume.contact.phone,
      jobTitle: primaryRole.title,
      worksFor: {
        "@type": "Organization",
        name: primaryRole.company,
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: city,
        addressCountry: country,
      },
      alumniOf: resume.education.map(({ institution }) => ({
        "@type": "CollegeOrUniversity",
        name: institution,
      })),
      sameAs: [
        resume.contact.linkedin.url,
        `https://github.com/${resume.github_username}`,
      ],
      knowsAbout: keywords,
      mainEntityOfPage: actualUrl,
    });
  }, [city, country, keywordText, metaDescription, pageTitle, primaryRole]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  const handleDownload = () => {
    setIsMobileMenuOpen(false);
    window.print();
  };

  const handleThemeToggle = () => {
    setThemePreference(nextThemeMode === "system" ? null : nextThemeMode);
  };

  const handleMobileMenuToggle = () => {
    setIsMobileMenuOpen((currentValue) => !currentValue);
  };

  const handleMobileMenuClose = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="resume-page">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="page-header" ref={pageHeaderRef}>
        <div className="page-header__bar">
          <a
            className="page-header__brand"
            href="#main-content"
            onClick={handleMobileMenuClose}
          >
            <span>{resume.name}</span>
            <span>{primaryRole.title}</span>
          </a>

          <nav
            className={`section-nav${
              isMobileMenuOpen ? " section-nav--open" : ""
            }`}
            aria-label="Resume sections"
            id="section-nav"
          >
            <div className="section-nav__links">
              {sectionLinks.map(({ id, label }) => (
                <a key={id} href={`#${id}`} onClick={handleMobileMenuClose}>
                  {label}
                </a>
              ))}
            </div>
          </nav>

          <div className="page-header__actions">
            <button
              type="button"
              className="action-button action-button--primary action-button--icon"
              onClick={handleDownload}
              aria-label="Download PDF"
              title="Download PDF"
            >
              <FileTextOutlined aria-hidden="true" />
            </button>
            <BookingSection onOpen={handleMobileMenuClose} />
            <div className="theme-controls">
              <div
                className="theme-controls__buttons"
                role="group"
                aria-label="Color theme controls"
              >
                <button
                  type="button"
                  className="action-button action-button--secondary theme-toggle"
                  onClick={handleThemeToggle}
                  aria-label={themeToggleLabel}
                >
                  {themeMode === "system" ? (
                    <DesktopOutlined aria-hidden="true" />
                  ) : themeMode === "dark" ? (
                    <MoonFilled aria-hidden="true" />
                  ) : (
                    <SunFilled aria-hidden="true" />
                  )}
                  <span className="theme-toggle__label">
                    {THEME_MODE_COPY[themeMode]}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="action-button action-button--secondary action-button--icon page-header__toggle"
            onClick={handleMobileMenuToggle}
            aria-expanded={isMobileMenuOpen}
            aria-controls="section-nav"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            title={isMobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMobileMenuOpen ? (
              <CloseOutlined aria-hidden="true" />
            ) : (
              <MenuOutlined aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <div className="resume-layout">
        <aside className="resume-sidebar" aria-label="Profile overview">
          <div className="profile-panel">
            <p className="profile-panel__eyebrow">Portfolio Resume</p>
            <div className="profile-panel__identity">
              <img
                className="profile-panel__photo"
                src={resolveAssetPath("img/profile_pic.jpeg")}
                alt={`${resume.name} profile portrait`}
              />
              <div>
                <h1>{resume.name}</h1>
                <p className="profile-panel__role">
                  <span className="screen-only">
                    {primaryRole.title} at {primaryRole.company}
                  </span>
                  <span className="print-only">
                    {primaryRole.title} | Software Architecture | Frontend Engineering | Salesforce
                  </span>
                </p>
                <p className="profile-panel__summary">{resume.summary}</p>
              </div>
            </div>
            <nav className="profile-panel__links" aria-label="Primary links">
              {quickLinks.map(({ icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  title={label}
                >
                  {icon}
                  <span>{label}</span>
                </a>
              ))}
            </nav>
          </div>
        </aside>

        <main className="resume-main" id="main-content">
          <section className="hero-band" aria-label="Professional overview">
            <div className="hero-band__copy">
              <p className="section-kicker">Current Focus</p>
              <h2>{resume.summary_short}</h2>
            </div>
            <div className="hero-band__insights" aria-label="Professional highlights">
              {overviewItems.map(({ label, value, detail }) => (
                <article className="insight-card" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                  <small>{detail}</small>
                </article>
              ))}
            </div>
          </section>

          <section className="content-section contact-section" id="contact">
            <div className="section-heading">
              <p className="section-kicker">Reach Out</p>
              <h2>Contact</h2>
            </div>
            <div className="section-card">
              <ul className="contact-list">
                {contactItems.map(({ icon, label, value, href, printOnly }) => (
                  <li
                    key={label}
                    className={printOnly ? "print-only" : undefined}
                    data-contact={label}
                  >
                    <span className="contact-list__icon" aria-hidden="true">
                      {icon}
                    </span>
                    <div>
                      <span className="contact-list__label">{label}</span>
                      {href ? (
                        <a
                          href={href}
                          target={href.startsWith("http") ? "_blank" : undefined}
                          rel={
                            href.startsWith("http") ? "noopener noreferrer" : undefined
                          }
                        >
                          {value}
                        </a>
                      ) : (
                        <span>{value}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section
            className="print-only print-summary"
            aria-labelledby="print-summary-heading"
          >
            <div className="section-heading">
              <h2 id="print-summary-heading">Professional Summary</h2>
            </div>
            <p>
              {resume.summary} Technical leadership, software architecture,
              frontend engineering and Salesforce delivery across financial
              services, automotive and technology.
            </p>
          </section>

          <section
            className="content-section"
            id={expertiseSectionId}
            aria-labelledby="expertise-heading"
          >
            <div className="section-heading">
              <p className="section-kicker">Capabilities</p>
              <h2 id="expertise-heading">
                <span className="screen-only">{expertiseTitle}</span>
                <span className="print-only">Core Technical Skills</span>
              </h2>
            </div>
            <ul className="print-only print-skills">
              {printSkillGroups.map(({ label, skills }) => (
                <li key={label}>
                  <strong>{label}:</strong> {skills.join(", ")}
                </li>
              ))}
            </ul>
            <div className="section-card section-card--chart">
              <RadarStats theme={activeTheme} />
            </div>
          </section>

          <section className="content-section" id="experience">
            <div className="section-heading">
              <p className="section-kicker">Career Path</p>
              <h2>
                <span className="screen-only">Experience</span>
                <span className="print-only">Professional Experience</span>
              </h2>
            </div>
            {resume.experience.every(({ company }) => company === primaryRole.company) && (
              <p className="print-only print-employer">
                <strong>{primaryRole.company}</strong> | {resume.experience[resume.experience.length - 1].start_date} - {primaryRole.end_date}
              </p>
            )}
            <div className="timeline" role="list">
              {resume.experience.map(
                ({
                  company,
                  title,
                  start_date,
                  end_date,
                  description,
                  responsibilities,
                  skills,
                }) => (
                  <article
                    className="timeline-item"
                    key={`${company}-${title}-${start_date}-${end_date}`}
                    role="listitem"
                  >
                    <div className="timeline-item__header">
                      <div>
                        <p className="timeline-item__date">
                          {start_date} - {end_date}
                        </p>
                        <h3>{title}</h3>
                        <p className="timeline-item__company">{company}</p>
                      </div>
                    </div>
                    <p className="timeline-item__description">{description}</p>
                    <ul className="timeline-item__list">
                      {responsibilities.map((responsibility, index) => (
                        <li
                          key={`${company}-${title}-${index}`}
                          className={
                            responsibilities.indexOf(responsibility) !== index
                              ? "print-omit"
                              : undefined
                          }
                        >
                          {responsibility}
                        </li>
                      ))}
                    </ul>
                    <div className="tag-list">
                      {skills?.map((skill) => (
                        <Tag key={skill} className="tag">
                          {skill}
                        </Tag>
                      ))}
                    </div>
                  </article>
                )
              )}
            </div>
          </section>

          <div className="content-grid">
            <section className="content-section" id="education">
              <div className="section-heading">
                <p className="section-kicker">Learning</p>
                <h2>Formal Education</h2>
              </div>
              <div className="stack-list">
                {resume.education.map(
                  ({ degree, institution, status, description }) => (
                    <article
                      className="section-card stack-card"
                      key={`${degree}-${institution}-${status}`}
                    >
                      <h3>{degree}</h3>
                      <p className="stack-card__meta">{institution}</p>
                      <p className="stack-card__status">{status}</p>
                      <p>{description}</p>
                    </article>
                  )
                )}
              </div>
            </section>

            <section className="content-section" id="certifications">
              <div className="section-heading">
                <p className="section-kicker">Credentials</p>
                <h2>Certifications</h2>
              </div>
              <div className="stack-list">
                {resume.certifications.map(
                  ({ name, issuer, date, url, details, list }) => (
                    <article
                      className="section-card certification-card"
                      key={`${name}-${issuer || "issuer"}`}
                    >
                      <div className="certification-card__header">
                        <SafetyCertificateOutlined />
                        <div>
                          <h3>
                            {name}
                            {issuer ? ` - ${issuer}` : ""}
                          </h3>
                          {date && <p className="stack-card__status">{date}</p>}
                        </div>
                      </div>
                      {details && <p>{details}</p>}
                      {url && list?.length > 0 && (
                        <ul className="print-only print-certifications">
                          {list.map(({ title }) => (
                            <li key={title}><a href={url}>{title}</a></li>
                          ))}
                        </ul>
                      )}
                      {list && list.length > 0 && (
                        <div className="certification-images">
                          <Image.PreviewGroup>
                            {list.map(({ image, title }) => (
                              <Image
                                key={title}
                                className="certification-image"
                                src={resolveAssetPath(image)}
                                alt={title}
                                loading="lazy"
                              />
                            ))}
                          </Image.PreviewGroup>
                        </div>
                      )}
                      {url && (
                        <div className="link-row">
                          <a href={url} target="_blank" rel="noopener noreferrer">
                            View credential details
                          </a>
                        </div>
                      )}
                    </article>
                  )
                )}
              </div>
            </section>
          </div>

          <section className="content-section" id="projects">
            <div className="section-heading">
              <p className="section-kicker">Code in Public</p>
              <h2>Portfolio</h2>
            </div>
            <div className="section-card section-card--projects">
              <ProjectsGrid username={resume.github_username} />
            </div>
          </section>

          <div className="content-grid">
            <section className="content-section" id="articles">
              <div className="section-heading">
                <p className="section-kicker">Writing</p>
                <h2>Articles</h2>
              </div>
              <div className="stack-list">
                {resume.articles.map(({ title, url }) => (
                  <article className="section-card article-card" key={title}>
                    <ReadOutlined />
                    <a href={url} target="_blank" rel="noopener noreferrer">
                      <span className="screen-only">{title}</span>
                      <span className="print-only">
                        {title.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").trim()}
                      </span>
                    </a>
                  </article>
                ))}
              </div>
            </section>

            {resume.other_achievements?.length ? (
              <section className="content-section" id="achievements">
                <div className="section-heading">
                  <p className="section-kicker">Recognition</p>
                  <h2>Other Achievements</h2>
                </div>
                <div className="stack-list">
                  {resume.other_achievements.map(({ name, description, url }) => (
                    <article className="section-card achievement-card" key={name}>
                      <div className="achievement-card__header">
                        <TrophyFilled />
                        <h3>{name}</h3>
                      </div>
                      <p>{description}</p>
                      {url && (
                        <div className="link-row">
                          <a href={url} target="_blank" rel="noopener noreferrer">
                            View project
                          </a>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
