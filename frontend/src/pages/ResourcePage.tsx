import React from 'react';
import { Link, useParams } from 'react-router-dom';

interface ResourceSection {
  heading: string;
  body: string;
}

interface ResourceDoc {
  title: string;
  subtitle?: string;
  sections: ResourceSection[];
}

const RESOURCES: Record<string, ResourceDoc> = {
  about: {
    title: 'About Pine Forums',
    subtitle: 'A place to talk, share links, and follow topics you care about.',
    sections: [
      {
        heading: 'How communities work',
        body: 'Pine Forums is organized into topic-based communities. Anyone can browse public posts, join communities they like, or start a new one with its own rules and moderators.',
      },
      {
        heading: 'Posting, voting, and replies',
        body: 'Members share text posts, images, links, videos, and polls. Upvotes and downvotes help good discussions rise to the top, and replies nest underneath so side conversations stay easy to follow.',
      },
      {
        heading: 'Feeds and summaries',
        body: 'You can group favorite communities into Custom Feeds, message other members in Chat, or open an AI Summary on a long thread to read the main points without scrolling through hundreds of comments.',
      },
    ],
  },
  developers: {
    title: 'Pine Forums Developer Platform',
    subtitle: 'Build extensions, moderation tools, and integrations for communities.',
    sections: [
      {
        heading: 'Custom tools and widgets',
        body: 'Developers and moderators can build custom post formats, flair helpers, and lightweight tools that run inside a community.',
      },
      {
        heading: 'Moderation helpers',
        body: 'Automate repetitive tasks like flair checks, queue sorting, and rule reminders while keeping moderators in charge of final decisions.',
      },
      {
        heading: 'App and token access',
        body: 'You can manage connected apps and developer settings in Settings under the Account tab.',
      },
    ],
  },
  rules: {
    title: 'Pine Forums Rules',
    subtitle:
      'Every community sets its own guidelines, and these sitewide rules apply everywhere on Pine Forums.',
    sections: [
      {
        heading: 'Rule 1: Remember the human',
        body: 'Pine Forums is for people to talk and share, not to attack or bully others. Harassment, hate speech, and threats of violence are not allowed.',
      },
      {
        heading: 'Rule 2: Follow community rules',
        body: 'Post in communities that fit your topic and follow their local guidelines. Do not spam, manipulate votes, evade bans, or disrupt conversations.',
      },
      {
        heading: 'Rule 3: Respect privacy',
        body: 'Do not post someone else’s private or identifying information without their permission, or share personal details to encourage harassment.',
      },
      {
        heading: 'Rule 4: No non-consensual intimate media',
        body: 'Do not post, share, or threaten to share intimate or sexually explicit images or videos of anyone without their consent.',
      },
      {
        heading: 'Rule 5: Keep minors safe',
        body: 'Any sexual, abusive, or exploitative content involving minors is strictly forbidden and will be removed immediately.',
      },
      {
        heading: 'Rule 6: Do not impersonate others',
        body: 'You do not have to use your real name on Pine Forums, but you cannot pretend to be another person, organization, or moderator to mislead people.',
      },
      {
        heading: 'Rule 7: Label sensitive content',
        body: 'Use accurate flairs and mark posts with Spoiler or NSFW (18+) tags when appropriate so people know what they are clicking on.',
      },
      {
        heading: 'Rule 8: Keep it legal',
        body: 'Do not post illegal content, arrange prohibited transactions, or try to break or interfere with how Pine Forums runs.',
      },
    ],
  },
  moderation: {
    title: 'Moderator Code of Conduct',
    subtitle:
      'Moderators volunteer their time to keep communities welcoming and on topic. These rules explain what we expect from every mod team.',
    sections: [
      {
        heading: 'Rule 1: Follow the sitewide rules',
        body: 'Community rules should back up the Pine Forums Rules. Moderators must not allow, encourage, or post content that breaks sitewide policy.',
      },
      {
        heading: 'Rule 2: Keep expectations clear',
        body: 'Write clear rules, post flairs, and community descriptions so people know what belongs in your community before they post.',
      },
      {
        heading: 'Rule 3: Respect other communities',
        body: 'Do not use your community to organize raids, harassment, or interference in someone else’s space.',
      },
      {
        heading: 'Rule 4: Stay active',
        body: 'Check your mod queue regularly and reply to modmail so members are not left waiting when something needs attention.',
      },
      {
        heading: 'Rule 5: Moderate fairly',
        body: 'Use mod tools like approvals, removals, pins, and post locks honestly. Never trade mod actions for favors or use them to settle personal grudges.',
      },
    ],
  },
  help: {
    title: 'Pine Forums Help',
    subtitle: 'Answers to common questions about posting, searching, and managing your account.',
    sections: [
      {
        heading: 'Posting and drafts',
        body: 'Click + Create in the top bar (or the + button on mobile) to share a text, image, link, video, or poll post. If you are not ready to publish, save it as a draft and finish it later from Drafts.',
      },
      {
        heading: 'Search and keyboard shortcuts',
        body: 'Press / or Ctrl+K anywhere to jump to the search bar. When you are inside a community or user profile, search automatically filters to that page unless you remove the tag.',
      },
      {
        heading: 'Inbox and live chat',
        body: 'Check replies, mentions, and private messages from the bell icon in the header, or open the Chat drawer to talk with members and community channels.',
      },
      {
        heading: 'Appearance and feeds',
        body: 'Switch between light and dark mode from your account menu or Settings, edit your profile and avatar, and group communities together using Custom Feeds.',
      },
    ],
  },
  privacy: {
    title: 'Pine Forums Privacy Policy',
    subtitle:
      'Summary: Pine Forums is a public forum. We only ask for basic account info to get you started, and we do not sell your personal data.',
    sections: [
      {
        heading: '1. Information you share',
        body: 'When you sign up or use Pine Forums, we store your username, display name, bio, optional email address, and the posts, comments, drafts, feeds, and messages you create.',
      },
      {
        heading: '2. Preferences and settings',
        body: 'We remember display choices like light or dark mode, your default feed sort, and compact or card view so you do not have to reset them each time you visit.',
      },
      {
        heading: '3. What others can see',
        body: 'Your public profile, posts, and comments are visible to other visitors. Saved posts, hidden posts, drafts, and private custom feeds stay visible only to you.',
      },
      {
        heading: '4. Your controls',
        body: 'Open Settings and go to the Privacy tab to control whether your profile appears in search results and whether other people can follow you.',
      },
    ],
  },
  agreement: {
    title: 'Pine Forums User Agreement',
    subtitle: 'The basic terms for using Pine Forums.',
    sections: [
      {
        heading: '1. Using the service',
        body: 'By browsing or creating an account on Pine Forums, you agree to follow this agreement and the Pine Forums Rules. You must be old enough under local law to use online services.',
      },
      {
        heading: '2. Your account',
        body: 'Keep your password safe. You are responsible for activity that happens under your account.',
      },
      {
        heading: '3. Your content',
        body: 'You own what you write and upload. By posting publicly on Pine Forums, you allow us to host and show that content to other users across feeds, search, and comment pages.',
      },
      {
        heading: '4. Things you cannot do',
        body: 'Do not scrape data without permission, send spam, rig votes, or try to disrupt the site for other users.',
      },
      {
        heading: '5. Enforcement',
        body: 'Moderators and site admins can remove posts, lock threads, or restrict accounts that break community guidelines or sitewide rules.',
      },
    ],
  },
  accessibility: {
    title: 'Pine Forums Accessibility',
    subtitle: 'How we make Pine Forums easier to navigate and read for everyone.',
    sections: [
      {
        heading: 'Keyboard navigation',
        body: 'Menus, modals, drawers, and search bars support keyboard focus, ARIA labels, Escape to close, and / or Ctrl+K to start a search.',
      },
      {
        heading: 'Contrast and readability',
        body: 'Both light and dark mode use clear text contrast, readable line widths, and distinct button and link states.',
      },
      {
        heading: 'Motion and media controls',
        body: 'Animations follow your system reduced-motion preference, and video posts include mute and caption controls.',
      },
    ],
  },
};

