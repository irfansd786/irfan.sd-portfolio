import { PERSONAL_INFO, type SocialLinkConfig } from '../../data/personal';
import { GitHubIcon, InstagramIcon, LinkedInIcon } from '../ui/BrandIcons';

function SocialIcon({ id }: { id: SocialLinkConfig['id'] }) {
  switch (id) {
    case 'github':
      return <GitHubIcon className="h-6 w-6" />;
    case 'linkedin':
      return <LinkedInIcon className="h-6 w-6" />;
    case 'instagram':
      return <InstagramIcon className="h-6 w-6" />;
  }
}

export function SocialLinks() {
  return (
    <div className="flex items-center gap-5" aria-label="Social media profiles">
      {PERSONAL_INFO.socialLinks.map((social) => {
        if (!social.url) {
          return (
            <span
              key={social.id}
              title={social.placeholderNote ?? `${social.label} URL configurable`}
              aria-label={`${social.label} (configurable placeholder)`}
              className="inline-flex h-9 w-9 items-center justify-center opacity-75"
            >
              <SocialIcon id={social.id} />
            </span>
          );
        }

        return (
          <a
            key={social.id}
            href={social.url}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={`${social.label} profile`}
            title={social.label}
            className="inline-flex h-9 w-9 items-center justify-center text-[var(--text-primary)] transition-transform duration-300 hover:scale-115"
          >
            <SocialIcon id={social.id} />
          </a>
        );
      })}
    </div>
  );
}