export const ResourcePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const doc = RESOURCES[slug || 'rules'] || RESOURCES.rules;

  return (
    <div className="w-full max-w-[732px] mx-auto pt-6 pb-24 px-4">
      <div
        className="rounded-2xl border p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <h1 className="font-serif-display text-2xl font-bold mb-1.5">{doc.title}</h1>
        {doc.subtitle && (
          <p className="text-[13px] leading-relaxed mb-5" style={{ color: 'var(--text-secondary)' }}>
            {doc.subtitle}
          </p>
        )}

        <div className="space-y-4">
          {doc.sections.map((section) => (
            <section
              key={section.heading}
              className="pt-3 border-t first:border-t-0 first:pt-0"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <h2 className="text-[14px] font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                {section.heading}
              </h2>
              <p className="text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div
          className="mt-6 pt-4 border-t flex items-center justify-between"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <Link
            to="/"
            className="text-[13px] font-semibold hover:underline"
            style={{ color: 'var(--accent-primary)' }}
          >
            ← Back to Home Feed
          </Link>
          <Link
            to="/explore"
            className="text-[12px] font-semibold hover:underline"
            style={{ color: 'var(--text-secondary)' }}
          >
            Explore Communities →
          </Link>
        </div>
      </div>
    </div>
  );
};
